import "server-only";
import { randomUUID } from "node:crypto";
import { db } from "@/server/db";
import { localDay } from "../day";
import type { WaterEntry, WaterReminder, WaterSnapshot, WaterUnit } from "./model";

db.exec(`
  CREATE TABLE IF NOT EXISTS water_preferences (
    user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    unit TEXT NOT NULL DEFAULT 'ml' CHECK (unit IN ('ml', 'oz')),
    target_ml INTEGER CHECK (target_ml BETWEEN 1 AND 10000)
  );

  CREATE TABLE IF NOT EXISTS water_entries (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    request_id TEXT NOT NULL,
    amount_ml INTEGER NOT NULL CHECK (amount_ml BETWEEN 1 AND 10000),
    logged_at TEXT NOT NULL,
    local_day TEXT NOT NULL,
    time_zone TEXT NOT NULL,
    removed_at TEXT,
    UNIQUE (user_id, request_id)
  );

  CREATE INDEX IF NOT EXISTS water_entries_user_day
    ON water_entries (user_id, local_day);

  CREATE TABLE IF NOT EXISTS water_reminders (
    user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    interval_minutes INTEGER NOT NULL CHECK (interval_minutes IN (30, 60, 90, 120)),
    start_time TEXT NOT NULL,
    end_time TEXT NOT NULL
  );
`);

type PreferenceRow = { unit: WaterUnit; targetML: number | null };
export function getWaterSnapshot(userId: string, timeZone: string): WaterSnapshot {
  const today = localDay(new Date(), timeZone);
  const historyStart = new Date(`${today}T00:00:00Z`);
  historyStart.setUTCDate(historyStart.getUTCDate() - 29);
  const rows = db.prepare(`
    SELECT id, amount_ml AS amountML, logged_at AS loggedAt, local_day AS localDay, time_zone AS timeZone
    FROM water_entries
    WHERE user_id = ? AND local_day >= ? AND removed_at IS NULL
    ORDER BY logged_at DESC, rowid DESC
  `).all(userId, historyStart.toISOString().slice(0, 10)) as WaterEntry[];
  const entries = rows.map((row) => ({ ...row }));
  const preferences = db.prepare(`
    SELECT unit, target_ml AS targetML FROM water_preferences WHERE user_id = ?
  `).get(userId) as PreferenceRow | undefined;
  const reminder = db.prepare(`
    SELECT interval_minutes AS intervalMinutes, start_time AS startTime, end_time AS endTime
    FROM water_reminders WHERE user_id = ?
  `).get(userId) as WaterReminder | undefined;

  return {
    today,
    todayML: entries.reduce((total, entry) => entry.localDay === today ? total + entry.amountML : total, 0),
    entries,
    targetML: preferences?.targetML ?? null,
    unit: preferences?.unit ?? "ml",
    reminder: reminder ? { ...reminder } : null,
  };
}

export function addWaterEntry(userId: string, timeZone: string, requestId: string, amountML: number) {
  const at = new Date();
  db.prepare(`
    INSERT INTO water_entries (id, user_id, request_id, amount_ml, logged_at, local_day, time_zone)
    VALUES (?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT (user_id, request_id) DO NOTHING
  `).run(randomUUID(), userId, requestId, amountML, at.toISOString(), localDay(at, timeZone), timeZone);
}

export function editWaterEntry(userId: string, entryId: string, amountML: number) {
  const result = db.prepare(`
    UPDATE water_entries SET amount_ml = ?
    WHERE user_id = ? AND id = ? AND removed_at IS NULL
  `).run(amountML, userId, entryId);
  return Number(result.changes) === 1;
}

export function removeWaterEntry(userId: string, entryId: string) {
  // Keep the request ID so a late retry cannot restore an undone entry.
  db.prepare(`
    UPDATE water_entries SET amount_ml = 1, removed_at = ?
    WHERE user_id = ? AND id = ? AND removed_at IS NULL
  `).run(new Date().toISOString(), userId, entryId);
}

export function setWaterTarget(userId: string, targetML: number | null) {
  db.prepare(`
    INSERT INTO water_preferences (user_id, target_ml) VALUES (?, ?)
    ON CONFLICT (user_id) DO UPDATE SET target_ml = excluded.target_ml
  `).run(userId, targetML);
}

export function setWaterUnit(userId: string, unit: WaterUnit) {
  db.prepare(`
    INSERT INTO water_preferences (user_id, unit) VALUES (?, ?)
    ON CONFLICT (user_id) DO UPDATE SET unit = excluded.unit
  `).run(userId, unit);
}

export function setWaterReminder(userId: string, reminder: WaterReminder | null) {
  if (!reminder) {
    db.prepare("DELETE FROM water_reminders WHERE user_id = ?").run(userId);
    return;
  }
  db.prepare(`
    INSERT INTO water_reminders (user_id, interval_minutes, start_time, end_time)
    VALUES (?, ?, ?, ?)
    ON CONFLICT (user_id) DO UPDATE SET
      interval_minutes = excluded.interval_minutes, start_time = excluded.start_time, end_time = excluded.end_time
  `).run(userId, reminder.intervalMinutes, reminder.startTime, reminder.endTime);
}
