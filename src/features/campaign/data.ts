import "server-only";

import { demoEnabled } from "@/server/auth";
import { db, transaction } from "@/server/db";
import { isTimeZone } from "@/lib/dates";

import { getBookingContact } from "./contacts";
import { fitnessLevels, isBookingStatus, registrationTimes, type BookingStatus, type EventRegistration } from "./registration";
import { campaignEvents, campaignWeeks, MAX_WEEKLY_CUE_LENGTH, OVERALL_COMPLETION_GOAL, WEEKLY_CHECK_IN_GOAL } from "./schedule";

const DAY_IN_MS = 86_400_000;
const TOTAL_DAYS = campaignWeeks.length * 7;
const DEFAULT_CAMPAIGN_TIME_ZONE = "Africa/Cairo";
const JOIN_WINDOW_MS = 15 * 60_000;

type CampaignState = "upcoming" | "active" | "ended";
type WeekStatus = "upcoming" | "active" | "past";
type CampaignConfig = { key: string; startDate: string; timeZone: string };

export type CampaignWeek = (typeof campaignWeeks)[number] & {
  startDate: string;
  endDate: string;
  checkinCount: number;
  checkedInToday: boolean;
  completed: boolean;
  status: WeekStatus;
  plan: { activity: string; cue: string | null } | null;
};

export type WellnessEvent = (typeof campaignEvents)[number] & {
  startsAt: string;
  joinUrl: string | null;
  meetingLinkConfigured: boolean;
  hostName: string | null;
  rsvp: boolean;
  attended: boolean;
};

type OrganizerBooking = { contactId: string; bookingStatus: string };
type EventSetting = {
  event_id: string;
  join_url: string | null;
  host_name: string | null;
  contact_id: string | null;
  booking_status: BookingStatus | null;
};

type EventGuest = EventRegistration & {
  event_id: string;
  id: string;
  name: string;
  email: string;
  attended_at: string | null;
};

function zonedParts(date: Date, timeZone: string) {
  return Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hourCycle: "h23"
    })
      .formatToParts(date)
      .map(({ type, value }) => [type, value])
  );
}

function localDate(date: Date, timeZone: string) {
  const { year, month, day } = zonedParts(date, timeZone);
  return `${year}-${month}-${day}`;
}

function addDays(date: string, days: number) {
  return new Date(Date.parse(`${date}T00:00:00Z`) + days * DAY_IN_MS).toISOString().slice(0, 10);
}

async function getDefaultStartDate(now: Date, timeZone: string) {
  const settingKey = `demo-start:${timeZone}`;
  const readStart = db.prepare("SELECT value FROM campaign_settings WHERE key = ?");
  const existing = await readStart.get(settingKey) as { value: string } | undefined;
  if (existing) return existing.value;

  const today = localDate(now, timeZone);
  const weekday = new Date(`${today}T00:00:00Z`).getUTCDay();
  const monday = addDays(today, -((weekday + 6) % 7));
  await db.prepare("INSERT OR IGNORE INTO campaign_settings (key, value) VALUES (?, ?)").run(settingKey, monday);
  const stored = await readStart.get(settingKey) as { value: string };
  return stored.value;
}

function isCampaignDate(value: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value)
    && Number.isFinite(Date.parse(`${value}T00:00:00Z`))
    && addDays(value, 0) === value;
}

function configuredStartKey(timeZone: string) {
  return `configured-start:${timeZone}`;
}

async function getConfig(now: Date): Promise<CampaignConfig> {
  const timeZone = process.env.WELLNESS_CAMPAIGN_TIME_ZONE?.trim() || DEFAULT_CAMPAIGN_TIME_ZONE;
  const stored = await db.prepare("SELECT value FROM campaign_settings WHERE key = ?").get(configuredStartKey(timeZone)) as { value: string } | undefined;
  const startDate = process.env.WELLNESS_CAMPAIGN_START?.trim() || stored?.value || await getDefaultStartDate(now, timeZone);
  if (!isCampaignDate(startDate)) {
    throw new Error("WELLNESS_CAMPAIGN_START must be a valid date in YYYY-MM-DD format.");
  }
  return { key: `${startDate}:${timeZone}`, startDate, timeZone };
}

export function getCampaignScope(now = new Date()) {
  return getConfig(now);
}

export async function saveCampaignStartDate(
  startDate: string,
  now = new Date(),
  hasSurveyResponses: () => boolean | Promise<boolean> = () => false
) {
  if (!isCampaignDate(startDate)) return "invalid-date";
  if (process.env.WELLNESS_CAMPAIGN_START?.trim()) return "environment-date";

  return transaction(async () => {
    const config = await getConfig(now);
    if (config.startDate === startDate) return "campaign-date";

    const activity = await db.prepare(`
      SELECT 1 FROM campaign_checkins WHERE campaign_key = ?
      UNION ALL SELECT 1 FROM campaign_event_rsvps WHERE campaign_key = ?
      UNION ALL SELECT 1 FROM campaign_weekly_plans WHERE campaign_key = ?
      LIMIT 1
    `).get(config.key, config.key, config.key);
    if (getDayIndex(now, config) < TOTAL_DAYS + 6 && (activity || await hasSurveyResponses())) return "campaign-locked";

    await db.prepare(`
      INSERT INTO campaign_settings (key, value) VALUES (?, ?)
      ON CONFLICT (key) DO UPDATE SET value = excluded.value
    `).run(configuredStartKey(config.timeZone), startDate);
    return "campaign-date";
  });
}

function getDayIndex(now: Date, config: CampaignConfig) {
  const today = localDate(now, config.timeZone);
  return (Date.parse(`${today}T00:00:00Z`) - Date.parse(`${config.startDate}T00:00:00Z`)) / DAY_IN_MS;
}

function eventTimestamp(date: string, time: string, timeZone: string) {
  const requested = Date.parse(`${date}T${time}:00Z`);
  let timestamp = requested;
  // Recheck the offset at the resulting instant to account for daylight saving changes.
  for (let attempt = 0; attempt < 2; attempt += 1) {
    const { year, month, day, hour, minute, second } = zonedParts(new Date(timestamp), timeZone);
    const displayed = Date.parse(`${year}-${month}-${day}T${hour}:${minute}:${second}Z`);
    timestamp += requested - displayed;
  }
  return new Date(timestamp).toISOString();
}

function getEventStart(event: (typeof campaignEvents)[number], config: CampaignConfig) {
  return eventTimestamp(addDays(config.startDate, (event.week - 1) * 7 + event.dayOffset), event.localTime, config.timeZone);
}

async function getEventSettings(campaignKey: string) {
  return await db.prepare(`
    SELECT s.event_id, s.join_url, s.host_name, b.contact_id, b.booking_status
    FROM campaign_event_settings s
    LEFT JOIN campaign_instructor_bookings b ON b.campaign_key = s.campaign_key AND b.event_id = s.event_id
    WHERE s.campaign_key = ?
  `).all(campaignKey) as EventSetting[];
}

async function getEvents(config: CampaignConfig, now: Date, userId?: string, settings?: EventSetting[]): Promise<WellnessEvent[]> {
  const eventSettings = settings ?? await getEventSettings(config.key);
  const reservations = userId ? await db.prepare(`
    SELECT event_id, attended_at FROM campaign_event_rsvps WHERE campaign_key = ? AND user_id = ?
  `).all(config.key, userId) as { event_id: string; attended_at: string | null }[] : [];

  return campaignEvents.map(event => {
    const setting = eventSettings.find(row => row.event_id === event.id);
    const reservation = reservations.find(row => row.event_id === event.id);
    const startsAt = getEventStart(event, config);
    const start = Date.parse(startsAt);
    const linkAvailable = now.getTime() >= start - JOIN_WINDOW_MS && now.getTime() < start + event.durationMinutes * 60_000;
    const confirmedHost = setting?.booking_status === "confirmed" && setting.contact_id
      ? getBookingContact(setting.contact_id)?.name : null;
    return {
      ...event,
      startsAt,
      joinUrl: reservation && linkAvailable ? setting?.join_url ?? null : null,
      meetingLinkConfigured: Boolean(setting?.join_url),
      hostName: setting?.host_name ?? confirmedHost ?? null,
      rsvp: Boolean(reservation),
      attended: Boolean(reservation?.attended_at)
    };
  });
}

export async function getCampaignOverview(userId?: string, now = new Date()) {
  const config = await getConfig(now);
  const dayIndex = getDayIndex(now, config);
  const state: CampaignState = dayIndex < 0 ? "upcoming" : dayIndex < TOTAL_DAYS ? "active" : "ended";
  const currentWeekNumber = state === "active" ? Math.floor(dayIndex / 7) + 1 : null;
  const today = localDate(now, config.timeZone);
  const checkins = userId ? await db.prepare(`
    SELECT week_number, local_date FROM campaign_checkins WHERE campaign_key = ? AND user_id = ?
  `).all(config.key, userId) as { week_number: number; local_date: string }[] : [];
  const plans = userId ? await db.prepare(`
    SELECT week_number, activity, cue FROM campaign_weekly_plans WHERE campaign_key = ? AND user_id = ?
  `).all(config.key, userId) as { week_number: number; activity: string; cue: string | null }[] : [];
  const weeks = campaignWeeks.map((week): CampaignWeek => {
    const weekStart = (week.number - 1) * 7;
    const days = checkins.filter(row => row.week_number === week.number);
    const plan = plans.find(row => row.week_number === week.number);
    return {
      ...week,
      startDate: addDays(config.startDate, weekStart),
      endDate: addDays(config.startDate, weekStart + 6),
      checkinCount: days.length,
      checkedInToday: days.some(row => row.local_date === today),
      completed: days.length >= WEEKLY_CHECK_IN_GOAL,
      plan: plan ? { activity: plan.activity, cue: plan.cue } : null,
      status: dayIndex < weekStart ? "upcoming" : week.number === currentWeekNumber ? "active" : "past"
    };
  });
  const events = await getEvents(config, now, userId);

  return {
    state,
    weeks,
    currentWeek: weeks.find(week => week.number === currentWeekNumber) ?? null,
    currentWeekNumber,
    daysToLaunch: Math.max(0, -dayIndex),
    events,
    upcomingEvents: events.filter(event => Date.parse(event.startsAt) > now.getTime()),
    completedWeeks: weeks.filter(week => week.completed).length,
    totalWeeks: weeks.length,
    startDate: config.startDate,
    endDate: addDays(config.startDate, TOTAL_DAYS - 1),
    timeZone: config.timeZone,
    dateSetByEnvironment: Boolean(process.env.WELLNESS_CAMPAIGN_START?.trim())
  };
}

export function saveWeeklyPlan(userId: string, weekNumber: number, activity: string, cue: string, now = new Date()) {
  return transaction(async () => {
    const config = await getConfig(now);
    const dayIndex = getDayIndex(now, config);
    if (dayIndex < 0 || dayIndex >= TOTAL_DAYS || weekNumber !== Math.floor(dayIndex / 7) + 1) return "plan-closed";

    const week = campaignWeeks[weekNumber - 1];
    if (!week.activities.some(option => option === activity) || cue.length > MAX_WEEKLY_CUE_LENGTH) return "plan-invalid";

    await db.prepare(`
      INSERT INTO campaign_weekly_plans (campaign_key, user_id, week_number, activity, cue)
      VALUES (?, ?, ?, ?, ?)
      ON CONFLICT (campaign_key, user_id, week_number) DO UPDATE SET activity = excluded.activity, cue = excluded.cue
    `).run(config.key, userId, weekNumber, activity, cue || null);
    return "plan-saved";
  });
}

export function recordCheckIn(userId: string, now = new Date()) {
  return transaction(async () => {
    const config = await getConfig(now);
    const dayIndex = getDayIndex(now, config);
    if (dayIndex < 0 || dayIndex >= TOTAL_DAYS) return "closed";

    await db.prepare(`
      INSERT INTO campaign_checkins (campaign_key, user_id, week_number, local_date, created_at)
      VALUES (?, ?, ?, ?, ?)
      ON CONFLICT (campaign_key, user_id, local_date) DO NOTHING
    `).run(config.key, userId, Math.floor(dayIndex / 7) + 1, localDate(now, config.timeZone), now.toISOString());
    return "saved";
  });
}

function updateReservation(userId: string, eventId: string, reserve: boolean, now: Date, details?: EventRegistration) {
  return transaction(async () => {
    const config = await getConfig(now);
    const event = campaignEvents.find(item => item.id === eventId);
    if (!event || Date.parse(getEventStart(event, config)) <= now.getTime()) return "closed";

    if (!reserve) {
      await db.prepare(`
        DELETE FROM campaign_registration_details WHERE campaign_key = ? AND event_id = ? AND user_id = ?
      `).run(config.key, eventId, userId);
      await db.prepare(`
        DELETE FROM campaign_event_rsvps WHERE campaign_key = ? AND event_id = ? AND user_id = ?
      `).run(config.key, eventId, userId);
      return "saved";
    }

    const inserted = await db.prepare(`
      INSERT INTO campaign_event_rsvps (campaign_key, event_id, user_id, rsvp_at)
      VALUES (?, ?, ?, ?)
      ON CONFLICT (campaign_key, event_id, user_id) DO NOTHING
    `).run(config.key, eventId, userId, now.toISOString());

    if (!details) return "saved";

    await db.prepare(`
      INSERT INTO campaign_registration_details (campaign_key, event_id, user_id, preferred_time, preferred_time_zone, fitness_level)
      VALUES (?, ?, ?, ?, ?, ?)
      ON CONFLICT (campaign_key, event_id, user_id) DO UPDATE SET
        preferred_time = excluded.preferred_time,
        preferred_time_zone = excluded.preferred_time_zone,
        fitness_level = excluded.fitness_level
    `).run(config.key, eventId, userId, details.preferredTime, details.preferredTimeZone, details.fitnessLevel);
    return inserted.changes ? "saved" : "updated";
  });
}

export function setReservation(userId: string, eventId: string, reserve: boolean, now = new Date()) {
  return updateReservation(userId, eventId, reserve, now);
}

export async function saveEventRegistration(userId: string, eventId: string, details: EventRegistration, now = new Date()) {
  if ((details.preferredTime && !registrationTimes.some(time => time === details.preferredTime))
    || (details.fitnessLevel && !fitnessLevels.some(level => level === details.fitnessLevel))
    || (details.preferredTime && !isTimeZone(details.preferredTimeZone ?? ""))) return "invalid";

  return updateReservation(userId, eventId, true, now, {
    ...details,
    preferredTimeZone: details.preferredTime ? details.preferredTimeZone : null,
  });
}

export async function getEventRegistration(userId: string, eventId: string, now = new Date()): Promise<EventRegistration | null> {
  const config = await getConfig(now);
  const details = await db.prepare(`
    SELECT preferred_time AS preferredTime, preferred_time_zone AS preferredTimeZone, fitness_level AS fitnessLevel
    FROM campaign_registration_details WHERE campaign_key = ? AND event_id = ? AND user_id = ?
  `).get(config.key, eventId, userId) as EventRegistration | undefined;
  return details ? { ...details } : null;
}

export async function setEventAttendance(eventId: string, userId: string, attended: boolean, now = new Date()) {
  const config = await getConfig(now);
  const event = campaignEvents.find(item => item.id === eventId);
  if (!event || Date.parse(getEventStart(event, config)) > now.getTime()) return "closed";

  const result = await db.prepare(`
    UPDATE campaign_event_rsvps
    SET attended_at = CASE WHEN ? IS NULL THEN NULL ELSE COALESCE(attended_at, ?) END
    WHERE campaign_key = ? AND event_id = ? AND user_id = ? AND (? OR user_id NOT LIKE 'demo-%')
  `).run(attended ? now.toISOString() : null, now.toISOString(), config.key, eventId, userId, Number(demoEnabled));
  return result.changes ? "saved" : "missing";
}

export async function saveEventDetails(eventId: string, hostName: string, joinUrl: string, now = new Date(), booking?: OrganizerBooking) {
  if (!campaignEvents.some(event => event.id === eventId) || hostName.length > 100 || joinUrl.length > 2000) return "invalid";
  if (booking && (!isBookingStatus(booking.bookingStatus)
    || (booking.contactId ? !getBookingContact(booking.contactId) : booking.bookingStatus !== "not-contacted"))) return "invalid";
  if (joinUrl) {
    try {
      const url = new URL(joinUrl);
      if (!["https:", "http:"].includes(url.protocol) || url.username || url.password) return "invalid";
    } catch {
      return "invalid";
    }
  }

  return transaction(async () => {
    const config = await getConfig(now);
    await db.prepare(`
      INSERT INTO campaign_event_settings (campaign_key, event_id, host_name, join_url)
      VALUES (?, ?, ?, ?)
      ON CONFLICT (campaign_key, event_id) DO UPDATE SET host_name = excluded.host_name, join_url = excluded.join_url
    `).run(config.key, eventId, hostName || null, joinUrl || null);

    if (booking?.contactId) {
      await db.prepare(`
        INSERT INTO campaign_instructor_bookings (campaign_key, event_id, contact_id, booking_status) VALUES (?, ?, ?, ?)
        ON CONFLICT (campaign_key, event_id) DO UPDATE SET contact_id = excluded.contact_id, booking_status = excluded.booking_status
      `).run(config.key, eventId, booking.contactId, booking.bookingStatus);
    } else if (booking) {
      await db.prepare(`
        DELETE FROM campaign_instructor_bookings WHERE campaign_key = ? AND event_id = ?
      `).run(config.key, eventId);
    }
    return "saved";
  });
}

export async function getManagedEvents(now = new Date()) {
  const config = await getConfig(now);
  const settings = await getEventSettings(config.key);
  const guests = await db.prepare(`
    SELECT r.event_id, u.id, u.name, u.email, r.attended_at,
      COALESCE(d.preferred_time, '') AS preferredTime, d.preferred_time_zone AS preferredTimeZone,
      COALESCE(d.fitness_level, '') AS fitnessLevel
    FROM campaign_event_rsvps r JOIN users u ON u.id = r.user_id
    LEFT JOIN campaign_registration_details d
      ON d.campaign_key = r.campaign_key AND d.event_id = r.event_id AND d.user_id = r.user_id
    WHERE r.campaign_key = ? AND (? OR u.id NOT LIKE 'demo-%') ORDER BY u.name COLLATE NOCASE, u.email
  `).all(config.key, Number(demoEnabled)) as EventGuest[];

  const events = await getEvents(config, now, undefined, settings);
  return events.map(event => {
    const setting = settings.find(row => row.event_id === event.id);
    return {
      ...event,
      joinUrl: setting?.join_url ?? null,
      hostName: setting?.host_name ?? null,
      contactId: setting?.contact_id ?? null,
      bookingStatus: setting?.booking_status ?? "not-contacted",
      started: Date.parse(event.startsAt) <= now.getTime(),
      guests: guests.filter(guest => guest.event_id === event.id),
    };
  });
}

export async function getCampaignReport(now = new Date()) {
  const config = await getConfig(now);
  const { startDate, timeZone } = config;
  const endDate = addDays(startDate, TOTAL_DAYS - 1);
  const reportDueDate = addDays(endDate, 7);
  const includeDemo = Number(demoEnabled);
  const roster = await db.prepare(`
    SELECT COUNT(*) AS count FROM (
      SELECT email FROM invitations WHERE role = 'employee'
      UNION SELECT email FROM users WHERE role = 'employee'
    ) WHERE ? OR email != 'demo-employee@workwell.example'
  `).get(includeDemo) as { count: number };
  const engagement = await db.prepare(`
    SELECT COUNT(*) AS count FROM (
      SELECT user_id FROM campaign_checkins WHERE campaign_key = ?
      UNION SELECT user_id FROM campaign_event_rsvps WHERE campaign_key = ? AND attended_at IS NOT NULL
    ) WHERE ? OR user_id NOT LIKE 'demo-%'
  `).get(config.key, config.key, includeDemo) as { count: number };
  const challenge = await db.prepare(`
    SELECT COUNT(DISTINCT user_id) AS count FROM campaign_checkins WHERE campaign_key = ? AND (? OR user_id NOT LIKE 'demo-%')
  `).get(config.key, includeDemo) as { count: number };
  const overall = await db.prepare(`
    SELECT COUNT(*) AS count FROM (
      SELECT user_id FROM (
        SELECT user_id, week_number FROM campaign_checkins
        WHERE campaign_key = ? AND (? OR user_id NOT LIKE 'demo-%')
        GROUP BY user_id, week_number HAVING COUNT(*) >= ?
      ) GROUP BY user_id HAVING COUNT(*) >= ?
    )
  `).get(config.key, includeDemo, WEEKLY_CHECK_IN_GOAL, OVERALL_COMPLETION_GOAL) as { count: number };
  const weekCounts = await db.prepare(`
    SELECT week_number, COUNT(*) AS participants,
      SUM(CASE WHEN days >= ? THEN 1 ELSE 0 END) AS completed,
      SUM(days) AS checkins
    FROM (
      SELECT week_number, user_id, COUNT(*) AS days FROM campaign_checkins
      WHERE campaign_key = ? AND (? OR user_id NOT LIKE 'demo-%') GROUP BY week_number, user_id
    ) GROUP BY week_number
  `).all(WEEKLY_CHECK_IN_GOAL, config.key, includeDemo) as { week_number: number; participants: number; completed: number; checkins: number }[];
  const eventCounts = await db.prepare(`
    SELECT event_id, COUNT(*) AS reservations, COUNT(attended_at) AS attendees
    FROM campaign_event_rsvps WHERE campaign_key = ? AND (? OR user_id NOT LIKE 'demo-%') GROUP BY event_id
  `).all(config.key, includeDemo) as { event_id: string; reservations: number; attendees: number }[];

  return {
    startDate,
    endDate,
    reportDueDate,
    readyToArchive: localDate(now, timeZone) >= reportDueDate,
    timeZone,
    eligibleEmployees: roster.count,
    engagedEmployees: engagement.count,
    participationRate: roster.count ? engagement.count / roster.count : null,
    challengeParticipants: challenge.count,
    overallCompleters: overall.count,
    overallCompletionRate: roster.count ? overall.count / roster.count : null,
    weeks: campaignWeeks.map(week => {
      const count = weekCounts.find(item => item.week_number === week.number);
      return { number: week.number, title: week.title, participants: count?.participants ?? 0, completed: count?.completed ?? 0, checkins: count?.checkins ?? 0 };
    }),
    events: campaignEvents.map(event => {
      const count = eventCounts.find(item => item.event_id === event.id);
      return { id: event.id, title: event.title, reservations: count?.reservations ?? 0, attendees: count?.attendees ?? 0 };
    })
  };
}
