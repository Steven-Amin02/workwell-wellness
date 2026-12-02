import { Apple, Brain, CalendarDays, Check, ChevronDown, Footprints, Moon, Trophy } from "lucide-react";
import Link from "next/link";

import { checkInAction, saveWeeklyPlanAction } from "@/features/campaign/actions";
import styles from "@/features/campaign/campaign.module.css";
import { getCampaignOverview, type CampaignWeek } from "@/features/campaign/data";
import { formatCampaignDate } from "@/features/campaign/display";
import { MAX_WEEKLY_CUE_LENGTH, OVERALL_COMPLETION_GOAL, WEEKLY_CHECK_IN_GOAL } from "@/features/campaign/schedule";
import { getUser } from "@/server/auth";

const weekIcons = [Footprints, Apple, Moon, Brain];

const notices = {
  saved: "Your check-in for today is saved.",
  closed: "Check-ins are open during the four campaign weeks.",
  restricted: "Employee accounts can make plans and record check-ins.",
  "plan-saved": "Your activity plan for this week is saved.",
  "plan-closed": "Choose a plan for the current campaign week.",
  "plan-invalid": `Choose an activity for this week and keep your cue to ${MAX_WEEKLY_CUE_LENGTH} characters.`
};

export const metadata = { title: "Wellness Challenge" };

function WeeklyPlan({ week }: { week: CampaignWeek }) {
  return (
    <section className={styles.planCard} id="weekly-plan" aria-labelledby="weekly-plan-title">
      <h2 id="weekly-plan-title">Your plan for this week</h2>
      {week.plan && (
        <div className={styles.savedPlan}>
          <p><strong>{week.plan.activity}</strong></p>
          {week.plan.cue && <p className={styles.muted}>Your cue · {week.plan.cue}</p>}
        </div>
      )}
      <details open={!week.plan}>
        <summary className={styles.disclosure}>
          {week.plan ? "Edit your plan" : "Choose an activity"}
          <ChevronDown size={17} aria-hidden="true" />
        </summary>
        <form action={saveWeeklyPlanAction} className={styles.planForm}>
          <input name="week" type="hidden" value={week.number} />
          <label>
            Activity
            <select name="activity" defaultValue={week.plan?.activity ?? ""} required>
              <option value="" disabled>Select an activity</option>
              {week.activities.map(activity => <option value={activity} key={activity}>{activity}</option>)}
            </select>
          </label>
          <label>
            Workday cue (optional)
            <input name="cue" defaultValue={week.plan?.cue ?? ""} maxLength={MAX_WEEKLY_CUE_LENGTH} placeholder="For example, after my first meeting" />
          </label>
          <button className={styles.secondary}>Save plan</button>
        </form>
      </details>
    </section>
  );
}

export default async function ChallengePage({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  const [user, { notice }] = await Promise.all([getUser(), searchParams]);
  const campaign = getCampaignOverview(user?.id);
  const week = campaign.currentWeek;
  const message = notice && Object.hasOwn(notices, notice) ? notices[notice as keyof typeof notices] : null;

  return (
    <div className={styles.page}>
      <header className={styles.heading}>
        <h1>Wellness Challenge</h1>
        <p className={styles.intro}>
          Try an activity on two different days to finish a week. Complete any {OVERALL_COMPLETION_GOAL} weeks to finish the challenge.
        </p>
      </header>

      {message && <div role="status" className={styles.notice}>{message}</div>}

      <section className={styles.hero} aria-label="Challenge progress">
        <div className={styles.heroCopy}>
          <p className={styles.label}><Trophy size={16} aria-hidden="true" /> {week ? `Week ${week.number} of ${campaign.totalWeeks}` : "Four-week challenge"}</p>
          <h2>{week?.title ?? (campaign.state === "upcoming" ? `Starts ${formatCampaignDate(campaign.startDate)}` : "Challenge complete")}</h2>
          <p>{week?.description ?? `${formatCampaignDate(campaign.startDate)} – ${formatCampaignDate(campaign.endDate)}`}</p>
        </div>
        {(!user || user.role === "employee") && (
          <div className={styles.heroAction}>
            {!user && <Link className={styles.button} href="/sign-in?next=%2Fchallenge">Sign in to check in</Link>}
            {user?.role === "employee" && week && (
              <>
                <div className={styles.heroProgress}>
                  <span>{Math.min(week.checkinCount, WEEKLY_CHECK_IN_GOAL)} of {WEEKLY_CHECK_IN_GOAL} check-ins this week</span>
                  <progress aria-label="This week’s check-ins" value={Math.min(week.checkinCount, WEEKLY_CHECK_IN_GOAL)} max={WEEKLY_CHECK_IN_GOAL} />
                </div>
                <form action={checkInAction}>
                  <button className={styles.button} disabled={week.checkedInToday}>
                    {week.checkedInToday && <Check size={17} aria-hidden="true" />}
                    {week.checkedInToday ? "Checked in today" : "Check in today"}
                  </button>
                </form>
                <small>Check-ins use {campaign.timeZone.replaceAll("_", " ")} time.</small>
              </>
            )}
            {user?.role === "employee" && <small>{campaign.completedWeeks >= OVERALL_COMPLETION_GOAL && "Challenge completed · "}{campaign.completedWeeks} of {campaign.totalWeeks} weeks complete</small>}
          </div>
        )}
      </section>

      {user?.role === "employee" && week && <WeeklyPlan key={week.number} week={week} />}

      <section aria-labelledby="challenge-weeks">
        <div className={styles.sectionTitle}>
          <h2 id="challenge-weeks">Your four weeks</h2>
          <Link href="/events" className={styles.secondary}><CalendarDays size={16} aria-hidden="true" /> Browse events</Link>
        </div>
        <div className={styles.weekGrid}>
          {campaign.weeks.map((item, index) => {
            const Icon = weekIcons[index];
            const canSeeProgress = user?.role === "employee" && item.status !== "upcoming";
            return (
              <article key={item.number} className={styles.weekCard} data-current={item.status === "active"}>
                <details open={item.status === "active"}>
                  <summary className={styles.cardTop}>
                    <span className={styles.iconTile}><Icon size={21} aria-hidden="true" /></span>
                    <span className={styles.weekCopy}>
                      <span className={styles.muted}>Week {item.number} · {formatCampaignDate(item.startDate)} – {formatCampaignDate(item.endDate)}</span>
                      <strong className={styles.weekTitle}>{item.title}</strong>
                      <span className={styles.badge} data-accent={item.completed || item.status === "active"}>
                        {item.completed && <Check size={13} aria-hidden="true" />}
                        {canSeeProgress
                          ? item.completed ? "Complete" : `${item.checkinCount} / ${WEEKLY_CHECK_IN_GOAL} check-ins`
                          : item.status === "active" ? "This week" : item.status === "upcoming" ? "Upcoming" : "Past week"}
                      </span>
                    </span>
                    <ChevronDown className={styles.chevron} size={18} aria-hidden="true" />
                  </summary>
                  <ul className={styles.activityList}>
                    {item.activities.map(activity => <li key={activity}>{activity}</li>)}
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
