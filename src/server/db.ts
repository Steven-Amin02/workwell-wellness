import 'server-only';
import { AsyncLocalStorage } from 'node:async_hooks';
import { mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { createClient, type Client, type Transaction } from '@libsql/client/web';
import { databaseSchema } from './schema';

type Value = string | number | bigint | Uint8Array | null;
type Row = Record<string, unknown>;
type Executor = {
  read: (sql: string, args: Value[]) => Promise<Row[]>;
  write: (sql: string, args: Value[]) => Promise<{ changes: number }>;
};

type LocalStorage = { kind: 'local'; database: DatabaseSync; tail: Promise<void> };
type HostedStorage = { kind: 'hosted'; client: Client; ready?: Promise<void> };
type Storage = LocalStorage | HostedStorage;

const state = globalThis as typeof globalThis & { workwellStorage?: Storage };
const activeTransaction = new AsyncLocalStorage<Executor>();

function connect(): Storage {
  const url = process.env.TURSO_DATABASE_URL?.trim();
  const authToken = process.env.TURSO_AUTH_TOKEN?.trim();
  if (url || authToken || process.env.VERCEL === '1') {
    if (!url || !authToken) {
      throw new Error('Workwell requires TURSO_DATABASE_URL and TURSO_AUTH_TOKEN on Vercel.');
    }
    return { kind: 'hosted', client: createClient({ url: url.replace(/^libsql:\/\//, 'https://'), authToken }) };
  }

  const configuredPath = process.env.WELLNESS_DB_PATH;
  const databasePath = configuredPath
    ? resolve(/* turbopackIgnore: true */ configuredPath)
    : join(process.cwd(), '.workwell', 'workwell.sqlite');
  mkdirSync(dirname(databasePath), { recursive: true });
  const database = new DatabaseSync(databasePath);
  database.exec('PRAGMA busy_timeout = 5000; PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
  database.exec(databaseSchema);
  return { kind: 'local', database, tail: Promise.resolve() };
}

function storage() {
  return state.workwellStorage ??= connect();
}

function localExecutor(database: DatabaseSync): Executor {
  return {
    async read(sql, args) {
      return database.prepare(sql).all(...args).map(row => ({ ...row }));
    },
    async write(sql, args) {
      return { changes: Number(database.prepare(sql).run(...args).changes) };
    },
  };
}

function hostedExecutor(connection: Client | Transaction): Executor {
  return {
    async read(sql, args) {
      const { columns, rows } = await connection.execute({ sql, args });
      return rows.map(row => Object.fromEntries(columns.map(column => [column, row[column]])));
    },
    async write(sql, args) {
      const result = await connection.execute({ sql, args });
      return { changes: result.rowsAffected };
    },
  };
}

function withLocalLock<T>(local: LocalStorage, operation: () => Promise<T>) {
  const result = local.tail.then(operation);
  local.tail = result.then(() => {}, () => {});
  return result;
}

function initializeHosted(hosted: HostedStorage) {
  return hosted.ready ??= hosted.client.executeMultiple(databaseSchema).catch(error => {
    hosted.ready = undefined;
    throw error;
  });
}

async function query<T>(operation: (executor: Executor) => Promise<T>) {
  const transactionExecutor = activeTransaction.getStore();
  if (transactionExecutor) return operation(transactionExecutor);

  const current = storage();
  if (current.kind === 'local') {
    return withLocalLock(current, () => operation(localExecutor(current.database)));
  }

  await initializeHosted(current);
  return operation(hostedExecutor(current.client));
}

export const db = {
  prepare(sql: string) {
    return {
      async get(...args: Value[]) {
        return (await query(executor => executor.read(sql, args)))[0] as Row | undefined;
      },
      all(...args: Value[]) {
        return query(executor => executor.read(sql, args));
      },
      run(...args: Value[]) {
        return query(executor => executor.write(sql, args));
      },
    };
  },
};

export async function transaction<T>(operation: () => Promise<T>): Promise<T> {
  if (activeTransaction.getStore()) throw new Error('Nested Workwell database transaction');

  const current = storage();
  if (current.kind === 'local') {
    return withLocalLock(current, async () => {
      const { database } = current;
      database.exec('BEGIN IMMEDIATE');
      try {
        const result = await activeTransaction.run(localExecutor(database), operation);
        database.exec('COMMIT');
        return result;
      } catch (error) {
        database.exec('ROLLBACK');
        throw error;
      }
    });
  }

  await initializeHosted(current);
  const scope = await current.client.transaction('write');
  try {
    const result = await activeTransaction.run(hostedExecutor(scope), operation);
    await scope.commit();
    return result;
  } catch (error) {
    if (!scope.closed) await scope.rollback().catch(() => {});
    throw error;
  } finally {
    scope.close();
  }
}
