import type { Metadata } from "next";
import Link from "next/link";
import { Armchair, ChevronRight, Droplet, MoonStar, Wind } from "lucide-react";
import styles from "@/features/activities/activities.module.css";

export const metadata: Metadata = { title: "Interactive Activities" };

const activities = [
  {
    title: "Water Tracker",
    text: "Log a drink and see your daily total.",
    href: "/activities/water",
    icon: Droplet,
    theme: "aqua",
  },
  {
    title: "Movement Break Timer",
    text: "Take a seated or standing break between tasks.",
    href: "/activities/movement",
    icon: Armchair,
    theme: "gold",
  },
  {
    title: "Mindful Pause",
    text: "Follow a short, quiet pause between tasks.",
    href: "/activities/mindfulness",
    icon: Wind,
    theme: "lavender",
  },
  {
    title: "End-of-Work Check-In",
    text: "Close out today and leave yourself a starting point.",
    href: "/activities/shutdown",
    icon: MoonStar,
    theme: "green",
  },
] as const;

export default function ActivitiesPage() {
  return (
    <div className={styles.main}>
      <header className={styles.hero}>
        <h1>Interactive Activities</h1>
        <p>Small ways to move, reset, and end your workday well.</p>
      </header>

      <div className={styles.cardGrid}>
        {activities.map(({ title, text, href, icon: Icon, theme }) => (
          <Link className={styles.card} href={href} key={href} data-theme={theme}>
            <span className={styles.activityIcon} data-theme={theme}><Icon size={24} aria-hidden="true" /></span>
            <div>
              <h2>{title}</h2>
              <p>{text}</p>
            </div>
            <ChevronRight aria-hidden="true" size={19} />
          </Link>
        ))}
      </div>
    </div>
  );
}
