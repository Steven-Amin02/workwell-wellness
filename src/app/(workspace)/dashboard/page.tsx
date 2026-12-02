import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { Activity, BookOpen, CalendarDays, Droplet, Leaf, Sparkles, Sunrise } from 'lucide-react';
import { getWaterSnapshot } from '@/features/activities/water/repository';
import { waterLabel } from '@/features/activities/water/model';
import { getCampaignOverview } from '@/features/campaign/data';
import { WEEKLY_CHECK_IN_GOAL } from '@/features/campaign/schedule';
import { featuredResource } from '@/features/library/catalog';
import { dayLabel } from '@/lib/dates';
import { getUser } from '@/server/auth';
import styles from './dashboard.module.css';

export const metadata: Metadata = { title: 'Dashboard' };

export default async function Dashboard() {
  const user = await getUser();
  const campaign = getCampaignOverview(user?.id);
  const water = user ? getWaterSnapshot(user.id, user.timeZone) : null;
  const current = campaign.currentWeek;
  const event = campaign.upcomingEvents[0];
  const firstName = user?.name.trim().split(/\s+/)[0];
  const timeZone = user?.timeZone ?? campaign.timeZone;
  const date = new Intl.DateTimeFormat('en', {
    weekday: 'short', month: 'short', day: 'numeric',
    hour: 'numeric', minute: '2-digit', timeZone, timeZoneName: 'short',
  });
  const checkInDays = Math.min(current?.checkinCount ?? 0, WEEKLY_CHECK_IN_GOAL);
  const showProgress = user?.role === 'employee' && current;
  const activities = [
    { title: 'Water tracker', href: '/activities/water', note: water ? waterLabel(water.todayML, water.unit) + ' today' : 'Log your drinks', icon: Droplet, tone: 'water' },
    { title: 'Movement break', href: '/activities/movement', note: 'Stretch or step away', icon: Activity, tone: 'movement' },
    { title: 'Mindful pause', href: '/activities/mindfulness', note: 'Take a quiet moment', icon: Leaf, tone: 'mindful' },
    { title: 'Workday check-out', href: '/activities/shutdown', note: 'Wrap up your day', icon: Sunrise, tone: 'shutdown' },
  ] as const;

  return (
    <div className={styles.dashboard}>
      <header className={styles.greeting}>
        <p className={styles.date}><CalendarDays size={15} aria-hidden /> {dayLabel(timeZone)}</p>
        <h1>{firstName ? 'Hi, ' + firstName + '.' : 'Make time for you.'}</h1>
      </header>

      <section className={styles.hero} aria-labelledby="dashboard-challenge">
        <div className={styles.heroPhoto}>
          <Image src="/images/workwell-home.webp" alt="" fill loading="eager"
            sizes="(max-width: 900px) 65vw, (max-width: 1300px) 48vw, 660px" />
        </div>
        <div className={styles.heroContent}>
          <p className={styles.heroLabel}><Sparkles size={15} aria-hidden />
            {current ? `Week ${current.number} of ${campaign.totalWeeks}` : 'Wellness challenge'}
          </p>
          <h2 id="dashboard-challenge">{current ? current.title + '.' : 'Build better workdays.'}</h2>
          <p className={styles.heroSummary}>
            {current?.description ?? 'Four weeks of small habits for remote work.'}
          </p>
          <Link href="/challenge" className={'button button-lime ' + styles.heroAction}>View challenge</Link>
        </div>
      </section>

      <section aria-labelledby="activities-title">
        <div className={styles.sectionTop}>
          <h2 id="activities-title">Daily activities</h2>
          <Link href="/activities" className="text-link">View all</Link>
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
              <Sparkles size={18} aria-hidden /><h2 id="weekly-title">Your weekly plan</h2>
            </div>
            <h3>{current.plan?.activity ?? 'Choose one thing to try'}</h3>
            {current.plan?.cue && <p>Your cue · {current.plan.cue}</p>}
            <div className={styles.progress}>
              <span>{checkInDays} of {WEEKLY_CHECK_IN_GOAL} activity days</span>
              <progress value={checkInDays} max={WEEKLY_CHECK_IN_GOAL} aria-label="Weekly challenge progress" />
            </div>
            <Link href="/challenge" className="text-link">{current.plan ? 'Open your plan' : 'Choose an activity'}</Link>
          </section>
        )}

        <section className={styles.panel} aria-labelledby="event-title">
          <div className={styles.panelHeading}><CalendarDays size={18} aria-hidden /><h2 id="event-title">Upcoming events</h2></div>
          <h3>{event?.title ?? 'Explore the campaign events'}</h3>
          {event && <p><time dateTime={event.startsAt}>{date.format(new Date(event.startsAt))}</time> · {event.durationMinutes} min</p>}
          <Link href={event ? '/events#' + event.id : '/events'} className="text-link">{event ? 'View event' : 'Browse events'}</Link>
        </section>
        <section className={styles.panel} aria-labelledby="library-title">
          <div className={styles.panelHeading}><BookOpen size={18} aria-hidden /><h2 id="library-title">From the library</h2></div>
          <h3>{featuredResource.title}</h3>
          <p>{featuredResource.readTime}</p>
          <Link href={'/resources/' + featuredResource.slug} className="text-link">Read the blog</Link>
        </section>
      </div>
    </div>
  );
}
