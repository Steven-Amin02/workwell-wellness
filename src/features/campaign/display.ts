import { localeTag, type Locale } from "@/lib/locale";

export function formatCampaignDate(date: string, locale: Locale = "en") {
  return new Intl.DateTimeFormat(localeTag(locale), {
    month: "short",
    day: "numeric",
    timeZone: "UTC"
  }).format(new Date(`${date}T00:00:00Z`));
}

export function getEventDate(startsAt: string, timeZone: string, locale: Locale = "en") {
  const timestamp = new Date(startsAt);
  const tag = localeTag(locale);
  return {
    day: new Intl.DateTimeFormat(tag, { day: "numeric", timeZone }).format(timestamp),
    month: new Intl.DateTimeFormat(tag, { month: "short", timeZone }).format(timestamp),
    date: new Intl.DateTimeFormat(tag, { weekday: "long", month: "short", day: "numeric", timeZone }).format(timestamp),
    time: new Intl.DateTimeFormat(tag, { hour: "numeric", minute: "2-digit", timeZoneName: "short", timeZone }).format(timestamp)
  };
}

export function campaignTimeZoneLabel(timeZone: string, locale: Locale) {
  if (locale === "ar" && timeZone === "Africa/Cairo") return "القاهرة";
  return timeZone.replaceAll("_", " ");
}

export function campaignNumber(value: number, locale: Locale) {
  return new Intl.NumberFormat(localeTag(locale)).format(value);
}
