import { CalendarDays, Clock3, UserRound } from "lucide-react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { saveRegistrationAction } from "@/features/campaign/actions";
import campaignStyles from "@/features/campaign/campaign.module.css";
import { getCampaignOverview, getEventRegistration } from "@/features/campaign/data";
import { getEventDate } from "@/features/campaign/display";
import { fitnessLevels, registrationTimes } from "@/features/campaign/registration";
import { getUser } from "@/server/auth";

import styles from "./reservation.module.css";
import { ReservationSubmit } from "./reservation-submit";

export const metadata = { title: "Event reservation" };

export default async function EventReservationPage({ params, searchParams }: {
  params: Promise<{ eventId: string }>;
  searchParams: Promise<{ notice?: string | string[] }>;
}) {
  const [user, { eventId }, { notice }] = await Promise.all([getUser(), params, searchParams]);
  const campaign = getCampaignOverview(user?.id);
  const event = campaign.events.find((item) => item.id === eventId);
  if (!event) notFound();

  if (!user) redirect(`/sign-in?next=${encodeURIComponent(`/events/${event.id}/reserve`)}`);
  if (user.role !== "employee") redirect("/events?notice=restricted");

  const date = getEventDate(event.startsAt, user.timeZone);
  const details = event.rsvp ? getEventRegistration(user.id, event.id) : null;
  const closed = notice === "closed" || !campaign.upcomingEvents.includes(event);
  const timezoneLabel = user.timeZone.replaceAll("_", " ");
  const previousTimezone = details?.preferredTime && details.preferredTimeZone !== user.timeZone
    ? details.preferredTimeZone?.replaceAll("_", " ")
    : null;
  const title = closed ? "Reservations closed" : event.rsvp ? "Edit reservation" : "Reserve a spot";

  return (
    <div className={`${campaignStyles.page} ${styles.page}`}>
      <Link className="text-link" href={`/events#${event.id}`}>Back to events</Link>
      <header className={styles.heading}>
        <h1>{title}</h1>
      </header>

      <section className={styles.session} aria-labelledby="reservation-session-title">
        <span className={campaignStyles.badge}>{event.type}</span>
        <h2 id="reservation-session-title">{event.title}</h2>
        <p className={campaignStyles.muted}>{event.description}</p>
        <div className={campaignStyles.eventMeta}>
          <span><CalendarDays size={16} aria-hidden="true" /><time dateTime={event.startsAt}>{date.date}, {date.time}</time></span>
          <span><Clock3 size={16} aria-hidden="true" />{event.durationMinutes} min</span>
          {event.hostName && <span><UserRound size={16} aria-hidden="true" />{event.hostName}</span>}
        </div>
      </section>

      {closed ? (
        <p className={campaignStyles.notice} role="status">Reservations close when the session starts.</p>
      ) : (
        <form className={styles.form} action={saveRegistrationAction} aria-labelledby="registration-details-title">
          <h2 id="registration-details-title">Your details</h2>
          {notice === "invalid" && (
            <p className={campaignStyles.notice} role="alert">
              We couldn’t save your reservation. Choose the options again and retry.
            </p>
          )}
          <input type="hidden" name="eventId" value={event.id} />
          <dl className={styles.account}>
            <div><dt>Name</dt><dd>{user.name}</dd></div>
            <div><dt>Email</dt><dd>{user.email}</dd></div>
          </dl>

          <label className={styles.field}>
            <span>Preferred time <span className={styles.optional}>Optional</span></span>
            <select name="preferredTime" defaultValue={details?.preferredTime ?? ""} aria-describedby="preferred-time-note">
              <option value="">No preference</option>
              {registrationTimes.map((value) => <option key={value} value={value}>{value}</option>)}
            </select>
          </label>
          <p className={styles.help} id="preferred-time-note">
            Choose a time in {timezoneLabel} for future planning. Your reservation is for the session time shown above.
            {previousTimezone && <> Your previous preference used {previousTimezone}.</>}
          </p>

          <label className={styles.field}>
            <span>Fitness level <span className={styles.optional}>Optional</span></span>
            <select name="fitnessLevel" defaultValue={details?.fitnessLevel ?? ""}>
              <option value="">No preference</option>
              {fitnessLevels.map((value) => <option key={value} value={value}>{value}</option>)}
            </select>
          </label>

          <ReservationSubmit editing={event.rsvp} />
        </form>
      )}
    </div>
  );
}
