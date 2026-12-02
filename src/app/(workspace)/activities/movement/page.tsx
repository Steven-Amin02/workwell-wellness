import type { Metadata } from "next";
import { Armchair } from "lucide-react";
import { ActivityHeading } from "@/features/activities/activity-heading";
import { ActivityTimer } from "@/features/activities/timer";
import styles from "@/features/activities/activities.module.css";
import { tr } from "@/lib/locale";
import { getLocale } from "@/lib/locale/server";

export async function generateMetadata(): Promise<Metadata> {
  return { title: tr(await getLocale(), "Movement Break Timer", "مؤقّت استراحة الحركة") };
}

export default async function MovementPage() {
  const locale = await getLocale();
  return (
    <div className={styles.main}>
      <ActivityHeading
        locale={locale}
        title={tr(locale, "Movement Break Timer", "مؤقّت استراحة الحركة")}
        description={tr(locale, "Choose a few minutes and a way to move that feels comfortable for you.", "خصّص بضع دقائق واختر حركة تناسبك وتريحك.")}
        theme="gold"
        icon={Armchair}
      />
      <ActivityTimer mode="movement" />
    </div>
  );
}
