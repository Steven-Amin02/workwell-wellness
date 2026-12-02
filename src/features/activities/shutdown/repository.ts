import "server-only";
import { db } from "@/server/db";
import { localDay } from "../day";
import type { ShutdownStepId } from "./model";

export async function getShutdownChecked(userId: string, timeZone: string) {
  const rows = await db.prepare(`
    SELECT step FROM shutdown_checks WHERE user_id = ? AND local_day = ?
  `).all(userId, localDay(new Date(), timeZone)) as { step: ShutdownStepId }[];
  return rows.map((row) => row.step);
}

export async function setShutdownChecked(userId: string, timeZone: string, step: ShutdownStepId, checked: boolean) {
  const day = localDay(new Date(), timeZone);
  if (checked) {
    await db.prepare(`
      INSERT INTO shutdown_checks (user_id, local_day, step) VALUES (?, ?, ?)
      ON CONFLICT (user_id, local_day, step) DO NOTHING
    `).run(userId, day, step);
    return;
  }
  await db.prepare("DELETE FROM shutdown_checks WHERE user_id = ? AND local_day = ? AND step = ?").run(userId, day, step);
}
