import "server-only";
import { randomUUID } from "node:crypto";
import { db } from "@/server/db";
import { localDay } from "../day";
import type { WaterEntry, WaterReminder, WaterSnapshot, WaterUnit } from "./model";

type PreferenceRow = { unit: WaterUnit; targetML: number | null };

export async function getWaterSnapshot(userId: string, timeZone: string): Promise<WaterSnapshot> {
  const today = localDay(new Date(), timeZone);
  const historyStart = new Date(`${today}T00:00:00Z`);
  historyStart.setUTCDate(historyStart.getUTCDate() - 29);
  const [rows, preferenceRow, reminderRow] = await Promise.all([
    db.prepare(`
      SELECT id, amount_ml AS amountML, logged_at AS loggedAt, local_day AS localDay, time_zone AS timeZone
      FROM water_entries
      WHERE user_id = ? AND local_day >= ? AND removed_at IS NULL
      ORDER BY logged_at DESC, rowid DESC
    `).all(userId, historyStart.toISOString().slice(0, 10)),
    db.prepare(`
      SELECT unit, target_ml AS targetML FROM water_preferences WHERE user_id = ?
    `).get(userId),
    db.prepare(`
      SELECT interval_minutes AS intervalMinutes, start_time AS startTime, end_time AS endTime
      FROM water_reminders WHERE user_id = ?
    `).get(userId),
  ]);
  const entries = (rows as WaterEntry[]).map((row) => ({ ...row }));
  const preferences = preferenceRow as PreferenceRow | undefined;
  const reminder = reminderRow as WaterReminder | undefined;

  return {
    today,
    todayML: entries.reduce((total, entry) => entry.localDay === today ? total + entry.amountML : total, 0),
    entries,
    targetML: preferences?.targetML ?? null,
    unit: preferences?.unit ?? "ml",
    reminder: reminder ? { ...reminder } : null,
  };
}

export async function addWaterEntry(userId: string, timeZone: string, requestId: string, amountML: number) {
  const at = new Date();
  await db.prepare(`
    INSERT INTO water_entries (id, user_id, request_id, amount_ml, logged_at, local_day, time_zone)
    VALUES (?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT (user_id, request_id) DO NOTHING
  `).run(randomUUID(), userId, requestId, amountML, at.toISOString(), localDay(at, timeZone), timeZone);
}

export async function editWaterEntry(userId: string, entryId: string, amountML: number) {
  const result = await db.prepare(`
    UPDATE water_entries SET amount_ml = ?
    WHERE user_id = ? AND id = ? AND removed_at IS NULL
  `).run(amountML, userId, entryId);
  return Number(result.changes) === 1;
}

export async function removeWaterEntry(userId: string, entryId: string) {
  // Keep the request ID so a late retry cannot restore an undone entry.
  await db.prepare(`
    UPDATE water_entries SET amount_ml = 1, removed_at = ?
    WHERE user_id = ? AND id = ? AND removed_at IS NULL
  `).run(new Date().toISOString(), userId, entryId);
}

export async function setWaterTarget(userId: string, targetML: number | null) {
  await db.prepare(`
    INSERT INTO water_preferences (user_id, target_ml) VALUES (?, ?)
    ON CONFLICT (user_id) DO UPDATE SET target_ml = excluded.target_ml
  `).run(userId, targetML);
}

export async function setWaterUnit(userId: string, unit: WaterUnit) {
  await db.prepare(`
    INSERT INTO water_preferences (user_id, unit) VALUES (?, ?)
    ON CONFLICT (user_id) DO UPDATE SET unit = excluded.unit
  `).run(userId, unit);
}

export async function setWaterReminder(userId: string, reminder: WaterReminder | null) {
  if (!reminder) {
    await db.prepare("DELETE FROM water_reminders WHERE user_id = ?").run(userId);
    return;
  }
  await db.prepare(`
    INSERT INTO water_reminders (user_id, interval_minutes, start_time, end_time)
    VALUES (?, ?, ?, ?)
    ON CONFLICT (user_id) DO UPDATE SET
      interval_minutes = excluded.interval_minutes, start_time = excluded.start_time, end_time = excluded.end_time
  `).run(userId, reminder.intervalMinutes, reminder.startTime, reminder.endTime);
}
