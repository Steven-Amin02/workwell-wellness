import { CalendarDays, Clock3, UserRound } from "lucide-react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { saveRegistrationAction } from "@/features/campaign/actions";
import campaignStyles from "@/features/campaign/campaign.module.css";
import { getCampaignOverview, getEventRegistration } from "@/features/campaign/data";
import { campaignNumber, campaignTimeZoneLabel, getEventDate } from "@/features/campaign/display";
import { fitnessLevelLabel, localizeCampaignEvent, preferredTimeLabel } from "@/features/campaign/localization";
import { fitnessLevels, registrationTimes } from "@/features/campaign/registration";
import { tr } from "@/lib/locale";
import { getLocale } from "@/lib/locale/server";
import { getUser } from "@/server/auth";

import styles from "./reservation.module.css";
import { ReservationSubmit } from "./reservation-submit";

export async function generateMetadata() {
  return { title: tr(await getLocale(), "Event reservation", "حجز الفعالية") };
}

export default async function EventReservationPage({ params, searchParams }: {
  params: Promise<{ eventId: string }>;
  searchParams: Promise<{ notice?: string | string[] }>;
}) {
  const [user, { eventId }, { notice }, locale] = await Promise.all([getUser(), params, searchParams, getLocale()]);
  const campaign = await getCampaignOverview(user?.id);
  const event = campaign.events.find((item) => item.id === eventId);
  if (!event) notFound();

  if (!user) redirect("/sign-in?next=" + encodeURIComponent("/events/" + event.id + "/reserve"));
  if (user.role !== "employee") redirect("/events?notice=restricted");

  const date = getEventDate(event.startsAt, user.timeZone, locale);
  const text = localizeCampaignEvent(locale, event);
  const details = event.rsvp ? await getEventRegistration(user.id, event.id) : null;
  const closed = notice === "closed" || !campaign.upcomingEvents.includes(event);
  const timeZoneLabel = campaignTimeZoneLabel(user.timeZone, locale);
  const previousTimeZone = details?.preferredTime && details.preferredTimeZone && details.preferredTimeZone !== user.timeZone
    ? campaignTimeZoneLabel(details.preferredTimeZone, locale)
    : null;
  const title = closed ? tr(locale, "Reservations closed", "أُغلق الحجز")
    : event.rsvp ? tr(locale, "Edit reservation", "تعديل الحجز") : tr(locale, "Reserve a spot", "احجز مكانًا");

  return (
    <div className={`${campaignStyles.page} ${styles.page}`}>
      <Link className="text-link" href={"/events#" + event.id}>{tr(locale, "Back to events", "العودة إلى الفعاليات")}</Link>
      <header className={styles.heading}>
        <h1>{title}</h1>
      </header>

      <section className={styles.session} aria-labelledby="reservation-session-title">
        <span className={campaignStyles.badge}>{text.typeLabel}</span>
        <h2 id="reservation-session-title">{text.title}</h2>
        <p className={campaignStyles.muted}>{text.description}</p>
        <div className={campaignStyles.eventMeta}>
          <span><CalendarDays size={16} aria-hidden="true" /><time dateTime={event.startsAt}>{date.date}{tr(locale, ", ", "، ")}{date.time}</time></span>
          <span><Clock3 size={16} aria-hidden="true" />{campaignNumber(event.durationMinutes, locale)} {tr(locale, "min", "دقيقة")}</span>
          {event.hostName && <span><UserRound size={16} aria-hidden="true" /><bdi>{event.hostName}</bdi></span>}
        </div>
      </section>

      {closed ? (
        <p className={campaignStyles.notice} role="status">{tr(locale, "Reservations close when the session starts.", "يُغلق الحجز عند بدء الجلسة.")}</p>
      ) : (
        <form className={styles.form} action={saveRegistrationAction} aria-labelledby="registration-details-title">
          <h2 id="registration-details-title">{tr(locale, "Your details", "بياناتك")}</h2>
          {notice === "invalid" && (
            <p className={campaignStyles.notice} role="alert">
              {tr(locale, "We couldn’t save your reservation. Choose the options again and retry.", "تعذّر حفظ الحجز. أعد تحديد الخيارات وحاول مرة أخرى.")}
            </p>
          )}
          <input type="hidden" name="eventId" value={event.id} />
          <dl className={styles.account}>
            <div><dt>{tr(locale, "Name", "الاسم")}</dt><dd><bdi>{user.name}</bdi></dd></div>
            <div><dt>{tr(locale, "Email", "البريد الإلكتروني")}</dt><dd><bdi dir="ltr">{user.email}</bdi></dd></div>
          </dl>

          <label className={styles.field}>
            <span>{tr(locale, "Preferred time", "الوقت المفضّل")} <span className={styles.optional}>{tr(locale, "Optional", "اختياري")}</span></span>
            <select name="preferredTime" defaultValue={details?.preferredTime ?? ""} aria-describedby="preferred-time-note">
              <option value="">{tr(locale, "No preference", "لا تفضيل")}</option>
              {registrationTimes.map((value) => <option key={value} value={value}>{preferredTimeLabel(locale, value)}</option>)}
            </select>
          </label>
          <p className={styles.help} id="preferred-time-note">
            {tr(locale, "Choose a time in", "اختر وقتًا بتوقيت")} <bdi>{timeZoneLabel}</bdi>{tr(locale,
              " for future planning. Your reservation is for the session time shown above.",
              " للمساعدة في التخطيط للفعاليات المقبلة. حجزك لهذه الجلسة في موعدها أعلاه.")}
            {previousTimeZone && <> {tr(locale, "Your previous preference used", "كان اختيارك السابق بتوقيت")} <bdi>{previousTimeZone}</bdi>.</>}
          </p>

          <label className={styles.field}>
            <span>{tr(locale, "Fitness level", "مستوى اللياقة")} <span className={styles.optional}>{tr(locale, "Optional", "اختياري")}</span></span>
            <select name="fitnessLevel" defaultValue={details?.fitnessLevel ?? ""}>
              <option value="">{tr(locale, "No preference", "لا تفضيل")}</option>
              {fitnessLevels.map((value) => <option key={value} value={value}>{fitnessLevelLabel(locale, value)}</option>)}
            </select>
          </label>

          <ReservationSubmit editing={event.rsvp} locale={locale} />
        </form>
      )}
    </div>
  );
}
