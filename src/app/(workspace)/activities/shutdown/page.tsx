import type { Metadata } from "next";
import Link from "next/link";
import { MoonStar } from "lucide-react";
import { ActivityHeading } from "@/features/activities/activity-heading";
import { ShutdownChecklist } from "@/features/activities/shutdown/checklist";
import { getShutdownChecked } from "@/features/activities/shutdown/repository";
import styles from "@/features/activities/activities.module.css";
import { tr } from "@/lib/locale";
import { getLocale } from "@/lib/locale/server";
import { getUser } from "@/server/auth";

export async function generateMetadata(): Promise<Metadata> {
  return { title: tr(await getLocale(), "End-of-Work Check-In", "ختام يوم العمل") };
}

export default async function ShutdownPage() {
  const [user, locale] = await Promise.all([getUser(), getLocale()]);
  return (
    <div className={styles.main}>
      <ActivityHeading
        locale={locale}
        title={tr(locale, "End-of-Work Check-In", "ختام يوم العمل")}
        description={tr(locale, "Take a moment to bring your workday to a clear close.", "خذ لحظة لترتّب مهامك وتختتم يوم عملك بوضوح.")}
        theme="green"
        icon={MoonStar}
      />
      <ShutdownChecklist key={user?.id ?? "guest"} initial={user ? await getShutdownChecked(user.id, user.timeZone) : []} signedIn={Boolean(user)} />
      {!user && <p className={styles.saveNote}><Link href="/sign-in?next=%2Factivities%2Fshutdown">{tr(locale, "Sign in", "سجّل الدخول")}</Link>{tr(locale, " to save today’s checklist.", " لحفظ قائمة اليوم.")}</p>}
    </div>
  );
}
