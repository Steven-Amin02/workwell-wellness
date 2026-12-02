export type Locale = 'en' | 'ar';

export function tr<T>(locale: Locale, english: T, arabic: T): T {
  return locale === 'ar' ? arabic : english;
}

export function localeTag(locale: Locale) {
  return locale === 'ar' ? 'ar-EG' : 'en-US';
}
