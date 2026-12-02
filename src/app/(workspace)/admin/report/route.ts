import type { NextRequest } from "next/server";

import { getCombinedCampaignReport, getReportArchive, wellbeingMetrics } from "@/features/campaign/reporting";
import { OVERALL_COMPLETION_GOAL, WEEKLY_CHECK_IN_GOAL } from "@/features/campaign/schedule";
import { getUser } from "@/server/auth";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const user = await getUser();
  if (!user) return new Response("Sign in to download this report.", { status: 401 });
  if (user.role !== "coordinator" && user.role !== "analyst") {
    return new Response("Your role cannot download this report.", { status: 403 });
  }

  const id = request.nextUrl.searchParams.get("archive");
  const version = id === null ? null : Number(id);
  if (id !== null && (!/^\d+$/.test(id) || !Number.isSafeInteger(version))) {
    return new Response("Report version unavailable.", { status: 404 });
  }
  const snapshot = version === null ? getCombinedCampaignReport() : getReportArchive(version);
  if (!snapshot) return new Response("Report version unavailable.", { status: 404 });

  const { engagement: report, wellbeing } = snapshot;
  const rows = [
    ["Campaign start", report.startDate],
    ["Campaign end", report.endDate],
    ["Final report due", report.reportDueDate],
    ["Campaign time zone", report.timeZone],
    ["Eligible employees", report.eligibleEmployees],
    ["Engaged employees", report.engagedEmployees],
    ["Participation rate", report.participationRate === null ? "" : `${(report.participationRate * 100).toFixed(1)}%`],
    ["Challenge participants", report.challengeParticipants],
    ["Challenge completers", report.overallCompleters ?? ""],
    ["Challenge completion rate", report.overallCompletionRate == null ? "" : `${(report.overallCompletionRate * 100).toFixed(1)}%`],
    ["Challenge completion definition", `${WEEKLY_CHECK_IN_GOAL} different check-in days in at least ${OVERALL_COMPLETION_GOAL} weeks. Denominator: all eligible employees.`],
    [],
    ["Week", "Theme", "Participants", "Completed", "Check-ins"],
    ...report.weeks.map(week => [week.number, week.title, week.participants, week.completed, week.checkins]),
    [],
    ["Event", "RSVPs", "Confirmed attendees"],
    ...report.events.map(event => [event.title, event.reservations, event.attendees]),
    [],
    ["Self-reported wellbeing (1–5 scale)", `Baseline mean (${wellbeing.baseline.responses})`, `Follow-up mean (${wellbeing.followup.responses})`, `Matched mean change (${wellbeing.matched.responses})`],
    ...wellbeingMetrics.map((metric, index) => [metric, wellbeing.baseline.averages[index] ?? "", wellbeing.followup.averages[index] ?? "", wellbeing.matched.deltas[index] ?? ""])
  ];
  const csv = rows.map(row => row.map(cell => `"${String(cell).replaceAll('"', '""')}"`).join(",")).join("\r\n");

  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="workwell-report-${report.startDate}${version === null ? "" : `-v${version}`}.csv"`,
      "Cache-Control": "private, no-store"
    }
  });
}
