import type { Metadata } from "next";
import Link from "next/link";
import { Droplet, LockKeyhole } from "lucide-react";
import { ActivityHeading } from "@/features/activities/activity-heading";
import styles from "@/features/activities/activities.module.css";
import { getWaterSnapshot } from "@/features/activities/water/repository";
import { WaterTracker } from "@/features/activities/water/tracker";
import { tr } from "@/lib/locale";
import { getLocale } from "@/lib/locale/server";
import { getUser } from "@/server/auth";

export async function generateMetadata(): Promise<Metadata> {
  return { title: tr(await getLocale(), "Water Tracker", "متتبّع شرب الماء") };
}

export default async function WaterPage() {
  const [user, locale] = await Promise.all([getUser(), getLocale()]);

  return (
    <div className={styles.main}>
      <ActivityHeading
        locale={locale}
        title={tr(locale, "Water Tracker", "متتبّع شرب الماء")}
        description={tr(locale, "Keep a private record of what you drink during the workday.", "احتفظ بسجلّ خاص لما تشربه خلال يوم العمل.")}
        theme="aqua"
        icon={Droplet}
      />
      {user ? (
        <WaterTracker
          key={user.id}
          initial={await getWaterSnapshot(user.id, user.timeZone)}
          timeZone={user.timeZone}
        />
      ) : (
        <section className={styles.guestPanel}>
          <span className={styles.activityIcon} data-theme="aqua"><LockKeyhole size={23} aria-hidden="true" /></span>
          <h2>{tr(locale, "Save your water log", "احفظ سجلّ شرب الماء")}</h2>
          <p>{tr(locale, "Sign in to log drinks, choose your units, and see your personal history.", "سجّل الدخول لتدوين مشروباتك واختيار وحدة القياس والاطّلاع على سجلّك.")}</p>
          <Link className={styles.primaryButton} href="/sign-in?next=%2Factivities%2Fwater">{tr(locale, "Sign in to track", "سجّل الدخول للمتابعة")}</Link>
        </section>
      )}
    </div>
  );
}
