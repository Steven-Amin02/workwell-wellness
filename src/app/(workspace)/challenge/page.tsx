import { Apple, Brain, CalendarDays, Check, ChevronDown, Footprints, Moon, Trophy } from "lucide-react";
import Link from "next/link";

import { checkInAction, saveWeeklyPlanAction } from "@/features/campaign/actions";
import styles from "@/features/campaign/campaign.module.css";
import { getCampaignOverview, type CampaignWeek } from "@/features/campaign/data";
import { campaignNumber, campaignTimeZoneLabel, formatCampaignDate } from "@/features/campaign/display";
import { localizeCampaignActivity, localizeCampaignWeek } from "@/features/campaign/localization";
import { MAX_WEEKLY_CUE_LENGTH, OVERALL_COMPLETION_GOAL, WEEKLY_CHECK_IN_GOAL } from "@/features/campaign/schedule";
import { tr, type Locale } from "@/lib/locale";
import { getLocale } from "@/lib/locale/server";
import { getUser } from "@/server/auth";

const weekIcons = [Footprints, Apple, Moon, Brain];

function challengeNotices(locale: Locale) {
  return {
    saved: tr(locale, "Your check-in for today is saved.", "تم تسجيل مشاركتك اليوم."),
    closed: tr(locale, "Check-ins are open during the four campaign weeks.", "يمكن تسجيل المشاركة خلال أسابيع الحملة الأربعة."),
    restricted: tr(locale, "Employee accounts can make plans and record check-ins.", "يمكن للموظفين إعداد خططهم وتسجيل مشاركتهم."),
    "plan-saved": tr(locale, "Your activity plan for this week is saved.", "تم حفظ خطة نشاطك لهذا الأسبوع."),
    "plan-closed": tr(locale, "Choose a plan for the current campaign week.", "اختر خطة لأسبوع الحملة الحالي."),
    "plan-invalid": tr(
      locale,
      "Choose an activity for this week and keep your cue to " + MAX_WEEKLY_CUE_LENGTH + " characters.",
      "اختر نشاطًا لهذا الأسبوع، واكتب تذكيرًا لا يتجاوز " + campaignNumber(MAX_WEEKLY_CUE_LENGTH, locale) + " حرفًا."
    ),
  };
}

export async function generateMetadata() {
  return { title: tr(await getLocale(), "Wellness Challenge", "تحدّي العافية") };
}

function WeeklyPlan({ week, locale }: { week: CampaignWeek; locale: Locale }) {
  return (
    <section className={styles.planCard} id="weekly-plan" aria-labelledby="weekly-plan-title">
      <h2 id="weekly-plan-title">{tr(locale, "Your plan for this week", "خطّتك لهذا الأسبوع")}</h2>
      {week.plan && (
        <div className={styles.savedPlan}>
          <p><strong>{localizeCampaignActivity(locale, week.number, week.plan.activity)}</strong></p>
          {week.plan.cue && <p className={styles.muted}>{tr(locale, "Your cue", "تذكيرك")} · <bdi>{week.plan.cue}</bdi></p>}
        </div>
      )}
      <details open={!week.plan}>
        <summary className={styles.disclosure}>
          {week.plan ? tr(locale, "Edit your plan", "عدّل خطّتك") : tr(locale, "Choose an activity", "اختر نشاطًا")}
          <ChevronDown size={17} aria-hidden="true" />
        </summary>
        <form action={saveWeeklyPlanAction} className={styles.planForm}>
          <input name="week" type="hidden" value={week.number} />
          <label>
            {tr(locale, "Activity", "النشاط")}
            <select name="activity" defaultValue={week.plan?.activity ?? ""} required>
              <option value="" disabled>{tr(locale, "Select an activity", "اختر نشاطًا")}</option>
              {week.activities.map(activity => (
                <option value={activity} key={activity}>{localizeCampaignActivity(locale, week.number, activity)}</option>
              ))}
            </select>
          </label>
          <label>
            {tr(locale, "Workday cue (optional)", "تذكير خلال يوم العمل (اختياري)")}
            <input
              name="cue" dir="auto" defaultValue={week.plan?.cue ?? ""} maxLength={MAX_WEEKLY_CUE_LENGTH}
              placeholder={tr(locale, "For example, after my first meeting", "مثلًا، بعد اجتماعي الأول")}
            />
          </label>
          <button className={styles.secondary}>{tr(locale, "Save plan", "حفظ الخطّة")}</button>
        </form>
      </details>
    </section>
  );
}

export default async function ChallengePage({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  const [user, { notice }, locale] = await Promise.all([getUser(), searchParams, getLocale()]);
  const campaign = await getCampaignOverview(user?.id);
  const week = campaign.currentWeek;
  const weekText = week && localizeCampaignWeek(locale, week);
  const notices = challengeNotices(locale);
  const message = notice && Object.hasOwn(notices, notice) ? notices[notice as keyof typeof notices] : null;
  const number = (value: number) => campaignNumber(value, locale);
  const date = (value: string) => formatCampaignDate(value, locale);
  const dateRange = (start: string, end: string) => tr(locale, date(start) + " – " + date(end), "من " + date(start) + " إلى " + date(end));

  return (
    <div className={styles.page}>
      <header className={styles.heading}>
        <h1>{tr(locale, "Wellness Challenge", "تحدّي العافية")}</h1>
        <p className={styles.intro}>
          {tr(locale,
            "Try an activity on two different days to finish a week. Complete any " + OVERALL_COMPLETION_GOAL + " weeks to finish the challenge.",
            "جرّب نشاطًا في يومين مختلفين لإكمال الأسبوع. أكمل أي " + number(OVERALL_COMPLETION_GOAL) + " أسابيع لإنهاء التحدّي."
          )}
        </p>
      </header>

      {message && <div role="status" className={styles.notice}>{message}</div>}

      <section className={styles.hero} aria-label={tr(locale, "Challenge progress", "تقدّم التحدّي")}>
        <div className={styles.heroCopy}>
          <p className={styles.label}>
            <Trophy size={16} aria-hidden="true" />
            {week
              ? tr(locale, "Week " + week.number + " of " + campaign.totalWeeks, "الأسبوع " + number(week.number) + " من " + number(campaign.totalWeeks))
              : tr(locale, "Four-week challenge", "تحدٍّ على مدى أربعة أسابيع")}
          </p>
          <h2>{weekText?.title ?? (campaign.state === "upcoming"
            ? tr(locale, "Starts " + date(campaign.startDate), "يبدأ في " + date(campaign.startDate))
            : tr(locale, "Challenge complete", "انتهى التحدّي"))}</h2>
          <p>{weekText?.description ?? dateRange(campaign.startDate, campaign.endDate)}</p>
        </div>
        {(!user || user.role === "employee") && (
          <div className={styles.heroAction}>
            {!user && <Link className={styles.button} href="/sign-in?next=%2Fchallenge">{tr(locale, "Sign in to check in", "سجّل الدخول لتوثيق مشاركتك")}</Link>}
            {user?.role === "employee" && week && (
              <>
                <div className={styles.heroProgress}>
                  <span>{tr(
                    locale,
                    Math.min(week.checkinCount, WEEKLY_CHECK_IN_GOAL) + " of " + WEEKLY_CHECK_IN_GOAL + " check-ins this week",
                    "المشاركة هذا الأسبوع: " + number(Math.min(week.checkinCount, WEEKLY_CHECK_IN_GOAL)) + " من " + number(WEEKLY_CHECK_IN_GOAL)
                  )}</span>
                  <progress
                    aria-label={tr(locale, "This week’s check-ins", "المشاركة هذا الأسبوع")}
                    value={Math.min(week.checkinCount, WEEKLY_CHECK_IN_GOAL)} max={WEEKLY_CHECK_IN_GOAL}
                  />
                </div>
                <form action={checkInAction}>
                  <button className={styles.button} disabled={week.checkedInToday}>
                    {week.checkedInToday && <Check size={17} aria-hidden="true" />}
                    {week.checkedInToday ? tr(locale, "Checked in today", "سجّلت مشاركتك اليوم") : tr(locale, "Check in today", "سجّل مشاركتك اليوم")}
                  </button>
                </form>
                <small>{tr(locale, "Check-ins use", "تُسجّل المشاركة بتوقيت")} <bdi>{campaignTimeZoneLabel(campaign.timeZone, locale)}</bdi>{tr(locale, " time.", ".")}</small>
              </>
            )}
            {user?.role === "employee" && (
              <small>
                {campaign.completedWeeks >= OVERALL_COMPLETION_GOAL && tr(locale, "Challenge completed · ", "اكتمل التحدّي · ")}
                {tr(locale,
                  campaign.completedWeeks + " of " + campaign.totalWeeks + " weeks complete",
                  "الأسابيع المكتملة: " + number(campaign.completedWeeks) + " من " + number(campaign.totalWeeks)
                )}
              </small>
            )}
          </div>
        )}
      </section>

      {user?.role === "employee" && week && <WeeklyPlan key={week.number} week={week} locale={locale} />}

      <section aria-labelledby="challenge-weeks">
        <div className={styles.sectionTitle}>
          <h2 id="challenge-weeks">{tr(locale, "Your four weeks", "أسابيع التحدّي الأربعة")}</h2>
          <Link href="/events" className={styles.secondary}><CalendarDays size={16} aria-hidden="true" /> {tr(locale, "Browse events", "تصفّح الفعاليات")}</Link>
        </div>
        <div className={styles.weekGrid}>
          {campaign.weeks.map((item, index) => {
            const Icon = weekIcons[index];
            const itemText = localizeCampaignWeek(locale, item);
            const canSeeProgress = user?.role === "employee" && item.status !== "upcoming";
            const checkIns = tr(locale, item.checkinCount + " / " + WEEKLY_CHECK_IN_GOAL + " check-ins", "المشاركة: " + number(item.checkinCount) + " من " + number(WEEKLY_CHECK_IN_GOAL));
            return (
              <article key={item.number} className={styles.weekCard} data-current={item.status === "active"}>
                <details open={item.status === "active"}>
                  <summary className={styles.cardTop}>
                    <span className={styles.iconTile}><Icon size={21} aria-hidden="true" /></span>
                    <span className={styles.weekCopy}>
                      <span className={styles.muted}>{tr(locale, "Week ", "الأسبوع ")}{number(item.number)} · {dateRange(item.startDate, item.endDate)}</span>
                      <strong className={styles.weekTitle}>{itemText.title}</strong>
                      <span className={styles.badge} data-accent={item.completed || item.status === "active"}>
                        {item.completed && <Check size={13} aria-hidden="true" />}
                        {canSeeProgress
                          ? item.completed ? tr(locale, "Complete", "مكتمل") : checkIns
                          : item.status === "active" ? tr(locale, "This week", "هذا الأسبوع")
                            : item.status === "upcoming" ? tr(locale, "Upcoming", "قادم") : tr(locale, "Past week", "أسبوع سابق")}
                      </span>
                    </span>
                    <ChevronDown className={styles.chevron} size={18} aria-hidden="true" />
                  </summary>
                  <ul className={styles.activityList}>
                    {itemText.activities.map(activity => <li key={activity}>{activity}</li>)}
                  </ul>
                </details>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
