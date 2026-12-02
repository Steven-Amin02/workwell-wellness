import { CalendarDays, ChevronDown, Download, Globe, Phone } from "lucide-react";
import { redirect } from "next/navigation";

import { archiveReportAction, attendanceAction, editCampaignDateAction, editEventAction } from "@/features/campaign/actions";
import styles from "@/features/campaign/campaign.module.css";
import { bookingContacts } from "@/features/campaign/contacts";
import { getCampaignOverview, getManagedEvents } from "@/features/campaign/data";
import { campaignNumber, campaignTimeZoneLabel, formatCampaignDate, getEventDate } from "@/features/campaign/display";
import { campaignEventTitle, campaignWeekTitle, fitnessLevelLabel, localizeBookingContact, localizeCampaignEvent, preferredTimeLabel } from "@/features/campaign/localization";
import { getCombinedCampaignReport, getReportArchives, wellbeingMetricLabels } from "@/features/campaign/reporting";
import { OVERALL_COMPLETION_GOAL, WEEKLY_CHECK_IN_GOAL } from "@/features/campaign/schedule";
import { localeTag, tr, type Locale } from "@/lib/locale";
import { getLocale } from "@/lib/locale/server";
import { requireUser } from "@/server/auth";

import bookingStyles from "./booking.module.css";
import { PrintReport } from "./print-report";

function adminNotices(locale: Locale) {
  return {
    saved: tr(locale, "Event details saved.", "تم حفظ تفاصيل الفعالية."),
    confirm: tr(locale, "Attendance confirmed.", "تم تأكيد الحضور."),
    undo: tr(locale, "Attendance confirmation removed.", "أُلغي تأكيد الحضور."),
    closed: tr(locale, "Attendance can be recorded once a session starts.", "يمكن تسجيل الحضور بعد بدء الجلسة."),
    missing: tr(locale, "That reservation is no longer available.", "هذا الحجز لم يعد متاحًا."),
    invalid: tr(locale, "Check the booking details and use a complete meeting link.", "تحقّق من تفاصيل الحجز واستخدم رابط اجتماع كاملًا."),
    restricted: tr(locale, "A coordinator or event planner can manage sessions.", "يدير الجلسات منسّق الحملة أو منظّم الفعاليات."),
    "campaign-date": tr(locale, "Campaign dates saved.", "تم حفظ تواريخ الحملة."),
    "invalid-date": tr(locale, "Choose a valid start date.", "اختر تاريخ بدء صالحًا."),
    "environment-date": tr(locale, "Deployment settings control the campaign start date.", "يُحدّد تاريخ بدء الحملة من إعدادات النشر."),
    "campaign-locked": tr(locale, "The campaign start date is locked while employees are participating.", "يُثبّت تاريخ بدء الحملة أثناء مشاركة الموظفين."),
    "archive-not-ready": tr(locale, "The report can be archived after the follow-up survey closes.", "يمكن أرشفة التقرير بعد إغلاق استبيان المتابعة."),
    "archive-saved": tr(locale, "A report version was archived.", "تمت أرشفة نسخة من التقرير."),
    "archive-existing": tr(locale, "This report version is already archived.", "هذه النسخة محفوظة في الأرشيف بالفعل.")
  };
}

export async function generateMetadata() {
  return { title: tr(await getLocale(), "Campaign Admin", "إدارة الحملة") };
}

function formatScore(value: number | null, locale: Locale, signed = false) {
  if (value === null) return "—";
  return new Intl.NumberFormat(localeTag(locale), {
    signDisplay: signed ? "exceptZero" : "auto",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
    useGrouping: false
  }).format(value);
}

async function EngagementReport({ locale }: { locale: Locale }) {
  const t = (en: string, ar: string) => tr(locale, en, ar);
  const number = (value: number) => campaignNumber(value, locale);
  const date = (value: string) => formatCampaignDate(value, locale);
  const [{ engagement: report, wellbeing }, archives] = await Promise.all([
    getCombinedCampaignReport(),
    getReportArchives(),
  ]);
  const percent = new Intl.NumberFormat(localeTag(locale), { style: "percent", maximumFractionDigits: 1 });
  const percentage = report.participationRate === null
    ? "—"
    : percent.format(report.participationRate);
  const completionPercentage = report.overallCompletionRate === null ? "" : ` (${percent.format(report.overallCompletionRate)})`;
  const cards = [
    { label: t("Eligible employees", "الموظفون المؤهّلون"), value: number(report.eligibleEmployees) },
    { label: t("Engaged employees", "الموظفون المشاركون"), value: number(report.engagedEmployees) },
    { label: t("Participation rate", "نسبة المشاركة"), value: percentage, emphasis: true },
    { label: t("Challenge participants", "المشاركون في التحدّي"), value: number(report.challengeParticipants) },
    { label: t("Challenge completers", "أتمّوا التحدّي"), value: number(report.overallCompleters) }
  ];

  return (
    <section aria-labelledby="engagement-report">
      <div className={styles.sectionTitle}>
        <h2 id="engagement-report">{t("Engagement report", "تقرير المشاركة")}</h2>
        <div className={styles.reportControls}>
          <PrintReport locale={locale} />
          <a href="/admin/report" className={styles.secondary}><Download size={16} aria-hidden="true" /> {t("Download CSV", "تنزيل CSV")}</a>
        </div>
      </div>
      <div className={styles.summaryGrid}>
        {cards.map(({ label, value, emphasis }) => (
          <div className={styles.summaryCard} key={label} data-emphasis={emphasis}><strong>{value}</strong><span>{label}</span></div>
        ))}
      </div>
      <p className={`${styles.muted} ${styles.smallCopy}`}>
        {t(
          date(report.startDate) + " – " + date(report.endDate) + ". Participation is the share of eligible employees with at least one check-in or confirmed event attendance.",
          "من " + date(report.startDate) + " إلى " + date(report.endDate) + ". تُحسب المشاركة كنسبة الموظفين المؤهّلين الذين سجّلوا مرة واحدة على الأقل أو تأكّد حضورهم فعالية."
        )}
      </p>
      <p className={`${styles.muted} ${styles.smallCopy}`}>
        {t(
          report.overallCompleters + " of " + report.eligibleEmployees + " eligible employees" + completionPercentage
            + " completed the challenge by checking in on " + WEEKLY_CHECK_IN_GOAL + " different days in at least " + OVERALL_COMPLETION_GOAL + " weeks.",
          "أتمّ التحدّي " + number(report.overallCompleters) + " من أصل " + number(report.eligibleEmployees) + " موظف مؤهّل"
            + completionPercentage + "، بالمشاركة في يومين مختلفين لما لا يقل عن " + number(OVERALL_COMPLETION_GOAL) + " أسابيع."
        )}
      </p>

      <div className={styles.reportTables}>
        <section className={styles.tableCard}>
          <h3 id="weekly-report-heading">{t("Challenge by week", "التحدّي حسب الأسبوع")}</h3>
          <table className={styles.table} aria-labelledby="weekly-report-heading">
            <thead><tr><th scope="col">{t("Week", "الأسبوع")}</th><th scope="col">{t("Joined", "شاركوا")}</th><th scope="col">{t("Finished", "أتمّوا")}</th><th scope="col">{t("Check-ins", "التسجيلات")}</th></tr></thead>
            <tbody>
              {report.weeks.map(week => (
                <tr key={week.number}><th scope="row">{campaignWeekTitle(locale, week.number, week.title)}</th><td>{number(week.participants)}</td><td>{number(week.completed)}</td><td>{number(week.checkins)}</td></tr>
              ))}
            </tbody>
          </table>
        </section>
        <section className={styles.tableCard}>
          <h3 id="attendance-report-heading">{t("Event attendance", "حضور الفعاليات")}</h3>
          <table className={styles.table} aria-labelledby="attendance-report-heading">
            <thead><tr><th scope="col">{t("Session", "الجلسة")}</th><th scope="col">{t("RSVPs", "الحجوزات")}</th><th scope="col">{t("Attended", "الحضور")}</th></tr></thead>
            <tbody>
              {report.events.map(event => (
                <tr key={event.id}><th scope="row">{campaignEventTitle(locale, event.id, event.title)}</th><td>{number(event.reservations)}</td><td>{number(event.attendees)}</td></tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>

      <section className={styles.section} aria-labelledby="wellbeing-report">
        <div className={styles.sectionTitle}><h2 id="wellbeing-report">{t("Self-reported wellbeing", "العافية بحسب إفادة المشاركين")}</h2></div>
        <div className={styles.tableCard}>
          <table className={styles.table} aria-labelledby="wellbeing-report">
            <thead>
              <tr>
                <th scope="col">{t("Measure", "المؤشّر")}</th>
                <th scope="col">{t("Baseline", "التقييم الأوّلي")} <span className={styles.responseCount}>({number(wellbeing.baseline.responses)})</span></th>
                <th scope="col">{t("Follow-up", "المتابعة")} <span className={styles.responseCount}>({number(wellbeing.followup.responses)})</span></th>
                <th scope="col">{t("Matched change", "التغيّر المقارن")} <span className={styles.responseCount}>({number(wellbeing.matched.responses)})</span></th>
              </tr>
            </thead>
            <tbody>
              {wellbeingMetricLabels(locale).map((metric, index) => (
                <tr key={metric}>
                  <th scope="row">{metric}</th>
                  <td>{formatScore(wellbeing.baseline.averages[index], locale)}</td>
                  <td>{formatScore(wellbeing.followup.averages[index], locale)}</td>
                  <td>{formatScore(wellbeing.matched.deltas[index], locale, true)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className={`${styles.muted} ${styles.smallCopy}`}>
            {t(
              "Responses use a 1–5 scale. Matched change averages the difference for employees who answered both surveys. Small groups’ scores remain private.",
              "تُقيّم الإجابات على مقياس من ١ إلى ٥. يعرض التغيّر المقارن متوسط الفرق لدى الموظفين الذين أجابوا عن الاستبيانين. تظل درجات المجموعات الصغيرة سرّية."
            )}
          </p>
        </div>
      </section>

      <section className={`${styles.section} ${styles.screenOnly}`} aria-labelledby="report-archive">
        <div className={styles.sectionTitle}>
          <h2 id="report-archive">{t("Report archive", "أرشيف التقارير")}</h2>
          {report.readyToArchive && <form action={archiveReportAction}><button className={styles.secondary}>{t("Archive current report", "أرشفة التقرير الحالي")}</button></form>}
        </div>
        <div className={styles.managementCard}>
          {!report.readyToArchive && <p className={styles.muted}>{t("Final report due " + date(report.reportDueDate) + ". Archive a version after the follow-up survey closes.",
            "موعد التقرير النهائي " + date(report.reportDueDate) + ". يمكنك أرشفة نسخة بعد إغلاق استبيان المتابعة.")}</p>}
          {archives.length === 0 ? <p className={styles.muted}>{t("No report versions are archived.", "لا توجد نسخ مؤرشفة من التقرير.")}</p> : (
            <ul className={styles.archiveList}>
              {archives.map(archive => (
                <li key={archive.id}>
                  <span>{t("Version ", "النسخة ")}{number(archive.id)} · {t("Campaign started ", "بدأت الحملة في ")}<time dateTime={archive.startDate}>{date(archive.startDate)}</time>
                    {" · "}{t("Archived ", "الأرشفة في ")}{getEventDate(archive.capturedAt, report.timeZone, locale).date}</span>
                  <a href={`/admin/report?archive=${archive.id}`} className={styles.quietButton} aria-label={t("Download report version ", "تنزيل نسخة التقرير ") + number(archive.id)}>{t("Download CSV", "تنزيل CSV")}</a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </section>
  );
}

async function CampaignSchedule({ locale }: { locale: Locale }) {
  const t = (en: string, ar: string) => tr(locale, en, ar);
  const date = (value: string) => formatCampaignDate(value, locale);
  const campaign = await getCampaignOverview();
  return (
    <section className={`${styles.section} ${styles.screenOnly}`} aria-labelledby="campaign-schedule">
      <div className={styles.sectionTitle}><h2 id="campaign-schedule">{t("Campaign schedule", "جدول الحملة")}</h2></div>
      <div className={styles.managementCard}>
        <p className={styles.muted}>
          {t(
            "Runs " + date(campaign.startDate) + " – " + date(campaign.endDate) + " in",
            "تستمر من " + date(campaign.startDate) + " إلى " + date(campaign.endDate) + " بتوقيت"
          )} <bdi>{campaignTimeZoneLabel(campaign.timeZone, locale)}</bdi>{t(" time.", ".")}
          {" "}{campaign.dateSetByEnvironment
            ? t("Deployment settings set the start date.", "يُحدّد تاريخ البدء من إعدادات النشر.")
            : t("A new start date changes when the four-week schedule runs.", "يؤدّي تعديل تاريخ البدء إلى تغيير مواعيد الأسابيع الأربعة.")}
        </p>
        {!campaign.dateSetByEnvironment && (
          <form action={editCampaignDateAction} className={styles.dateForm}>
            <label>{t("Campaign start", "بدء الحملة")} <input name="startDate" lang={locale} type="date" defaultValue={campaign.startDate} required /></label>
            <button className={styles.secondary}>{t("Save date", "حفظ التاريخ")}</button>
          </form>
        )}
      </div>
    </section>
  );
}

function BookingContacts({ locale }: { locale: Locale }) {
  const t = (en: string, ar: string) => tr(locale, en, ar);
  return (
    <details id="booking-contacts" className={`${styles.managementCard} ${bookingStyles.contacts}`}>
      <summary className={styles.disclosure}>
        {t("Instructor and expert contacts", "جهات التواصل مع المدرّبين والخبراء")}
        <ChevronDown size={17} aria-hidden="true" />
      </summary>
      <p className={styles.muted}>{t("Confirm availability directly before marking a booking as confirmed.", "تواصل مع المدرّب أو الخبير للتأكد من توفّره قبل تأكيد الحجز.")}</p>
      <ul className={bookingStyles.contactList}>
        {bookingContacts.map(item => localizeBookingContact(locale, item)).map(contact => (
          <li className={bookingStyles.contact} key={contact.id}>
            <span className={bookingStyles.category}>{contact.category}</span>
            <h3><bdi>{contact.name}</bdi></h3>
            <p className={styles.muted}>{contact.description}</p>
            {(contact.phone || contact.website) && (
              <div className={bookingStyles.contactLinks}>
                {contact.phone && (
                  <a className={styles.quietButton} href={`tel:${contact.phone.replace(/\D/g, "").replace(/^0/, "+20")}`} aria-label={t("Call ", "اتصل بـ ") + contact.name + t(" at ", " على الرقم ") + contact.phone}>
                    <Phone size={15} aria-hidden="true" /> <bdi dir="ltr">{contact.phone}</bdi>
                  </a>
                )}
                {contact.website && (
                  <a className={styles.quietButton} href={contact.website} target="_blank" rel="noreferrer" aria-label={t(contact.name + " website", "الموقع الإلكتروني لـ " + contact.name)}>
                    <Globe size={15} aria-hidden="true" /> {t("Website", "الموقع الإلكتروني")}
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

async function EventManagement({ timeZone, locale }: { timeZone: string; locale: Locale }) {
  const t = (en: string, ar: string) => tr(locale, en, ar);
  const number = (value: number) => campaignNumber(value, locale);
  const events = await getManagedEvents();
  return (
    <section className={`${styles.section} ${styles.screenOnly}`} aria-labelledby="event-management">
      <div className={styles.sectionTitle}><h2 id="event-management">{t("Manage events", "إدارة الفعاليات")}</h2></div>
      <BookingContacts locale={locale} />
      <div className={styles.managementList}>
        {events.map(event => {
          const date = getEventDate(event.startsAt, timeZone, locale);
          const text = localizeCampaignEvent(locale, event);
          return (
            <article key={event.id} id={event.id} className={styles.managementCard}>
              <header>
                <div>
                  <h3>{text.title}</h3>
                  <p className={styles.eventMeta}>
                    <span><CalendarDays size={15} aria-hidden="true" /><time dateTime={event.startsAt}>{date.date}{t(", ", "، ")}{date.time}</time></span>
                    <span>{text.typeLabel}</span>
                  </p>
                </div>
                <span className={styles.badge}>{t(event.guests.length + (event.guests.length === 1 ? " RSVP" : " RSVPs"), "الحجوزات: " + number(event.guests.length))}</span>
              </header>

              <form action={editEventAction} className={bookingStyles.form}>
                <input type="hidden" name="eventId" value={event.id} />
                <div className={bookingStyles.formFields}>
                  <label>
                    {t("Booking contact", "جهة التواصل للحجز")}
                    <select name="contactId" defaultValue={event.contactId ?? ""}>
                      <option value="">{t("No contact selected", "اختر جهة تواصل")}</option>
                      {bookingContacts.map(contact => <option value={contact.id} key={contact.id}>{contact.name}</option>)}
                    </select>
                  </label>
                  <label>
                    {t("Booking status", "حالة الحجز")}
                    <select name="bookingStatus" defaultValue={event.bookingStatus} aria-describedby={`${event.id}-booking-note`}>
                      <option value="not-contacted">{t("Not contacted", "لم يتم التواصل")}</option>
                      <option value="contacted">{t("Contacted", "تم التواصل")}</option>
                      <option value="confirmed">{t("Confirmed", "مؤكّد")}</option>
                    </select>
                  </label>
                </div>
                <p id={`${event.id}-booking-note`} className={styles.muted}>{t("A confirmed contact appears as the host unless you enter a different display name.", "يظهر اسم جهة التواصل المؤكّدة مضيفًا للفعالية، ويمكنك إدخال اسم آخر للعرض.")}</p>
                <div className={bookingStyles.formFields}>
                  <label>{t("Host display name", "اسم المضيف للعرض")} <input name="hostName" dir="auto" defaultValue={event.hostName ?? ""} maxLength={100} /></label>
                  <label>{t("Meeting link", "رابط الاجتماع")} <input name="joinUrl" dir="ltr" type="url" defaultValue={event.joinUrl ?? ""} maxLength={2000} placeholder="https://" /></label>
                </div>
                <button className={styles.secondary} aria-label={t("Save details for ", "حفظ تفاصيل ") + text.title}>{t("Save details", "حفظ التفاصيل")}</button>
              </form>

              {event.guests.length > 0 && (
                <details className={styles.roster} open={event.started}>
                  <summary className={styles.disclosure}>
                    {event.started ? t("Confirm attendance", "تأكيد الحضور") : t("View RSVP list", "عرض قائمة الحجوزات")}
                    <ChevronDown size={17} aria-hidden="true" />
                  </summary>
                  <ul>
                    {event.guests.map(guest => (
                      <li key={guest.id}>
                        <div>
                          <strong><bdi>{guest.name}</bdi></strong><small><bdi dir="ltr">{guest.email}</bdi></small>
                          {guest.preferredTime && (
                            <small>
                              {t("Preferred time", "الوقت المفضّل")} · <bdi>{preferredTimeLabel(locale, guest.preferredTime)}</bdi>
                              {guest.preferredTimeZone && <> (<bdi>{campaignTimeZoneLabel(guest.preferredTimeZone, locale)}</bdi>)</>}
                            </small>
                          )}
                          {guest.fitnessLevel && <small>{t("Fitness level", "مستوى اللياقة")} · {fitnessLevelLabel(locale, guest.fitnessLevel)}</small>}
                        </div>
                        {event.started && (
                          <form action={attendanceAction}>
                            <input type="hidden" name="eventId" value={event.id} />
                            <input type="hidden" name="userId" value={guest.id} />
                            <input type="hidden" name="intent" value={guest.attended_at ? "undo" : "confirm"} />
                            <button className={guest.attended_at ? styles.quietButton : styles.button} aria-label={(guest.attended_at ? t("Undo attendance for ", "إلغاء حضور ") : t("Confirm attendance for ", "تأكيد حضور ")) + guest.name}>
                              {guest.attended_at ? t("Undo attendance", "إلغاء الحضور") : t("Mark attended", "تسجيل الحضور")}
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
  const [user, { notice }, locale] = await Promise.all([requireUser(), searchParams, getLocale()]);
  const t = (en: string, ar: string) => tr(locale, en, ar);
  const notices = adminNotices(locale);
  const canReport = user.role === "coordinator" || user.role === "analyst";
  const canManage = user.role === "coordinator" || user.role === "planner";
  if (!canReport && !canManage) redirect("/dashboard");
  const message = notice && Object.hasOwn(notices, notice) ? notices[notice as keyof typeof notices] : null;

  return (
    <div className={styles.page}>
      <header className={styles.heading}>
        <h1>{t("Campaign Admin", "إدارة الحملة")}</h1>
        <p className={styles.intro}>{canReport ? t("Track how employees participate in the campaign.", "تابع مشاركة الموظفين في الحملة.") : t("Manage session details and confirm attendance.", "أدر تفاصيل الجلسات وأكّد الحضور.")}</p>
      </header>
      {canReport && canManage && (
        <nav aria-label={t("Campaign admin sections", "أقسام إدارة الحملة")} className={styles.adminNav}>
          <a className={styles.quietButton} href="#engagement-report">{t("Report", "التقرير")}</a>
          <a className={styles.quietButton} href="#campaign-schedule">{t("Schedule", "الجدول")}</a>
          <a className={styles.quietButton} href="#event-management">{t("Events", "الفعاليات")}</a>
        </nav>
      )}
      {message && <div role="status" className={styles.notice}>{message}</div>}
      {canReport && <EngagementReport locale={locale} />}
      {user.role === "coordinator" && <CampaignSchedule locale={locale} />}
      {canManage && <EventManagement timeZone={user.timeZone} locale={locale} />}
    </div>
  );
}
