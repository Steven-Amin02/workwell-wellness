import "server-only";

import { getSurveySummary } from "@/features/feedback/repository";
import type { Locale } from "@/lib/locale";
import { demoEnabled } from "@/server/auth";
import { db, transaction } from "@/server/db";

import { getCampaignReport, getCampaignScope } from "./data";

db.exec(`
  CREATE TABLE IF NOT EXISTS campaign_report_archives (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    campaign_key TEXT NOT NULL,
    start_date TEXT NOT NULL,
    captured_at TEXT NOT NULL,
    include_demo INTEGER NOT NULL,
    snapshot TEXT NOT NULL,
    UNIQUE (campaign_key, include_demo, snapshot)
  );
`);

export function wellbeingMetricLabels(locale: Locale) {
  return locale === "ar"
    ? ["استراحات الحركة", "الوجبات وشرب الماء", "التعامل مع ضغوط العمل"]
    : ["Movement breaks", "Meals and hydration", "Managing work stress"];
}

export function getCombinedCampaignReport() {
  return { engagement: getCampaignReport(), wellbeing: getSurveySummary() };
}

type Snapshot = ReturnType<typeof getCombinedCampaignReport>;

export function archiveCampaignReport() {
  return transaction(() => {
    const snapshot = getCombinedCampaignReport();
    if (!snapshot.engagement.readyToArchive) return "archive-not-ready";

    const saved = db.prepare(`
      INSERT INTO campaign_report_archives (campaign_key, start_date, captured_at, include_demo, snapshot)
      VALUES (?, ?, ?, ?, ?)
      ON CONFLICT (campaign_key, include_demo, snapshot) DO NOTHING
    `).run(getCampaignScope().key, snapshot.engagement.startDate, new Date().toISOString(), Number(demoEnabled), JSON.stringify(snapshot));
    return saved.changes ? "archive-saved" : "archive-existing";
  });
}

export function getReportArchives() {
  return db.prepare(`
    SELECT id, start_date AS startDate, captured_at AS capturedAt
    FROM campaign_report_archives WHERE include_demo = ?
    ORDER BY captured_at DESC, id DESC
  `).all(Number(demoEnabled)) as { id: number; startDate: string; capturedAt: string }[];
}

export function getReportArchive(id: number) {
  const record = db.prepare(`
    SELECT snapshot FROM campaign_report_archives WHERE id = ? AND include_demo = ?
  `).get(id, Number(demoEnabled)) as { snapshot: string } | undefined;
  return record ? JSON.parse(record.snapshot) as Snapshot : null;
}
