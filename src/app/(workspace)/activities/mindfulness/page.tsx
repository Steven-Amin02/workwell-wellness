import type { Metadata } from "next";
import { Wind } from "lucide-react";
import { ActivityHeading } from "@/features/activities/activity-heading";
import { ActivityTimer } from "@/features/activities/timer";
import styles from "@/features/activities/activities.module.css";
import { tr } from "@/lib/locale";
import { getLocale } from "@/lib/locale/server";

export async function generateMetadata(): Promise<Metadata> {
  return { title: tr(await getLocale(), "Mindful Pause", "وقفة ذهنية") };
}

export default async function MindfulnessPage() {
  const locale = await getLocale();
  return (
    <div className={styles.main}>
      <ActivityHeading
        locale={locale}
        title={tr(locale, "Mindful Pause", "وقفة ذهنية")}
        description={tr(locale, "Pause between tasks and give yourself a moment to notice what is around you.", "توقّف بين المهام وامنح نفسك لحظة لتنتبه إلى ما حولك.")}
        theme="lavender"
        icon={Wind}
      />
      <ActivityTimer mode="mindfulness" />
    </div>
  );
}
