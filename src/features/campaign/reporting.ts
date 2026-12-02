import "server-only";

import { getSurveySummary } from "@/features/feedback/repository";
import type { Locale } from "@/lib/locale";
import { demoEnabled } from "@/server/auth";
import { db, transaction } from "@/server/db";

import { getCampaignReport, getCampaignScope } from "./data";

export function wellbeingMetricLabels(locale: Locale) {
  return locale === "ar"
    ? ["استراحات الحركة", "الوجبات وشرب الماء", "التعامل مع ضغوط العمل"]
    : ["Movement breaks", "Meals and hydration", "Managing work stress"];
}

export async function getCombinedCampaignReport() {
  return { engagement: await getCampaignReport(), wellbeing: await getSurveySummary() };
}

type Snapshot = Awaited<ReturnType<typeof getCombinedCampaignReport>>;

export function archiveCampaignReport() {
  return transaction(async () => {
    const snapshot = await getCombinedCampaignReport();
    if (!snapshot.engagement.readyToArchive) return "archive-not-ready";

    const scope = await getCampaignScope();
    const saved = await db.prepare(`
      INSERT INTO campaign_report_archives (campaign_key, start_date, captured_at, include_demo, snapshot)
      VALUES (?, ?, ?, ?, ?)
      ON CONFLICT (campaign_key, include_demo, snapshot) DO NOTHING
    `).run(scope.key, snapshot.engagement.startDate, new Date().toISOString(), Number(demoEnabled), JSON.stringify(snapshot));
    return saved.changes ? "archive-saved" : "archive-existing";
  });
}

export async function getReportArchives() {
  return await db.prepare(`
    SELECT id, start_date AS startDate, captured_at AS capturedAt
    FROM campaign_report_archives WHERE include_demo = ?
    ORDER BY captured_at DESC, id DESC
  `).all(Number(demoEnabled)) as { id: number; startDate: string; capturedAt: string }[];
}

export async function getReportArchive(id: number) {
  const record = await db.prepare(`
    SELECT snapshot FROM campaign_report_archives WHERE id = ? AND include_demo = ?
  `).get(id, Number(demoEnabled)) as { snapshot: string } | undefined;
  return record ? JSON.parse(record.snapshot) as Snapshot : null;
}
