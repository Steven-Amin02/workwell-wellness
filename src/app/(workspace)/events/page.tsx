import { CalendarDays, Check, Clock3, UserRound, Video } from "lucide-react";
import Link from "next/link";

import { reservationAction } from "@/features/campaign/actions";
import styles from "@/features/campaign/campaign.module.css";
import { getCampaignOverview, type WellnessEvent } from "@/features/campaign/data";
import { campaignNumber, campaignTimeZoneLabel, getEventDate } from "@/features/campaign/display";
import { localizeCampaignEvent } from "@/features/campaign/localization";
import { tr, type Locale } from "@/lib/locale";
import { getLocale } from "@/lib/locale/server";
import { getUser } from "@/server/auth";

function eventNotices(locale: Locale) {
  return {
    reserve: tr(locale, "Your reservation is confirmed.", "تم تأكيد حجزك."),
    updated: tr(locale, "Your reservation was updated.", "تم تحديث حجزك."),
    cancel: tr(locale, "Your reservation was canceled.", "تم إلغاء حجزك."),
    closed: tr(locale, "Reservations close when the session starts.", "يُغلق الحجز عند بدء الجلسة."),
    restricted: tr(locale, "Employee accounts can reserve event spots.", "يمكن للموظفين حجز أماكن في الفعاليات."),
    invalid: tr(locale, "We couldn't save that reservation.", "تعذّر حفظ الحجز.")
  };
}

export async function generateMetadata() {
  return { title: tr(await getLocale(), "Events", "الفعاليات") };
}

function EventCard({ event, timeZone, locale, canReserve, guest, past }: {
  event: WellnessEvent;
  timeZone: string;
  locale: Locale;
  canReserve: boolean;
  guest: boolean;
  past: boolean;
}) {
  const date = getEventDate(event.startsAt, timeZone, locale);
  const text = localizeCampaignEvent(locale, event);
  const reservePath = "/events/" + event.id + "/reserve";
  const isLive = past && Date.now() < Date.parse(event.startsAt) + event.durationMinutes * 60_000;
  const reserveLabel = event.rsvp
    ? tr(locale, "Edit reservation", "تعديل الحجز")
    : tr(locale, "Reserve a spot", "احجز مكانًا");
  return (
    <article id={event.id} className={styles.eventCard} data-category={event.type}>
      <div aria-hidden="true" className={styles.eventDate}>
        <strong>{date.day}</strong><small>{date.month}</small>
      </div>
      <div className={styles.eventInfo}>
        <div className={styles.eventBadges}>
          <span className={styles.badge} data-accent={isLive}>{isLive ? tr(locale, "In progress", "تُقام الآن") : text.typeLabel}</span>
          {event.attended ? (
            <span className={styles.badge} data-accent="true"><Check size={13} aria-hidden="true" /> {tr(locale, "Attended", "تم الحضور")}</span>
          ) : event.rsvp && (!past || isLive) && (
            <span className={styles.badge} data-accent="true"><Check size={13} aria-hidden="true" /> {tr(locale, "Reserved", "تم الحجز")}</span>
          )}
        </div>
        <h3>{text.title}</h3>
        <p className={styles.muted}>{text.description}</p>
        <div className={styles.eventMeta}>
          <span><CalendarDays size={15} aria-hidden="true" /><time dateTime={event.startsAt}>{date.date}{tr(locale, ", ", "، ")}{date.time}</time></span>
          <span><Clock3 size={15} aria-hidden="true" />{campaignNumber(event.durationMinutes, locale)} {tr(locale, "min", "دقيقة")}</span>
          {event.hostName && <span><UserRound size={15} aria-hidden="true" /><bdi>{event.hostName}</bdi></span>}
        </div>
      </div>
      <div className={styles.eventActions}>
        {event.joinUrl && (!past || isLive) && (
          <a className={styles.button} href={event.joinUrl} target="_blank" rel="noreferrer">
            <Video size={17} aria-hidden="true" /> {tr(locale, "Join event", "انضم إلى الفعالية")}
          </a>
        )}
        {guest && !past && (
          <Link href={"/sign-in?next=" + encodeURIComponent(reservePath)} className={styles.button}
            aria-label={tr(locale, "Sign in to reserve a spot for ", "سجّل الدخول لحجز مكان في ") + text.title}>
            {tr(locale, "Sign in to reserve", "سجّل الدخول للحجز")}
          </Link>
        )}
        {canReserve && !past && (
          <Link href={reservePath} className={event.rsvp ? styles.secondary : styles.button}
            aria-label={tr(locale, reserveLabel + " for ", reserveLabel + " في ") + text.title}>
            {reserveLabel}
          </Link>
        )}
        {canReserve && !past && event.rsvp && (
          <form action={reservationAction}>
            <input type="hidden" name="eventId" value={event.id} />
            <input type="hidden" name="intent" value="cancel" />
            <button className={styles.quietButton} aria-label={tr(locale, "Cancel reservation for ", "إلغاء الحجز في ") + text.title}>
              {tr(locale, "Cancel reservation", "إلغاء الحجز")}
            </button>
          </form>
        )}
        {event.rsvp && (!past || isLive) && !event.joinUrl && (
          <small className={styles.muted}>{event.meetingLinkConfigured
            ? tr(locale, "Join link opens 15 minutes early.", "يتاح رابط الانضمام قبل البدء بـ١٥ دقيقة.")
            : tr(locale, "Meeting link pending.", "رابط الاجتماع قيد التجهيز.")}</small>
        )}
      </div>
    </article>
  );
}

export default async function EventsPage({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  const [user, { notice }, locale] = await Promise.all([getUser(), searchParams, getLocale()]);
  const campaign = await getCampaignOverview(user?.id);
  const timeZone = user?.timeZone || campaign.timeZone;
  const past = campaign.events.filter(event => !campaign.upcomingEvents.includes(event));
  const cardProps = { timeZone, locale, canReserve: user?.role === "employee", guest: !user };
  const notices = eventNotices(locale);
  const message = notice && Object.hasOwn(notices, notice) ? notices[notice as keyof typeof notices] : null;

  return (
    <div className={styles.page}>
      <header className={styles.heading}>
        <h1>{tr(locale, "Events", "الفعاليات")}</h1>
        <p className={styles.intro}>{tr(locale, "Join virtual workshops, a movement class, and guided meditation.", "شارك في ورش عمل عن بُعد وحصص حركة وتأمّل موجّه.")}</p>
        <p className={styles.timezone}>
          <Clock3 size={16} aria-hidden="true" /> {tr(locale, "Times in", "المواعيد بتوقيت")} <bdi>{campaignTimeZoneLabel(timeZone, locale)}</bdi>
        </p>
      </header>

      {message && <div role="status" className={styles.notice}>{message}</div>}

      <section aria-labelledby="upcoming-events">
        <div className={styles.sectionTitle}><h2 id="upcoming-events">{tr(locale, "Upcoming events", "الفعاليات القادمة")}</h2></div>
        {campaign.upcomingEvents.length ? (
          <div className={styles.eventList}>
            {campaign.upcomingEvents.map(event => <EventCard key={event.id} event={event} {...cardProps} past={false} />)}
          </div>
        ) : <p className={styles.empty}>{tr(locale, "There are no upcoming sessions on the campaign calendar.", "لا توجد جلسات قادمة في تقويم الحملة.")}</p>}
      </section>

      {past.length > 0 && (
        <section className={styles.section} aria-labelledby="past-events">
          <div className={styles.sectionTitle}><h2 id="past-events">{tr(locale, "Recent events", "الفعاليات الأخيرة")}</h2></div>
          <div className={styles.eventList}>
            {[...past].reverse().map(event => <EventCard key={event.id} event={event} {...cardProps} past />)}
          </div>
        </section>
      )}
    </div>
  );
}
