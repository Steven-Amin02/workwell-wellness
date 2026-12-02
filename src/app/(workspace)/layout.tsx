import Link from 'next/link';
import { LogIn } from 'lucide-react';
import { LanguageSwitch } from '@/components/language-switch';
import { WorkspaceNav } from '@/components/workspace-nav';
import { tr } from '@/lib/locale';
import { getLocale } from '@/lib/locale/server';
import { getUser } from '@/server/auth';

export default async function WorkspaceLayout({ children }: { children: React.ReactNode }) {
  const [user, locale] = await Promise.all([getUser(), getLocale()]);
  const account = user && {
    name: user.name,
    initials: user.name.trim().split(/\s+/).slice(0, 2).map((part) => Array.from(part)[0]).join('').toUpperCase(),
  };

  return (
    <div className="app-layout">
      <WorkspaceNav
        account={account}
        showAdmin={user?.role === 'coordinator' || user?.role === 'planner' || user?.role === 'analyst'}
        showEditor={user?.role === 'creator'}
      />
      <div className="app-body">
        <header className="topbar">
          <span className="topbar-title">{tr(locale, 'Remote Wellness Campaign', 'حملة العافية عن بُعد')}</span>
          <div className="topbar-actions">
            <LanguageSwitch />
            {account ? (
              <Link href="/settings" className="account-link" aria-label={tr(locale, 'Settings for ' + account.name, 'إعدادات ' + account.name)}>
                <span className="avatar" aria-hidden><bdi>{account.initials}</bdi></span>
                <bdi>{account.name}</bdi>
              </Link>
            ) : (
              <Link href="/sign-in" className="account-link"><LogIn size={17} aria-hidden /> {tr(locale, 'Sign in', 'تسجيل الدخول')}</Link>
            )}
          </div>
        </header>
        <main id="main-content" className="workspace-content" tabIndex={-1}>{children}</main>
      </div>
    </div>
  );
}
