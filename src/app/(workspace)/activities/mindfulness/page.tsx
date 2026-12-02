import type { Metadata } from "next";
import { Wind } from "lucide-react";
import { ActivityHeading } from "@/features/activities/activity-heading";
import { ActivityTimer } from "@/features/activities/timer";
import styles from "@/features/activities/activities.module.css";

export const metadata: Metadata = { title: "Mindful Pause" };

export default function MindfulnessPage() {
  return (
    <div className={styles.main}>
      <ActivityHeading
        title="Mindful Pause"
        description="Pause between tasks and give yourself a moment to notice what is around you."
        theme="lavender"
        icon={Wind}
      />
      <ActivityTimer mode="mindfulness" />
    </div>
  );
}
