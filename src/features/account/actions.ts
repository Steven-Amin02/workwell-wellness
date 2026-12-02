'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { isTimeZone } from '@/lib/dates';
import { db } from '@/server/db';
import {
  acceptInvitation, createInvitation, demoEnabled, endSession, findPasswordUser,
  getDemoId, requireRole, requireUser, roles, startSession,
} from '@/server/auth';
import type { Role } from '@/server/auth';
import { signInDestination } from './navigation';

type State = { message?: string; ok?: boolean; token?: string };
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function field(data: FormData, name: string) {
  const value = data.get(name);
  return typeof value === 'string' ? value : '';
}

export async function login(_previous: State, data: FormData): Promise<State> {
  const email = field(data, 'email').trim().toLowerCase();
  const password = field(data, 'password');
  if (!emailPattern.test(email) || email.length > 254 || !password || password.length > 128) {
    return { message: 'Enter a valid email and password.' };
  }
  const id = await findPasswordUser(email, password);
  if (!id) return { message: 'That email and password did not match an account.' };
  await startSession(id);
  redirect(signInDestination(data.get('next')));
}

export async function demoLogin(data: FormData) {
  if (!demoEnabled) redirect('/sign-in');
  const role = field(data, 'role');
  const id = getDemoId(role);
  if (!id) redirect('/sign-in');
  await startSession(id);
  redirect(role === 'employee' ? signInDestination(data.get('next')) : role === 'creator' ? '/resources/manage' : '/admin');
}

export async function signOut() {
  await endSession();
  redirect('/dashboard');
}

export async function register(_previous: State, data: FormData): Promise<State> {
  const name = field(data, 'name').trim();
  const password = field(data, 'password');
  const token = field(data, 'token').trim();
  if (!name || name.length > 80 || password.length < 12 || password.length > 128 || !/^[a-f0-9]{48}$/.test(token)) {
    return { message: 'Enter your name, a valid invitation code, and a password of 12–128 characters.' };
  }
  const id = acceptInvitation(token, name, password);
  if (!id) return { message: 'This invitation is invalid, was replaced, or has already been used.' };
  await startSession(id);
  redirect('/settings');
}

export async function updateProfile(_previous: State, data: FormData): Promise<State> {
  const user = await requireUser();
  const name = field(data, 'name').trim();
  const timeZone = field(data, 'timeZone').trim();
  if (!name || name.length > 80 || !isTimeZone(timeZone)) return { message: 'Enter a name and a valid timezone.' };
  db.prepare('UPDATE users SET name = ?, time_zone = ? WHERE id = ?').run(name, timeZone, user.id);
  revalidatePath('/', 'layout');
  return { ok: true, message: 'Preferences saved.' };
}

export async function invite(_previous: State, data: FormData): Promise<State> {
  await requireRole('coordinator');
  const email = field(data, 'email').trim().toLowerCase();
  const role = field(data, 'role') as Role;
  if (!emailPattern.test(email) || email.length > 254 || !roles.includes(role)) {
    return { message: 'Enter a valid email and select a campaign role.' };
  }
  const token = createInvitation(email, role);
  if (!token) return { message: 'This email already has a Workwell account.' };
  return { ok: true, message: 'Share this single-use code with the invited person.', token };
}
