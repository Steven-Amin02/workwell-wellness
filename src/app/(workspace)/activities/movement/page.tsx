import type { Metadata } from "next";
import { Armchair } from "lucide-react";
import { ActivityHeading } from "@/features/activities/activity-heading";
import { ActivityTimer } from "@/features/activities/timer";
import styles from "@/features/activities/activities.module.css";

export const metadata: Metadata = { title: "Movement Break Timer" };

export default function MovementPage() {
  return (
    <div className={styles.main}>
      <ActivityHeading
        title="Movement Break Timer"
        description="Choose a few minutes and a way to move that feels comfortable for you."
        theme="gold"
        icon={Armchair}
      />
      <ActivityTimer mode="movement" />
    </div>
  );
}
