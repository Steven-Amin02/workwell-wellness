import type { Metadata } from "next";
import Link from "next/link";
import { MoonStar } from "lucide-react";
import { ActivityHeading } from "@/features/activities/activity-heading";
import { ShutdownChecklist } from "@/features/activities/shutdown/checklist";
import { getShutdownChecked } from "@/features/activities/shutdown/repository";
import styles from "@/features/activities/activities.module.css";
import { getUser } from "@/server/auth";

export const metadata: Metadata = { title: "End-of-Work Check-In" };

export default async function ShutdownPage() {
  const user = await getUser();
  return (
    <div className={styles.main}>
      <ActivityHeading
        title="End-of-Work Check-In"
        description="Take a moment to bring your workday to a clear close."
        theme="green"
        icon={MoonStar}
      />
      <ShutdownChecklist key={user?.id ?? "guest"} initial={user ? getShutdownChecked(user.id, user.timeZone) : []} signedIn={Boolean(user)} />
      {!user && <p className={styles.saveNote}><Link href="/sign-in?next=%2Factivities%2Fshutdown">Sign in</Link> to save today’s checklist.</p>}
    </div>
  );
}
