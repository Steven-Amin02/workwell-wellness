import Link from "next/link";
import { ChevronLeft, type LucideIcon } from "lucide-react";
import { tr, type Locale } from "@/lib/locale";
import styles from "./activities.module.css";

export function ActivityHeading({
  title,
  description,
  locale,
  icon: Icon,
  theme,
}: {
  title: string;
  description: string;
  locale: Locale;
  icon: LucideIcon;
  theme: "aqua" | "gold" | "lavender" | "green";
}) {
  return (
    <header className={styles.activityHeading}>
      <Link className={styles.backLink} href="/activities"><ChevronLeft size={16} aria-hidden="true" /> {tr(locale, "All activities", "جميع الأنشطة")}</Link>
      <div className={styles.headingLine}>
        <span className={styles.activityIcon} data-theme={theme}><Icon size={26} aria-hidden="true" /></span>
        <h1>{title}</h1>
      </div>
      <p>{description}</p>
    </header>
  );
}
