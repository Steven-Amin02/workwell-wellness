'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  BookOpen, CalendarDays, ChevronRight, CircleHelp, ClipboardList, House, LogIn,
  MoreHorizontal, Settings, Sparkles, Sprout, Zap,
} from 'lucide-react';

const mainItems = [
  { href: '/dashboard', label: 'Home', icon: House },
  { href: '/challenge', label: 'Challenge', icon: Sparkles },
  { href: '/resources', label: 'Library', icon: BookOpen },
  { href: '/activities', label: 'Activities', icon: Zap },
  { href: '/events', label: 'Events', icon: CalendarDays },
];

type WorkspaceNavProps = {
  showAdmin: boolean;
  showEditor: boolean;
  account: { name: string; initials: string } | null;
};

function Brand() {
  return (
    <Link href="/dashboard" className="brand" aria-label="Workwell home">
      <span className="brand-mark"><Sprout size={21} strokeWidth={1.85} aria-hidden /></span>
      <span>Workwell<span className="brand-period">.</span></span>
    </Link>
  );
}

export function WorkspaceNav({ showAdmin, showEditor, account }: WorkspaceNavProps) {
  const pathname = usePathname();
  const menu = useRef<HTMLDetailsElement>(null);
  const supportItems = [
    { href: '/feedback', label: 'Feedback', icon: CircleHelp },
    ...(account ? [{ href: '/settings', label: 'Settings', icon: Settings }] : []),
    ...(showAdmin ? [{ href: '/admin', label: 'Campaign management', icon: ClipboardList }] : []),
    ...(showEditor ? [{ href: '/resources/manage', label: 'Manage resources', icon: ClipboardList }] : []),
  ];

  useEffect(() => {
    const details = menu.current;
    function dismissOutside(event: PointerEvent) {
      if (details?.open && event.target instanceof Node && !details.contains(event.target)) {
        details.open = false;
      }
    }

    document.addEventListener('pointerdown', dismissOutside);
    return () => document.removeEventListener('pointerdown', dismissOutside);
  }, []);

  function closeMenu() {
    if (menu.current) menu.current.open = false;
  }

  function isCurrent(href: string) {
    return pathname === href
      || (pathname.startsWith(href + '/') && !(showEditor && href === '/resources' && pathname === '/resources/manage'));
  }

  return (
    <>
      <header className="phone-header">
        <Brand />
        <div className="phone-header-actions">
          {account ? (
            <Link className="phone-account" href="/settings" aria-label={'Settings for ' + account.name}>
              <span className="avatar" aria-hidden>{account.initials}</span>
            </Link>
          ) : (
            <Link className="phone-account phone-sign-in" href="/sign-in">
              <LogIn size={16} aria-hidden /> Sign in
            </Link>
          )}
          <details
            ref={menu}
            className="phone-menu"
            onKeyDown={(event) => {
              if (event.key === 'Escape' && menu.current?.open) {
                closeMenu();
                menu.current.querySelector('summary')?.focus();
              }
            }}
          >
            <summary className="icon-button" aria-label="More options"><MoreHorizontal size={22} aria-hidden /></summary>
            <nav aria-label="More options" className="phone-menu-links">
              {supportItems.map(({ href, label, icon: Icon }) => (
                <Link key={href} href={href} onClick={closeMenu} aria-current={pathname === href ? 'page' : undefined}>
                  <Icon size={19} aria-hidden /><span>{label}</span><ChevronRight size={15} aria-hidden />
                </Link>
              ))}
            </nav>
          </details>
        </div>
      </header>

      <aside className="sidebar">
        <div className="sidebar-content">
          <Brand />
          <nav aria-label="Main navigation" className="workspace-navigation">
            <div>
              {mainItems.map(({ href, label, icon: Icon }) => (
                <Link key={href} href={href} className="nav-link" aria-current={isCurrent(href) ? 'page' : undefined}>
                  <Icon size={20} strokeWidth={1.9} aria-hidden /><span>{label === 'Home' ? 'Dashboard' : label}</span>
                </Link>
              ))}
            </div>
            <div className="secondary-nav">
              {supportItems.map(({ href, label, icon: Icon }) => (
                <Link key={href} href={href} className="nav-link" aria-current={isCurrent(href) ? 'page' : undefined}>
                  <Icon size={19} strokeWidth={1.9} aria-hidden /><span>{label}</span>
                </Link>
              ))}
            </div>
          </nav>
        </div>
      </aside>

      <nav className="phone-dock" aria-label="Main navigation">
        {mainItems.map(({ href, label, icon: Icon }) => (
          <Link key={href} href={href} className="dock-link" aria-current={isCurrent(href) ? 'page' : undefined}>
            <span className="dock-icon"><Icon size={21} strokeWidth={1.9} aria-hidden /></span>
            <span>{label}</span>
          </Link>
        ))}
      </nav>
    </>
  );
}
