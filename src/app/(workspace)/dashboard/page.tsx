import Image from 'next/image';
import Link from 'next/link';
import { Activity, BookOpen, CalendarDays, Droplet, Leaf, Sparkles, Sunrise } from 'lucide-react';
import { getWaterSnapshot } from '@/features/activities/water/repository';
import { waterLabel } from '@/features/activities/water/model';
import { getCampaignOverview } from '@/features/campaign/data';
import { localizeCampaignActivity, localizeCampaignEvent, localizeCampaignWeek } from '@/features/campaign/localization';
import { WEEKLY_CHECK_IN_GOAL } from '@/features/campaign/schedule';
import { featuredResource } from '@/features/library/catalog';
import { localizeResource } from '@/features/library/localization';
import { dayLabel } from '@/lib/dates';
import { localeTag, tr } from '@/lib/locale';
import { getLocale, localizedTitle } from '@/lib/locale/server';
import { getUser } from '@/server/auth';
import styles from './dashboard.module.css';

export const generateMetadata = localizedTitle('Dashboard', 'لوحة العافية');

export default async function Dashboard() {
  const [user, locale] = await Promise.all([getUser(), getLocale()]);
  const [campaign, water] = await Promise.all([
    getCampaignOverview(user?.id),
    user ? getWaterSnapshot(user.id, user.timeZone) : null,
  ]);
  const waterTotal = water ? waterLabel(water.todayML, water.unit, locale) : null;
  const current = campaign.currentWeek ? localizeCampaignWeek(locale, campaign.currentWeek) : null;
  const upcoming = campaign.upcomingEvents[0];
  const event = upcoming ? localizeCampaignEvent(locale, upcoming) : null;
  const featured = localizeResource(locale, featuredResource);
  const firstName = user?.name.trim().split(/\s+/)[0];
  const timeZone = user?.timeZone ?? campaign.timeZone;
  const number = new Intl.NumberFormat(localeTag(locale));
  const date = new Intl.DateTimeFormat(localeTag(locale), {
    weekday: 'short', month: 'short', day: 'numeric',
    hour: 'numeric', minute: '2-digit', timeZone, timeZoneName: 'short',
  });
  const checkInDays = Math.min(current?.checkinCount ?? 0, WEEKLY_CHECK_IN_GOAL);
  const showProgress = user?.role === 'employee' && current;
  const activities = [
    {
      title: tr(locale, 'Water tracker', 'متابعة شرب الماء'), href: '/activities/water',
      note: waterTotal
        ? tr(locale, waterTotal + ' today', waterTotal + ' اليوم')
        : tr(locale, 'Log your drinks', 'سجّل ما شربته'),
      icon: Droplet, tone: 'water',
    },
    { title: tr(locale, 'Movement break', 'استراحة للحركة'), href: '/activities/movement', note: tr(locale, 'Stretch or step away', 'تمدّد أو ابتعد عن مكتبك قليلًا'), icon: Activity, tone: 'movement' },
    { title: tr(locale, 'Mindful pause', 'لحظة هدوء'), href: '/activities/mindfulness', note: tr(locale, 'Take a quiet moment', 'خذ لحظة لنفسك'), icon: Leaf, tone: 'mindful' },
    { title: tr(locale, 'Workday check-out', 'ختام يوم العمل'), href: '/activities/shutdown', note: tr(locale, 'Wrap up your day', 'أنه يومك بهدوء'), icon: Sunrise, tone: 'shutdown' },
  ] as const;

  return (
    <div className={styles.dashboard}>
      <header className={styles.greeting}>
        <p className={styles.date}><CalendarDays size={15} aria-hidden /> {dayLabel(timeZone, locale)}</p>
        <h1>{firstName
          ? <>{tr(locale, 'Hi, ', 'مرحبًا، ')}<bdi>{firstName}</bdi>{locale === 'en' && '.'}</>
          : tr(locale, 'Make time for you.', 'خصّص وقتًا لنفسك')}</h1>
      </header>

      <section className={styles.hero} aria-labelledby="dashboard-challenge">
        <div className={styles.heroPhoto}>
          <Image src="/images/workwell-home.webp" alt="" fill loading="eager"
            sizes="(max-width: 900px) 65vw, (max-width: 1300px) 48vw, 660px" />
        </div>
        <div className={styles.heroContent}>
          <p className={styles.heroLabel}><Sparkles size={15} aria-hidden />
            {current ? tr(locale, `Week ${current.number} of ${campaign.totalWeeks}`, `الأسبوع ${number.format(current.number)} من ${number.format(campaign.totalWeeks)}`)
              : tr(locale, 'Wellness challenge', 'تحدّي العافية')}
          </p>
          <h2 id="dashboard-challenge">{current ? current.title + tr(locale, '.', '') : tr(locale, 'Build better workdays.', 'ليوم عمل أفضل')}</h2>
          <p className={styles.heroSummary}>
            {current?.description ?? tr(locale, 'Four weeks of small habits for remote work.', 'أربعة أسابيع من العادات البسيطة للعمل عن بُعد.')}
          </p>
          <Link href="/challenge" className={'button button-lime ' + styles.heroAction}>{tr(locale, 'View challenge', 'عرض التحدّي')}</Link>
        </div>
      </section>

      <section aria-labelledby="activities-title">
        <div className={styles.sectionTop}>
          <h2 id="activities-title">{tr(locale, 'Daily activities', 'الأنشطة اليومية')}</h2>
          <Link href="/activities" className="text-link">{tr(locale, 'View all', 'عرض الكل')}</Link>
        </div>
        <div className={styles.activityGrid}>
          {activities.map(({ title, href, note, icon: Icon, tone }) => (
            <Link key={href} href={href} className={styles.activityCard} data-tone={tone}>
              <span className={styles.activityIcon}><Icon size={23} strokeWidth={1.8} aria-hidden /></span>
              <span className={styles.activityTitle}>{title}</span>
              <span className={styles.activityNote}>{note}</span>
            </Link>
          ))}
        </div>
      </section>

      <div className={styles.below} data-progress={Boolean(showProgress)}>
        {showProgress && (
          <section className={styles.panel} aria-labelledby="weekly-title">
            <div className={styles.panelHeading}>
              <Sparkles size={18} aria-hidden /><h2 id="weekly-title">{tr(locale, 'Your weekly plan', 'خطتك الأسبوعية')}</h2>
            </div>
            <h3>{current.plan ? localizeCampaignActivity(locale, current.number, current.plan.activity)
              : tr(locale, 'Choose one thing to try', 'اختر نشاطًا لتجربه')}</h3>
            {current.plan?.cue && <p>{tr(locale, 'Your cue', 'إشارتك')} · <bdi>{current.plan.cue}</bdi></p>}
            <div className={styles.progress}>
              <span>{tr(locale, `${checkInDays} of ${WEEKLY_CHECK_IN_GOAL} activity days`,
                `${number.format(checkInDays)} من ${number.format(WEEKLY_CHECK_IN_GOAL)} أيام نشاط`)}</span>
              <progress value={checkInDays} max={WEEKLY_CHECK_IN_GOAL} aria-label={tr(locale, 'Weekly challenge progress', 'تقدّم التحدّي الأسبوعي')} />
            </div>
            <Link href="/challenge" className="text-link">{current.plan
              ? tr(locale, 'Open your plan', 'افتح خطتك') : tr(locale, 'Choose an activity', 'اختر نشاطًا')}</Link>
          </section>
        )}

        <section className={styles.panel} aria-labelledby="event-title">
          <div className={styles.panelHeading}><CalendarDays size={18} aria-hidden /><h2 id="event-title">{tr(locale, 'Upcoming events', 'الفعاليات القادمة')}</h2></div>
          <h3>{event?.title ?? tr(locale, 'Explore the campaign events', 'استكشف فعاليات الحملة')}</h3>
          {event && <p><time dateTime={event.startsAt}><bdi>{date.format(new Date(event.startsAt))}</bdi></time> · {number.format(event.durationMinutes)} {tr(locale, 'min', 'دقيقة')}</p>}
          <Link href={event ? '/events#' + event.id : '/events'} className="text-link">{event
            ? tr(locale, 'View event', 'عرض الفعالية') : tr(locale, 'Browse events', 'تصفّح الفعاليات')}</Link>
        </section>
        <section className={styles.panel} aria-labelledby="library-title">
          <div className={styles.panelHeading}><BookOpen size={18} aria-hidden /><h2 id="library-title">{tr(locale, 'From the library', 'من المكتبة')}</h2></div>
          <h3>{featured.title}</h3>
          <p>{featured.readTime}</p>
          <Link href={'/resources/' + featured.slug} className="text-link">{tr(locale, 'Read the blog', 'اقرأ التدوينة')}</Link>
        </section>
      </div>
    </div>
  );
}
