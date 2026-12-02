import { CalendarDays, ChevronDown, Download, Globe, Phone } from "lucide-react";
import { redirect } from "next/navigation";

import { archiveReportAction, attendanceAction, editCampaignDateAction, editEventAction } from "@/features/campaign/actions";
import styles from "@/features/campaign/campaign.module.css";
import { bookingContacts } from "@/features/campaign/contacts";
import { getCampaignOverview, getManagedEvents } from "@/features/campaign/data";
import { formatCampaignDate, getEventDate } from "@/features/campaign/display";
import { getCombinedCampaignReport, getReportArchives, wellbeingMetrics } from "@/features/campaign/reporting";
import { OVERALL_COMPLETION_GOAL, WEEKLY_CHECK_IN_GOAL } from "@/features/campaign/schedule";
import { requireUser } from "@/server/auth";

import bookingStyles from "./booking.module.css";
import { PrintReport } from "./print-report";

const notices = {
  saved: "Event details saved.",
  confirm: "Attendance confirmed.",
  undo: "Attendance confirmation removed.",
  closed: "Attendance can be recorded once a session starts.",
  missing: "That reservation is no longer available.",
  invalid: "Check the booking details and use a complete meeting link.",
  restricted: "A coordinator or event planner can manage sessions.",
  "campaign-date": "Campaign dates saved.",
  "invalid-date": "Choose a valid start date.",
  "environment-date": "Deployment settings control the campaign start date.",
  "campaign-locked": "The campaign start date is locked while employees are participating.",
  "archive-not-ready": "The report can be archived after the follow-up survey closes.",
  "archive-saved": "A report version was archived.",
  "archive-existing": "This report version is already archived."
};

export const metadata = { title: "Campaign Admin" };

function formatScore(value: number | null, signed = false) {
  return value === null ? "—" : `${signed && value > 0 ? "+" : ""}${value.toFixed(2)}`;
}

function EngagementReport() {
  const { engagement: report, wellbeing } = getCombinedCampaignReport();
  const archives = getReportArchives();
  const percent = new Intl.NumberFormat("en", { style: "percent", maximumFractionDigits: 1 });
  const percentage = report.participationRate === null
    ? "—"
    : percent.format(report.participationRate);
  const completionPercentage = report.overallCompletionRate === null ? "" : ` (${percent.format(report.overallCompletionRate)})`;
  const cards = [
    { label: "Eligible employees", value: report.eligibleEmployees },
    { label: "Engaged employees", value: report.engagedEmployees },
    { label: "Participation rate", value: percentage },
    { label: "Challenge participants", value: report.challengeParticipants },
    { label: "Challenge completers", value: report.overallCompleters }
  ];

  return (
    <section aria-labelledby="engagement-report">
      <div className={styles.sectionTitle}>
        <h2 id="engagement-report">Engagement report</h2>
        <div className={styles.reportControls}>
          <PrintReport />
          <a href="/admin/report" className={styles.secondary}><Download size={16} aria-hidden="true" /> Download CSV</a>
        </div>
      </div>
      <div className={styles.summaryGrid}>
        {cards.map(({ label, value }) => (
          <div className={styles.summaryCard} key={label} data-emphasis={label === "Participation rate"}><strong>{value}</strong><span>{label}</span></div>
        ))}
      </div>
      <p className={`${styles.muted} ${styles.smallCopy}`}>
        {formatCampaignDate(report.startDate)} – {formatCampaignDate(report.endDate)}. Participation is the share of eligible employees with at least one check-in or confirmed event attendance.
      </p>
      <p className={`${styles.muted} ${styles.smallCopy}`}>
        {report.overallCompleters} of {report.eligibleEmployees} eligible employees{completionPercentage} completed the challenge by checking in on {WEEKLY_CHECK_IN_GOAL} different days in at least {OVERALL_COMPLETION_GOAL} weeks.
      </p>

      <div className={styles.reportTables}>
        <section className={styles.tableCard}>
          <h3 id="weekly-report-heading">Challenge by week</h3>
          <table className={styles.table} aria-labelledby="weekly-report-heading">
            <thead><tr><th scope="col">Week</th><th scope="col">Joined</th><th scope="col">Finished</th><th scope="col">Check-ins</th></tr></thead>
            <tbody>
              {report.weeks.map(week => (
                <tr key={week.number}><th scope="row">{week.title}</th><td>{week.participants}</td><td>{week.completed}</td><td>{week.checkins}</td></tr>
              ))}
            </tbody>
          </table>
        </section>
        <section className={styles.tableCard}>
          <h3 id="attendance-report-heading">Event attendance</h3>
          <table className={styles.table} aria-labelledby="attendance-report-heading">
            <thead><tr><th scope="col">Session</th><th scope="col">RSVPs</th><th scope="col">Attended</th></tr></thead>
            <tbody>
              {report.events.map(event => (
                <tr key={event.id}><th scope="row">{event.title}</th><td>{event.reservations}</td><td>{event.attendees}</td></tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>

      <section className={styles.section} aria-labelledby="wellbeing-report">
        <div className={styles.sectionTitle}><h2 id="wellbeing-report">Self-reported wellbeing</h2></div>
        <div className={styles.tableCard}>
          <table className={styles.table} aria-labelledby="wellbeing-report">
            <thead>
              <tr>
                <th scope="col">Measure</th>
                <th scope="col">Baseline <span className={styles.responseCount}>({wellbeing.baseline.responses})</span></th>
                <th scope="col">Follow-up <span className={styles.responseCount}>({wellbeing.followup.responses})</span></th>
                <th scope="col">Matched change <span className={styles.responseCount}>({wellbeing.matched.responses})</span></th>
              </tr>
            </thead>
            <tbody>
              {wellbeingMetrics.map((metric, index) => (
                <tr key={metric}>
                  <th scope="row">{metric}</th>
                  <td>{formatScore(wellbeing.baseline.averages[index])}</td>
                  <td>{formatScore(wellbeing.followup.averages[index])}</td>
                  <td>{formatScore(wellbeing.matched.deltas[index], true)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className={`${styles.muted} ${styles.smallCopy}`}>
            Responses use a 1–5 scale. Matched change averages the difference for employees who answered both surveys. Small groups&apos; scores remain private.
          </p>
        </div>
      </section>

      <section className={`${styles.section} ${styles.screenOnly}`} aria-labelledby="report-archive">
        <div className={styles.sectionTitle}>
          <h2 id="report-archive">Report archive</h2>
          {report.readyToArchive && <form action={archiveReportAction}><button className={styles.secondary}>Archive current report</button></form>}
        </div>
        <div className={styles.managementCard}>
          {!report.readyToArchive && <p className={styles.muted}>Final report due {formatCampaignDate(report.reportDueDate)}. Archive a version after the follow-up survey closes.</p>}
          {archives.length === 0 ? <p className={styles.muted}>No report versions are archived.</p> : (
            <ul className={styles.archiveList}>
              {archives.map(archive => (
                <li key={archive.id}>
                  <span>Version {archive.id} · Campaign started {archive.startDate} · Archived {getEventDate(archive.capturedAt, report.timeZone).date}</span>
                  <a href={`/admin/report?archive=${archive.id}`} className={styles.quietButton} aria-label={`Download report version ${archive.id}`}>Download CSV</a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </section>
  );
}

function CampaignSchedule() {
  const campaign = getCampaignOverview();
  return (
    <section className={`${styles.section} ${styles.screenOnly}`} aria-labelledby="campaign-schedule">
      <div className={styles.sectionTitle}><h2 id="campaign-schedule">Campaign schedule</h2></div>
      <div className={styles.managementCard}>
        <p className={styles.muted}>
          Runs {formatCampaignDate(campaign.startDate)} – {formatCampaignDate(campaign.endDate)} in {campaign.timeZone.replaceAll("_", " ")} time.
          {campaign.dateSetByEnvironment ? " Deployment settings set the start date." : " A new start date changes when the four-week schedule runs."}
        </p>
        {!campaign.dateSetByEnvironment && (
          <form action={editCampaignDateAction} className={styles.dateForm}>
            <label>Campaign start <input name="startDate" type="date" defaultValue={campaign.startDate} required /></label>
            <button className={styles.secondary}>Save date</button>
          </form>
        )}
      </div>
    </section>
  );
}

function BookingContacts() {
  return (
    <details id="booking-contacts" className={`${styles.managementCard} ${bookingStyles.contacts}`}>
      <summary className={styles.disclosure}>
        Instructor and expert contacts
        <ChevronDown size={17} aria-hidden="true" />
      </summary>
      <p className={styles.muted}>Confirm availability directly before marking a booking as confirmed.</p>
      <ul className={bookingStyles.contactList}>
        {bookingContacts.map(contact => (
          <li className={bookingStyles.contact} key={contact.id}>
            <span className={bookingStyles.category}>{contact.category}</span>
            <h3>{contact.name}</h3>
            <p className={styles.muted}>{contact.description}</p>
            {(contact.phone || contact.website) && (
              <div className={bookingStyles.contactLinks}>
                {contact.phone && (
                  <a className={styles.quietButton} href={`tel:${contact.phone.replace(/\D/g, "").replace(/^0/, "+20")}`} aria-label={`Call ${contact.name} at ${contact.phone}`}>
                    <Phone size={15} aria-hidden="true" /> {contact.phone}
                  </a>
                )}
                {contact.website && (
                  <a className={styles.quietButton} href={contact.website} target="_blank" rel="noreferrer" aria-label={`${contact.name} website`}>
                    <Globe size={15} aria-hidden="true" /> Website
                  </a>
                )}
              </div>
            )}
          </li>
        ))}
      </ul>
    </details>
  );
}

function EventManagement({ timeZone }: { timeZone: string }) {
  return (
    <section className={`${styles.section} ${styles.screenOnly}`} aria-labelledby="event-management">
      <div className={styles.sectionTitle}><h2 id="event-management">Manage events</h2></div>
      <BookingContacts />
      <div className={styles.managementList}>
        {getManagedEvents().map(event => {
          const date = getEventDate(event.startsAt, timeZone);
          return (
            <article key={event.id} id={event.id} className={styles.managementCard}>
              <header>
                <div>
                  <h3>{event.title}</h3>
                  <p className={styles.eventMeta}>
                    <span><CalendarDays size={15} aria-hidden="true" /><time dateTime={event.startsAt}>{date.date}, {date.time}</time></span>
                    <span>{event.type}</span>
                  </p>
                </div>
                <span className={styles.badge}>{event.guests.length} {event.guests.length === 1 ? "RSVP" : "RSVPs"}</span>
              </header>

              <form action={editEventAction} className={bookingStyles.form}>
                <input type="hidden" name="eventId" value={event.id} />
                <div className={bookingStyles.formFields}>
                  <label>
                    Booking contact
                    <select name="contactId" defaultValue={event.contactId ?? ""}>
                      <option value="">No contact selected</option>
                      {bookingContacts.map(contact => <option value={contact.id} key={contact.id}>{contact.name}</option>)}
                    </select>
                  </label>
                  <label>
                    Booking status
                    <select name="bookingStatus" defaultValue={event.bookingStatus} aria-describedby={`${event.id}-booking-note`}>
                      <option value="not-contacted">Not contacted</option>
                      <option value="contacted">Contacted</option>
                      <option value="confirmed">Confirmed</option>
                    </select>
                  </label>
                </div>
                <p id={`${event.id}-booking-note`} className={styles.muted}>A confirmed contact appears as the host unless you enter a different display name.</p>
                <div className={bookingStyles.formFields}>
                  <label>Host display name <input name="hostName" defaultValue={event.hostName ?? ""} maxLength={100} /></label>
                  <label>Meeting link <input name="joinUrl" type="url" defaultValue={event.joinUrl ?? ""} maxLength={2000} placeholder="https://" /></label>
                </div>
                <button className={styles.secondary} aria-label={`Save details for ${event.title}`}>Save details</button>
              </form>

              {event.guests.length > 0 && (
                <details className={styles.roster} open={event.started}>
                  <summary className={styles.disclosure}>
                    {event.started ? "Confirm attendance" : "View RSVP list"}
                    <ChevronDown size={17} aria-hidden="true" />
                  </summary>
                  <ul>
                    {event.guests.map(guest => (
                      <li key={guest.id}>
                        <div>
                          <strong>{guest.name}</strong><small>{guest.email}</small>
                          {guest.preferredTime && <small>Preferred time · {guest.preferredTime}{guest.preferredTimeZone ? ` (${guest.preferredTimeZone.replaceAll("_", " ")})` : ""}</small>}
                          {guest.fitnessLevel && <small>Fitness level · {guest.fitnessLevel}</small>}
                        </div>
                        {event.started && (
                          <form action={attendanceAction}>
                            <input type="hidden" name="eventId" value={event.id} />
                            <input type="hidden" name="userId" value={guest.id} />
                            <input type="hidden" name="intent" value={guest.attended_at ? "undo" : "confirm"} />
                            <button className={guest.attended_at ? styles.quietButton : styles.button} aria-label={`${guest.attended_at ? "Undo attendance for" : "Confirm attendance for"} ${guest.name}`}>
                              {guest.attended_at ? "Undo attendance" : "Mark attended"}
                            </button>
                          </form>
                        )}
                      </li>
                    ))}
                  </ul>
                </details>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}

export default async function AdminPage({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  const [user, { notice }] = await Promise.all([requireUser(), searchParams]);
  const canReport = user.role === "coordinator" || user.role === "analyst";
  const canManage = user.role === "coordinator" || user.role === "planner";
  if (!canReport && !canManage) redirect("/dashboard");
  const message = notice && Object.hasOwn(notices, notice) ? notices[notice as keyof typeof notices] : null;

  return (
    <div className={styles.page}>
      <header className={styles.heading}>
        <h1>Campaign Admin</h1>
        <p className={styles.intro}>{canReport ? "Track how employees participate in the campaign." : "Manage session details and confirm attendance."}</p>
      </header>
      {canReport && canManage && (
        <nav aria-label="Campaign admin sections" className={styles.adminNav}>
          <a className={styles.quietButton} href="#engagement-report">Report</a>
          <a className={styles.quietButton} href="#campaign-schedule">Schedule</a>
          <a className={styles.quietButton} href="#event-management">Events</a>
        </nav>
      )}
      {message && <div role="status" className={styles.notice}>{message}</div>}
      {canReport && <EngagementReport />}
      {user.role === "coordinator" && <CampaignSchedule />}
      {canManage && <EventManagement timeZone={user.timeZone} />}
    </div>
  );
}
