import 'server-only';
import { cookies } from 'next/headers';
import { cache } from 'react';
import { tr, type Locale } from '.';

export const localeCookie = 'workwell_language';

export const getLocale = cache(async (): Promise<Locale> => (
  (await cookies()).get(localeCookie)?.value === 'ar' ? 'ar' : 'en'
));

export function localizedTitle(english: string, arabic: string) {
  return async () => ({ title: tr(await getLocale(), english, arabic) });
}
