import type { Metadata } from "next";
import Link from "next/link";
import { Droplet, LockKeyhole } from "lucide-react";
import { ActivityHeading } from "@/features/activities/activity-heading";
import styles from "@/features/activities/activities.module.css";
import { getWaterSnapshot } from "@/features/activities/water/repository";
import { WaterTracker } from "@/features/activities/water/tracker";
import { getUser } from "@/server/auth";

export const metadata: Metadata = { title: "Water Tracker" };

export default async function WaterPage() {
  const user = await getUser();

  return (
    <div className={styles.main}>
      <ActivityHeading
        title="Water Tracker"
        description="Keep a private record of what you drink during the workday."
        theme="aqua"
        icon={Droplet}
      />
      {user ? (
        <WaterTracker
          key={user.id}
          initial={getWaterSnapshot(user.id, user.timeZone)}
          timeZone={user.timeZone}
        />
      ) : (
        <section className={styles.guestPanel}>
          <span className={styles.activityIcon} data-theme="aqua"><LockKeyhole size={23} aria-hidden="true" /></span>
          <h2>Save your water log</h2>
          <p>Sign in to log drinks, choose your units, and see your personal history.</p>
          <Link className={styles.primaryButton} href="/sign-in?next=%2Factivities%2Fwater">Sign in to track</Link>
        </section>
      )}
    </div>
  );
}
