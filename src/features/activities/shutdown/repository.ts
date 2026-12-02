import "server-only";
import { db } from "@/server/db";
import { localDay } from "../day";
import type { ShutdownStepId } from "./model";

db.exec(`
  CREATE TABLE IF NOT EXISTS shutdown_checks (
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    local_day TEXT NOT NULL,
    step TEXT NOT NULL,
    PRIMARY KEY (user_id, local_day, step)
  );
`);

export function getShutdownChecked(userId: string, timeZone: string) {
  const rows = db.prepare(`
    SELECT step FROM shutdown_checks WHERE user_id = ? AND local_day = ?
  `).all(userId, localDay(new Date(), timeZone)) as { step: ShutdownStepId }[];
  return rows.map((row) => row.step);
}

export function setShutdownChecked(userId: string, timeZone: string, step: ShutdownStepId, checked: boolean) {
  const day = localDay(new Date(), timeZone);
  if (checked) {
    db.prepare(`
      INSERT INTO shutdown_checks (user_id, local_day, step) VALUES (?, ?, ?)
      ON CONFLICT (user_id, local_day, step) DO NOTHING
    `).run(userId, day, step);
    return;
  }
  db.prepare("DELETE FROM shutdown_checks WHERE user_id = ? AND local_day = ? AND step = ?").run(userId, day, step);
}
