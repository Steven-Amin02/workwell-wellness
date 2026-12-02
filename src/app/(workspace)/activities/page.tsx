import type { Metadata } from "next";
import Link from "next/link";
import { Armchair, ChevronRight, Droplet, MoonStar, Wind } from "lucide-react";
import styles from "@/features/activities/activities.module.css";
import { tr } from "@/lib/locale";
import { getLocale } from "@/lib/locale/server";

export async function generateMetadata(): Promise<Metadata> {
  return { title: tr(await getLocale(), "Interactive Activities", "أنشطة تفاعلية") };
}

const activities = [
  {
    title: "Water Tracker",
    titleAr: "متتبّع شرب الماء",
    text: "Log a drink and see your daily total.",
    textAr: "سجّل ما تشربه وتابع إجمالي اليوم.",
    href: "/activities/water",
    icon: Droplet,
    theme: "aqua",
  },
  {
    title: "Movement Break Timer",
    titleAr: "مؤقّت استراحة الحركة",
    text: "Take a seated or standing break between tasks.",
    textAr: "خذ استراحة للحركة بين المهام، جلوسًا أو وقوفًا.",
    href: "/activities/movement",
    icon: Armchair,
    theme: "gold",
  },
  {
    title: "Mindful Pause",
    titleAr: "وقفة ذهنية",
    text: "Follow a short, quiet pause between tasks.",
    textAr: "خذ لحظة هادئة بين المهام.",
    href: "/activities/mindfulness",
    icon: Wind,
    theme: "lavender",
  },
  {
    title: "End-of-Work Check-In",
    titleAr: "ختام يوم العمل",
    text: "Close out today and leave yourself a starting point.",
    textAr: "اختتم عمل اليوم وحدّد من أين ستبدأ عند عودتك.",
    href: "/activities/shutdown",
    icon: MoonStar,
    theme: "green",
  },
] as const;

export default async function ActivitiesPage() {
  const locale = await getLocale();
  return (
    <div className={styles.main}>
      <header className={styles.hero}>
        <h1>{tr(locale, "Interactive Activities", "أنشطة تفاعلية")}</h1>
        <p>{tr(locale, "Small ways to move, reset, and end your workday well.", "خطوات بسيطة لتتحرّك، وتستعيد تركيزك، وتختتم يوم عملك بهدوء.")}</p>
      </header>

      <div className={styles.cardGrid}>
        {activities.map(({ title, titleAr, text, textAr, href, icon: Icon, theme }) => (
          <Link className={styles.card} href={href} key={href} data-theme={theme}>
            <span className={styles.activityIcon} data-theme={theme}><Icon size={24} aria-hidden="true" /></span>
            <div>
              <h2>{tr(locale, title, titleAr)}</h2>
              <p>{tr(locale, text, textAr)}</p>
            </div>
            <ChevronRight aria-hidden="true" size={19} />
          </Link>
        ))}
      </div>
    </div>
  );
}
