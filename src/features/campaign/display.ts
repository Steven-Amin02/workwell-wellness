export function formatCampaignDate(date: string) {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    timeZone: "UTC"
  }).format(new Date(`${date}T00:00:00Z`));
}

export function getEventDate(startsAt: string, timeZone: string) {
  const timestamp = new Date(startsAt);
  return {
    day: new Intl.DateTimeFormat("en", { day: "numeric", timeZone }).format(timestamp),
    month: new Intl.DateTimeFormat("en", { month: "short", timeZone }).format(timestamp),
    date: new Intl.DateTimeFormat("en", { weekday: "long", month: "short", day: "numeric", timeZone }).format(timestamp),
    time: new Intl.DateTimeFormat("en", { hour: "numeric", minute: "2-digit", timeZoneName: "short", timeZone }).format(timestamp)
  };
}
