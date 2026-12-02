import 'server-only';
import { createHash, randomBytes, randomUUID, scryptSync, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { db, transaction } from './db';

export const roles = ['employee', 'coordinator', 'creator', 'planner', 'analyst'] as const;
export type Role = (typeof roles)[number];
export type User = { id: string; name: string; email: string; role: Role; timeZone: string };
type PasswordUser = User & { password_salt: string | null; password_hash: string | null };
const userFields = 'u.id, u.name, u.email, u.role, u.time_zone AS timeZone';
const cookieName = 'workwell_session';
const sessionAge = 7 * 24 * 60 * 60;
export const demoEnabled = process.env.WELLNESS_DEMO === '1'
  || (process.env.NODE_ENV === 'development' && process.env.WELLNESS_DEMO !== '0');

const demoAccounts: Record<Role, string> = {
  employee: 'Alex Morgan',
  coordinator: 'Jamie Reed',
  creator: 'Casey Bell',
  planner: 'Sam Rivera',
  analyst: 'Jordan Ellis',
};

function digest(token: string) {
  return createHash('sha256').update(token).digest('hex');
}

function credentials(password: string) {
  const salt = randomBytes(16).toString('hex');
  return { salt, hash: scryptSync(password, salt, 64).toString('hex') };
}

async function initializeAccounts() {
  const insertUser = db.prepare(`INSERT OR IGNORE INTO users
    (id, name, email, role, password_salt, password_hash, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)`);
  const now = new Date().toISOString();
  if (demoEnabled) {
    const insertInvitation = db.prepare(`INSERT OR IGNORE INTO invitations
      (email, role, token_hash, accepted_at, created_at) VALUES (?, ?, ?, ?, ?)`);
    for (const role of roles) {
      const id = 'demo-' + role;
      const email = id + '@workwell.example';
      await insertUser.run(id, demoAccounts[role], email, role, null, null, now);
      await insertInvitation.run(email, role, digest(id), now, now);
    }
  }

  const email = process.env.WELLNESS_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.WELLNESS_ADMIN_PASSWORD;
  const inviteHash = process.env.WELLNESS_ADMIN_INVITE_HASH?.trim();
  if (!email || await db.prepare('SELECT 1 FROM users WHERE email = ?').get(email)) return;

  if (password && password.length >= 12) {
    const { salt, hash } = credentials(password);
    await insertUser.run(randomUUID(), 'Wellness Coordinator', email, 'coordinator', salt, hash, now);
  } else if (inviteHash && /^[a-f0-9]{64}$/.test(inviteHash)) {
    await db.prepare(`INSERT OR IGNORE INTO invitations (email, role, token_hash, created_at)
      VALUES (?, 'coordinator', ?, ?)`).run(email, inviteHash, now);
  }
}

let accountsReady: Promise<void> | undefined;

function ensureAccounts() {
  return accountsReady ??= initializeAccounts().catch(error => {
    accountsReady = undefined;
    throw error;
  });
}

export async function getUser(): Promise<User | null> {
  const token = (await cookies()).get(cookieName)?.value;
  if (!token || !/^[a-f0-9]{64}$/.test(token)) return null;
  const user = await db.prepare(`SELECT ${userFields} FROM sessions s
    JOIN users u ON u.id = s.user_id WHERE s.token_hash = ? AND s.expires_at > ?`)
    .get(digest(token), new Date().toISOString()) as User | undefined;
  if (user?.id.startsWith('demo-') && !demoEnabled) return null;
  return user ?? null;
}

export async function requireUser() {
  const user = await getUser();
  if (!user) redirect('/sign-in');
  return user;
}

export async function requireRole(...allowed: Role[]) {
  const user = await requireUser();
  if (!allowed.includes(user.role)) redirect('/dashboard');
  return user;
}

export async function findPasswordUser(email: string, password: string) {
  await ensureAccounts();
  const user = await db.prepare(`SELECT ${userFields}, u.password_salt, u.password_hash
    FROM users u WHERE u.email = ?`).get(email) as PasswordUser | undefined;
  const candidate = scryptSync(password, user?.password_salt ?? 'workwell-missing-user', 64);
  return user?.password_hash && timingSafeEqual(candidate, Buffer.from(user.password_hash, 'hex'))
    ? user.id : null;
}

export function getDemoId(role: string) {
  if (!demoEnabled || !roles.includes(role as Role)) return null;
  return 'demo-' + role;
}

export async function startSession(userId: string) {
  await ensureAccounts();
  const token = randomBytes(32).toString('hex');
  const now = new Date();
  const expires = new Date(now.getTime() + sessionAge * 1000);
  await db.prepare('DELETE FROM sessions WHERE expires_at <= ?').run(now.toISOString());
  await db.prepare('INSERT INTO sessions VALUES (?, ?, ?)').run(digest(token), userId, expires.toISOString());
  (await cookies()).set(cookieName, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.WELLNESS_SECURE_COOKIES === '1' || process.env.VERCEL === '1',
    path: '/',
    expires,
  });
}

export async function endSession() {
  const jar = await cookies();
  const token = jar.get(cookieName)?.value;
  if (token) await db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(digest(token));
  jar.delete(cookieName);
}

export async function createInvitation(email: string, role: Role) {
  const token = randomBytes(24).toString('hex');
  return transaction(async () => {
    const existing = await db.prepare('SELECT 1 FROM users WHERE email = ?').get(email);
    if (existing) return null;
    const created = await db.prepare(`INSERT INTO invitations (email, role, token_hash, created_at) VALUES (?, ?, ?, ?)
      ON CONFLICT(email) DO UPDATE SET role = excluded.role, token_hash = excluded.token_hash,
      created_at = excluded.created_at WHERE invitations.accepted_at IS NULL`)
      .run(email, role, digest(token), new Date().toISOString());
    return created.changes ? token : null;
  });
}

export async function acceptInvitation(token: string, name: string, password: string) {
  await ensureAccounts();
  const tokenHash = digest(token);
  const invitation = await db.prepare('SELECT email, role FROM invitations WHERE token_hash = ? AND accepted_at IS NULL')
    .get(tokenHash) as { email: string; role: Role } | undefined;
  if (!invitation) return null;
  const { salt, hash } = credentials(password);
  return transaction(async () => {
    const now = new Date().toISOString();
    const accepted = await db.prepare('UPDATE invitations SET accepted_at = ? WHERE token_hash = ? AND accepted_at IS NULL')
      .run(now, tokenHash);
    if (!accepted.changes) return null;
    const id = randomUUID();
    await db.prepare(`INSERT INTO users (id, name, email, role, password_salt, password_hash, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)`).run(id, name, invitation.email, invitation.role, salt, hash, now);
    return id;
  });
}
