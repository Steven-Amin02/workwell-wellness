import { CalendarDays, Check, Clock3, UserRound, Video } from "lucide-react";
import Link from "next/link";

import { reservationAction } from "@/features/campaign/actions";
import styles from "@/features/campaign/campaign.module.css";
import { getCampaignOverview, type WellnessEvent } from "@/features/campaign/data";
import { getEventDate } from "@/features/campaign/display";
import { getUser } from "@/server/auth";

const notices = {
  reserve: "Your reservation is confirmed.",
  updated: "Your reservation was updated.",
  cancel: "Your reservation was canceled.",
  closed: "Reservations close when the session starts.",
  restricted: "Employee accounts can reserve event spots.",
  invalid: "We couldn't save that reservation."
};

export const metadata = { title: "Events" };

function EventCard({ event, timeZone, canReserve, guest, past }: {
  event: WellnessEvent;
  timeZone: string;
  canReserve: boolean;
  guest: boolean;
  past: boolean;
}) {
  const date = getEventDate(event.startsAt, timeZone);
  const reservePath = `/events/${event.id}/reserve`;
  const isLive = past && Date.now() < Date.parse(event.startsAt) + event.durationMinutes * 60_000;
  return (
    <article id={event.id} className={styles.eventCard} data-category={event.type}>
      <div aria-hidden="true" className={styles.eventDate}>
        <strong>{date.day}</strong><small>{date.month}</small>
      </div>
      <div className={styles.eventInfo}>
        <div className={styles.eventBadges}>
          <span className={styles.badge} data-accent={isLive}>{isLive ? "In progress" : event.type}</span>
          {event.attended ? (
            <span className={styles.badge} data-accent="true"><Check size={13} aria-hidden="true" /> Attended</span>
          ) : event.rsvp && (!past || isLive) && (
            <span className={styles.badge} data-accent="true"><Check size={13} aria-hidden="true" /> Reserved</span>
          )}
        </div>
        <h3>{event.title}</h3>
        <p className={styles.muted}>{event.description}</p>
        <div className={styles.eventMeta}>
          <span><CalendarDays size={15} aria-hidden="true" /><time dateTime={event.startsAt}>{date.date}, {date.time}</time></span>
          <span><Clock3 size={15} aria-hidden="true" />{event.durationMinutes} min</span>
          {event.hostName && <span><UserRound size={15} aria-hidden="true" />{event.hostName}</span>}
        </div>
      </div>
      <div className={styles.eventActions}>
        {event.joinUrl && (!past || isLive) && (
          <a className={styles.button} href={event.joinUrl} target="_blank" rel="noreferrer"><Video size={17} aria-hidden="true" /> Join event</a>
        )}
        {guest && !past && (
          <Link href={`/sign-in?next=${encodeURIComponent(reservePath)}`} className={styles.button}
            aria-label={`Sign in to reserve a spot for ${event.title}`}>Sign in to reserve</Link>
        )}
        {canReserve && !past && (
          <Link href={reservePath} className={event.rsvp ? styles.secondary : styles.button}
            aria-label={`${event.rsvp ? "Edit reservation for" : "Reserve a spot for"} ${event.title}`}>
            {event.rsvp ? "Edit reservation" : "Reserve a spot"}
          </Link>
        )}
        {canReserve && !past && event.rsvp && (
          <form action={reservationAction}>
            <input type="hidden" name="eventId" value={event.id} />
            <input type="hidden" name="intent" value="cancel" />
            <button className={styles.quietButton} aria-label={`Cancel reservation for ${event.title}`}>Cancel reservation</button>
          </form>
        )}
        {event.rsvp && (!past || isLive) && !event.joinUrl && (
          <small className={styles.muted}>{event.meetingLinkConfigured ? "Join link opens 15 minutes early." : "Meeting link pending."}</small>
        )}
      </div>
    </article>
  );
}

export default async function EventsPage({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  const [user, { notice }] = await Promise.all([getUser(), searchParams]);
  const campaign = getCampaignOverview(user?.id);
  const timeZone = user?.timeZone || campaign.timeZone;
  const past = campaign.events.filter(event => !campaign.upcomingEvents.includes(event));
  const cardProps = { timeZone, canReserve: user?.role === "employee", guest: !user };
  const message = notice && Object.hasOwn(notices, notice) ? notices[notice as keyof typeof notices] : null;

  return (
    <div className={styles.page}>
      <header className={styles.heading}>
        <h1>Events</h1>
        <p className={styles.intro}>Join virtual workshops, a movement class, and guided meditation.</p>
        <p className={styles.timezone}><Clock3 size={16} aria-hidden="true" /> Times in {timeZone.replaceAll("_", " ")}</p>
      </header>

      {message && <div role="status" className={styles.notice}>{message}</div>}

      <section aria-labelledby="upcoming-events">
        <div className={styles.sectionTitle}><h2 id="upcoming-events">Upcoming events</h2></div>
        {campaign.upcomingEvents.length ? (
          <div className={styles.eventList}>
            {campaign.upcomingEvents.map(event => <EventCard key={event.id} event={event} {...cardProps} past={false} />)}
          </div>
        ) : <p className={styles.empty}>There are no upcoming sessions on the campaign calendar.</p>}
      </section>

      {past.length > 0 && (
        <section className={styles.section} aria-labelledby="past-events">
          <div className={styles.sectionTitle}><h2 id="past-events">Recent events</h2></div>
          <div className={styles.eventList}>
            {[...past].reverse().map(event => <EventCard key={event.id} event={event} {...cardProps} past />)}
          </div>
        </section>
      )}
    </div>
  );
}
