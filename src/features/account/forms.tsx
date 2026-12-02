'use client';

import { useActionState } from 'react';
import { tr } from '@/lib/locale';
import { useLocale } from '@/lib/locale/context';
import { invite, login, register, updateProfile } from './actions';
import { accountMessage, roleName, type AccountMessage } from './copy';
import type { Role, User } from '@/server/auth';

function Message({ status, ok }: { status?: AccountMessage; ok?: boolean }) {
  const locale = useLocale();
  return status ? <div className={'form-result' + (ok ? '' : ' form-error')} role={ok ? 'status' : 'alert'}>{accountMessage(locale, status)}</div> : null;
}

export function LoginForm({ next }: { next: string }) {
  const locale = useLocale();
  const [result, action, pending] = useActionState(login, {});
  return (
    <form action={action} className="form-stack">
      <input type="hidden" name="next" value={next} />
      <label className="form-field">{tr(locale, 'Email', 'البريد الإلكتروني')}<input name="email" type="email" dir="ltr" maxLength={254} autoComplete="email" required /></label>
      <label className="form-field">{tr(locale, 'Password', 'كلمة المرور')}<input name="password" type="password" dir="ltr" maxLength={128} autoComplete="current-password" required /></label>
      <Message {...result} />
      <button type="submit" className="button button-primary" disabled={pending}>
        {pending ? tr(locale, 'Signing in…', 'جارٍ تسجيل الدخول…') : tr(locale, 'Sign in', 'تسجيل الدخول')}
      </button>
    </form>
  );
}

export function RegisterForm() {
  const locale = useLocale();
  const [result, action, pending] = useActionState(register, {});
  return (
    <form action={action} className="form-stack">
      <label className="form-field">{tr(locale, 'Name', 'الاسم')}<input name="name" dir="auto" autoComplete="name" maxLength={80} required /></label>
      <label className="form-field">{tr(locale, 'Invitation code', 'رمز الدعوة')}<input name="token" dir="ltr" autoCapitalize="none" spellCheck={false} minLength={48} maxLength={48} required /></label>
      <label className="form-field">{tr(locale, 'Create password', 'أنشئ كلمة مرور')}<input name="password" type="password" dir="ltr" autoComplete="new-password" minLength={12} maxLength={128} required /><small>{tr(locale, 'Use at least 12 characters.', 'استخدم ١٢ حرفًا على الأقل.')}</small></label>
      <Message {...result} />
      <button type="submit" className="button button-primary" disabled={pending}>
        {pending ? tr(locale, 'Joining…', 'جارٍ الانضمام…') : tr(locale, 'Accept invitation', 'قبول الدعوة')}
      </button>
    </form>
  );
}

export function ProfileForm({ user }: { user: Pick<User, 'name' | 'timeZone'> }) {
  const locale = useLocale();
  const [result, action, pending] = useActionState(updateProfile, {});
  const zones = [...new Set([user.timeZone, 'UTC', ...Intl.supportedValuesOf('timeZone')])].sort();
  return (
    <form action={action} className="form-stack">
      <label className="form-field">{tr(locale, 'Name', 'الاسم')}<input name="name" dir="auto" autoComplete="name" defaultValue={user.name} maxLength={80} required /></label>
      <label className="form-field">{tr(locale, 'Timezone', 'المنطقة الزمنية')}
        <select name="timeZone" dir="ltr" defaultValue={user.timeZone}>{zones.map(zone => <option key={zone} value={zone}>{zone.replaceAll('_', ' ')}</option>)}</select>
        <small>{tr(locale, 'Used for your event times and activity history.', 'تُستخدم لعرض مواعيد فعالياتك وسجل أنشطتك.')}</small>
      </label>
      <Message {...result} />
      <button type="submit" className="button button-primary" disabled={pending}>
        {pending ? tr(locale, 'Saving…', 'جارٍ الحفظ…') : tr(locale, 'Save preferences', 'حفظ التفضيلات')}
      </button>
    </form>
  );
}

const inviteRoles: Role[] = ['employee', 'creator', 'planner', 'analyst', 'coordinator'];

export function InviteForm() {
  const locale = useLocale();
  const [result, action, pending] = useActionState(invite, {});
  return (
    <form action={action} className="form-stack">
      <label className="form-field">{tr(locale, 'Invitee email', 'البريد الإلكتروني للمدعو')}<input name="email" type="email" dir="ltr" maxLength={254} required /></label>
      <label className="form-field">{tr(locale, 'Campaign role', 'الدور في الحملة')}
        <select name="role" defaultValue="employee">
          {inviteRoles.map(role => <option key={role} value={role}>{roleName(locale, role)}</option>)}
        </select>
      </label>
      <Message {...result} />
      {result.token && <label className="form-field">{tr(locale, 'Invitation code', 'رمز الدعوة')}<input value={result.token} dir="ltr" readOnly onFocus={event => event.target.select()} /></label>}
      <button type="submit" className="button button-primary" disabled={pending}>
        {pending ? tr(locale, 'Generating…', 'جارٍ إنشاء الدعوة…') : tr(locale, 'Generate invitation', 'إنشاء دعوة')}
      </button>
    </form>
  );
}
