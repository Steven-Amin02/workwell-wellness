import type { NextRequest } from "next/server";

import { campaignEventTitle, campaignWeekTitle } from "@/features/campaign/localization";
import { getCombinedCampaignReport, getReportArchive, wellbeingMetricLabels } from "@/features/campaign/reporting";
import { OVERALL_COMPLETION_GOAL, WEEKLY_CHECK_IN_GOAL } from "@/features/campaign/schedule";
import { tr } from "@/lib/locale";
import { getLocale } from "@/lib/locale/server";
import { getUser } from "@/server/auth";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const [user, locale] = await Promise.all([getUser(), getLocale()]);
  const t = (en: string, ar: string) => tr(locale, en, ar);
  if (!user) return new Response(t("Sign in to download this report.", "سجّل الدخول لتنزيل التقرير."), { status: 401 });
  if (user.role !== "coordinator" && user.role !== "analyst") {
    return new Response(t("Your role cannot download this report.", "صلاحياتك لا تتيح تنزيل التقرير."), { status: 403 });
  }

  const id = request.nextUrl.searchParams.get("archive");
  const version = id === null ? null : Number(id);
  const unavailable = t("Report version unavailable.", "نسخة التقرير غير متاحة.");
  if (id !== null && (!/^\d+$/.test(id) || !Number.isSafeInteger(version))) {
    return new Response(unavailable, { status: 404 });
  }
  const snapshot = await (version === null ? getCombinedCampaignReport() : getReportArchive(version));
  if (!snapshot) return new Response(unavailable, { status: 404 });

  const { engagement: report, wellbeing } = snapshot;
  const rows = [
    [t("Campaign start", "بدء الحملة"), report.startDate],
    [t("Campaign end", "انتهاء الحملة"), report.endDate],
    [t("Final report due", "موعد التقرير النهائي"), report.reportDueDate],
    [t("Campaign time zone", "المنطقة الزمنية للحملة"), report.timeZone],
    [t("Eligible employees", "الموظفون المؤهّلون"), report.eligibleEmployees],
    [t("Engaged employees", "الموظفون المشاركون"), report.engagedEmployees],
    [t("Participation rate", "نسبة المشاركة"), report.participationRate === null ? "" : (report.participationRate * 100).toFixed(1) + "%"],
    [t("Challenge participants", "المشاركون في التحدّي"), report.challengeParticipants],
    [t("Challenge completers", "أتمّوا التحدّي"), report.overallCompleters ?? ""],
    [t("Challenge completion rate", "نسبة إكمال التحدّي"), report.overallCompletionRate == null ? "" : (report.overallCompletionRate * 100).toFixed(1) + "%"],
    [t("Challenge completion definition", "تعريف إكمال التحدّي"), t(
      WEEKLY_CHECK_IN_GOAL + " different check-in days in at least " + OVERALL_COMPLETION_GOAL + " weeks. Denominator: all eligible employees.",
      "المشاركة في يومين مختلفين لما لا يقل عن ٣ أسابيع. المقام: جميع الموظفين المؤهّلين."
    )],
    [],
    [t("Week", "الأسبوع"), t("Theme", "الموضوع"), t("Participants", "المشاركون"), t("Completed", "أتمّوا"), t("Check-ins", "التسجيلات")],
    ...report.weeks.map(week => [week.number, campaignWeekTitle(locale, week.number, week.title), week.participants, week.completed, week.checkins]),
    [],
    [t("Event", "الفعالية"), t("RSVPs", "الحجوزات"), t("Confirmed attendees", "الحضور المؤكّد")],
    ...report.events.map(event => [campaignEventTitle(locale, event.id, event.title), event.reservations, event.attendees]),
    [],
    [
      t("Self-reported wellbeing (1–5 scale)", "العافية بحسب إفادة المشاركين (مقياس من ١ إلى ٥)"),
      t("Baseline mean", "متوسط التقييم الأوّلي") + " (" + wellbeing.baseline.responses + ")",
      t("Follow-up mean", "متوسط المتابعة") + " (" + wellbeing.followup.responses + ")",
      t("Matched mean change", "متوسط التغيّر المقارن") + " (" + wellbeing.matched.responses + ")"
    ],
    ...wellbeingMetricLabels(locale).map((metric, index) => [
      metric, wellbeing.baseline.averages[index] ?? "", wellbeing.followup.averages[index] ?? "", wellbeing.matched.deltas[index] ?? ""
    ])
  ];
  const csv = rows.map(row => row.map(cell => '"' + String(cell).replaceAll('"', '""') + '"').join(",")).join("\r\n");
  const fileName = "workwell-report-" + report.startDate + (version === null ? "" : "-v" + version) + (locale === "ar" ? "-ar" : "");

  return new Response((locale === "ar" ? "\uFEFF" : "") + csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="' + fileName + '.csv"',
      "Cache-Control": "private, no-store"
    }
  });
}
