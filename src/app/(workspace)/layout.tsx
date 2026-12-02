import Link from 'next/link';
import { LogIn } from 'lucide-react';
import { WorkspaceNav } from '@/components/workspace-nav';
import { getUser } from '@/server/auth';

export default async function WorkspaceLayout({ children }: { children: React.ReactNode }) {
  const user = await getUser();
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
          <span className="topbar-title">Remote Wellness Campaign</span>
          {account ? (
            <Link href="/settings" className="account-link" aria-label={'Settings for ' + account.name}>
              <span className="avatar" aria-hidden>{account.initials}</span>
              <span>{account.name}</span>
            </Link>
          ) : (
            <Link href="/sign-in" className="account-link"><LogIn size={17} aria-hidden /> Sign in</Link>
          )}
        </header>
        <main id="main-content" className="workspace-content" tabIndex={-1}>{children}</main>
      </div>
    </div>
  );
}
