'use server';

import { cookies } from 'next/headers';
import { localeCookie } from './server';

export async function setLanguage(data: FormData) {
  const locale = data.get('locale');
  if (locale !== 'ar' && locale !== 'en') return;

  (await cookies()).set(localeCookie, locale, {
    path: '/',
    httpOnly: true,
    sameSite: 'lax',
    maxAge: 365 * 24 * 60 * 60,
    secure: process.env.WELLNESS_SECURE_COOKIES === '1' || process.env.VERCEL === '1',
  });
}
