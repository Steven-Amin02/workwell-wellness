import { localeTag, type Locale } from './locale';

export function isTimeZone(value: string) {
  if (value.length > 100 || !value) return false;
  try {
    new Intl.DateTimeFormat('en', { timeZone: value }).format();
    return true;
  } catch {
    return false;
  }
}

export function dayLabel(timeZone: string, locale: Locale = 'en') {
  return new Intl.DateTimeFormat(localeTag(locale), {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    timeZone,
  }).format(new Date());
}
