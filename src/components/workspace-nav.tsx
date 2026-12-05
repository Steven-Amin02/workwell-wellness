"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  CalendarDays,
  ChevronRight,
  CircleHelp,
  ClipboardList,
  House,
  LogIn,
  ArrowUpRight,
  MoreHorizontal,
  Settings,
  Sparkles,
  Sprout,
  Wind,
  Zap,
} from "lucide-react";
import { LanguageSwitch } from "./language-switch";
import { tr } from "@/lib/locale";
import { useLocale } from "@/lib/locale/context";

const mainItems = [
  { href: "/dashboard", label: "Home", ar: "الرئيسية", icon: House },
  { href: "/challenge", label: "Challenge", ar: "التحدّي", icon: Sparkles },
  { href: "/resources", label: "Library", ar: "المكتبة", icon: BookOpen },
  { href: "/activities", label: "Activities", ar: "الأنشطة", icon: Zap },
  { href: "/events", label: "Events", ar: "الفعاليات", icon: CalendarDays },
];

type WorkspaceNavProps = {
  showAdmin: boolean;
  showEditor: boolean;
  account: { name: string; initials: string } | null;
};

function Brand() {
  const locale = useLocale();
  return (
    <Link
      href="/dashboard"
      className="brand"
      aria-label={tr(locale, "Workwell home", "الصفحة الرئيسية لوورك ويل")}
    >
      <span className="brand-mark">
        <Sprout size={21} strokeWidth={1.85} aria-hidden />
      </span>
      <span>
        {tr(locale, "Workwell", "وورك ويل")}
        <span className="brand-period" aria-hidden>
          .
        </span>
      </span>
    </Link>
  );
}

export function WorkspaceBreadcrumb() {
  const locale = useLocale();
  const pathname = usePathname();
  const item = mainItems.find(
    ({ href }) => pathname === href || pathname.startsWith(href + "/"),
  );
  const label = item
    ? tr(locale, item.label === "Home" ? "Overview" : item.label, item.ar)
    : pathname.startsWith("/admin")
      ? tr(locale, "Campaign management", "إدارة الحملة")
      : pathname.startsWith("/settings")
        ? tr(locale, "Settings", "الإعدادات")
        : pathname.startsWith("/feedback")
          ? tr(locale, "Feedback", "الاستبيانات")
          : tr(locale, "Your account", "حسابك");
  return (
    <span className="workspace-breadcrumb">
      <span>{tr(locale, "Your wellbeing", "عافيتك")}</span>
      <ChevronRight size={14} className="directional-icon" aria-hidden />
      <strong>{label}</strong>
    </span>
  );
}

export function WorkspaceNav({
  showAdmin,
  showEditor,
  account,
}: WorkspaceNavProps) {
  const locale = useLocale();
  const pathname = usePathname();
  const menu = useRef<HTMLDetailsElement>(null);
  const supportItems = [
    {
      href: "/feedback",
      label: "Feedback",
      ar: "الاستبيانات",
      icon: CircleHelp,
    },
    ...(account
      ? [
          {
            href: "/settings",
            label: "Settings",
            ar: "الإعدادات",
            icon: Settings,
          },
        ]
      : []),
    ...(showAdmin
      ? [
          {
            href: "/admin",
            label: "Campaign management",
            ar: "إدارة الحملة",
            icon: ClipboardList,
          },
        ]
      : []),
    ...(showEditor
      ? [
          {
            href: "/resources/manage",
            label: "Manage resources",
            ar: "إدارة الموارد",
            icon: ClipboardList,
          },
        ]
      : []),
  ];
  const navigationLabel = tr(locale, "Main navigation", "التنقّل الرئيسي");
  const menuLabel = tr(locale, "More options", "خيارات إضافية");

  useEffect(() => {
    const details = menu.current;
    function dismissOutside(event: PointerEvent) {
      if (
        details?.open &&
        event.target instanceof Node &&
        !details.contains(event.target)
      ) {
        details.open = false;
      }
    }

    document.addEventListener("pointerdown", dismissOutside);
    return () => document.removeEventListener("pointerdown", dismissOutside);
  }, []);

  function closeMenu() {
    if (menu.current) menu.current.open = false;
  }

  function isCurrent(href: string) {
    return (
      pathname === href ||
      (pathname.startsWith(href + "/") &&
        !(
          showEditor &&
          href === "/resources" &&
          pathname === "/resources/manage"
        ))
    );
  }

  return (
    <>
      <header className="phone-header">
        <Brand />
        <div className="phone-header-actions">
          <LanguageSwitch />
          {account ? (
            <Link
              className="phone-account"
              href="/settings"
              aria-label={tr(
                locale,
                "Settings for " + account.name,
                "إعدادات " + account.name,
              )}
            >
              <span className="avatar" aria-hidden>
                <bdi>{account.initials}</bdi>
              </span>
            </Link>
          ) : (
            <Link
              className="phone-account phone-sign-in"
              href="/sign-in"
              aria-label={tr(locale, "Sign in", "تسجيل الدخول")}
            >
              <LogIn className="directional-icon" size={16} aria-hidden />{" "}
              <span>{tr(locale, "Sign in", "دخول")}</span>
            </Link>
          )}
          <details
            ref={menu}
            className="phone-menu"
            onKeyDown={(event) => {
              if (event.key === "Escape" && menu.current?.open) {
                closeMenu();
                menu.current.querySelector("summary")?.focus();
              }
            }}
          >
            <summary className="icon-button" aria-label={menuLabel}>
              <MoreHorizontal size={22} aria-hidden />
            </summary>
            <nav aria-label={menuLabel} className="phone-menu-links">
              {supportItems.map(({ href, label, ar, icon: Icon }) => (
                <Link
                  key={href}
                  href={href}
                  onClick={closeMenu}
                  aria-current={pathname === href ? "page" : undefined}
                >
                  <Icon size={19} aria-hidden />
                  <span>{tr(locale, label, ar)}</span>
                  <ChevronRight
                    className="directional-icon"
                    size={15}
                    aria-hidden
                  />
                </Link>
              ))}
            </nav>
          </details>
        </div>
      </header>

      <aside className="sidebar">
        <div className="sidebar-content">
          <Brand />
          <p className="brand-tagline">
            {tr(locale, "A little better, every day.", "خطوة أفضل، كل يوم.")}
          </p>
          <nav aria-label={navigationLabel} className="workspace-navigation">
            <div>
              <p className="nav-section-label">
                {tr(locale, "YOUR WORKSPACE", "مساحتك")}
              </p>
              {mainItems.map(({ href, label, ar, icon: Icon }) => (
                <Link
                  key={href}
                  href={href}
                  className="nav-link"
                  aria-current={isCurrent(href) ? "page" : undefined}
                >
                  <Icon size={20} strokeWidth={1.9} aria-hidden />
                  <span>
                    {tr(
                      locale,
                      label === "Home" ? "Dashboard" : label,
                      label === "Home" ? "لوحة صحتي" : ar,
                    )}
                  </span>
                </Link>
              ))}
            </div>
            <div className="secondary-nav">
              <p className="nav-section-label">
                {tr(locale, "SUPPORT & ACCOUNT", "الدعم والحساب")}
              </p>
              {supportItems.map(({ href, label, ar, icon: Icon }) => (
                <Link
                  key={href}
                  href={href}
                  className="nav-link"
                  aria-current={isCurrent(href) ? "page" : undefined}
                >
                  <Icon size={19} strokeWidth={1.9} aria-hidden />
                  <span>{tr(locale, label, ar)}</span>
                </Link>
              ))}
            </div>
          </nav>
          <Link className="sidebar-pause" href="/activities/mindfulness">
            <span className="sidebar-pause-icon">
              <Wind size={23} aria-hidden />
            </span>
            <strong>
              {tr(locale, "Room to breathe.", "مساحة لالتقاط أنفاسك.")}
            </strong>
            <span>
              {tr(
                locale,
                "A quiet minute can make a difference.",
                "دقيقة من الهدوء قد تصنع فرقًا.",
              )}
            </span>
            <span className="sidebar-pause-action">
              {tr(locale, "Take a mindful pause", "خذ لحظة هدوء")}
              <ArrowUpRight
                className="directional-icon"
                size={16}
                aria-hidden
              />
            </span>
          </Link>
        </div>
      </aside>

      <nav className="phone-dock" aria-label={navigationLabel}>
        {mainItems.map(({ href, label, ar, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className="dock-link"
            aria-current={isCurrent(href) ? "page" : undefined}
          >
            <span className="dock-icon">
              <Icon size={21} strokeWidth={1.9} aria-hidden />
            </span>
            <span>{tr(locale, label, ar)}</span>
          </Link>
        ))}
      </nav>
    </>
  );
}
