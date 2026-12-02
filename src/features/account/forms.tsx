'use client';

import { useActionState } from 'react';
import { invite, login, register, updateProfile } from './actions';
import type { User } from '@/server/auth';

function Message({ message, ok }: { message?: string; ok?: boolean }) {
  return message ? <div className={'form-result' + (ok ? '' : ' form-error')} role={ok ? 'status' : 'alert'}>{message}</div> : null;
}

export function LoginForm({ next }: { next: string }) {
  const [result, action, pending] = useActionState(login, {});
  return (
    <form action={action} className="form-stack">
      <input type="hidden" name="next" value={next} />
      <label className="form-field">Email<input name="email" type="email" maxLength={254} autoComplete="email" required /></label>
      <label className="form-field">Password<input name="password" type="password" maxLength={128} autoComplete="current-password" required /></label>
      <Message {...result} />
      <button type="submit" className="button button-primary" disabled={pending}>{pending ? 'Signing in…' : 'Sign in'}</button>
    </form>
  );
}

export function RegisterForm() {
  const [result, action, pending] = useActionState(register, {});
  return (
    <form action={action} className="form-stack">
      <label className="form-field">Name<input name="name" autoComplete="name" maxLength={80} required /></label>
      <label className="form-field">Invitation code<input name="token" autoCapitalize="none" spellCheck={false} minLength={48} maxLength={48} required /></label>
      <label className="form-field">Create password<input name="password" type="password" autoComplete="new-password" minLength={12} maxLength={128} required /><small>Use at least 12 characters.</small></label>
      <Message {...result} />
      <button type="submit" className="button button-primary" disabled={pending}>{pending ? 'Joining…' : 'Accept invitation'}</button>
    </form>
  );
}

export function ProfileForm({ user }: { user: Pick<User, 'name' | 'timeZone'> }) {
  const [result, action, pending] = useActionState(updateProfile, {});
  const zones = [...new Set([user.timeZone, 'UTC', ...Intl.supportedValuesOf('timeZone')])].sort();
  return (
    <form action={action} className="form-stack">
      <label className="form-field">Name<input name="name" autoComplete="name" defaultValue={user.name} maxLength={80} required /></label>
      <label className="form-field">Timezone
        <select name="timeZone" defaultValue={user.timeZone}>{zones.map(zone => <option key={zone} value={zone}>{zone.replaceAll('_', ' ')}</option>)}</select>
        <small>Used for your event times and activity history.</small>
      </label>
      <Message {...result} />
      <button type="submit" className="button button-primary" disabled={pending}>{pending ? 'Saving…' : 'Save preferences'}</button>
    </form>
  );
}

export function InviteForm() {
  const [result, action, pending] = useActionState(invite, {});
  return (
    <form action={action} className="form-stack">
      <label className="form-field">Invitee email<input name="email" type="email" maxLength={254} required /></label>
      <label className="form-field">Campaign role
        <select name="role" defaultValue="employee">
          <option value="employee">Employee</option>
          <option value="creator">Content creator</option>
          <option value="planner">Event planner</option>
          <option value="analyst">Engagement analyst</option>
          <option value="coordinator">Wellness coordinator</option>
        </select>
      </label>
      <Message {...result} />
      {result.token && <label className="form-field">Invitation code<input value={result.token} readOnly onFocus={event => event.target.select()} /></label>}
      <button type="submit" className="button button-primary" disabled={pending}>{pending ? 'Generating…' : 'Generate invitation'}</button>
    </form>
  );
}
