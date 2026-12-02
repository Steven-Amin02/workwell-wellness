"use client";

import { useFormStatus } from "react-dom";

import styles from "@/features/campaign/campaign.module.css";

export function ReservationSubmit({ editing }: { editing: boolean }) {
  const { pending } = useFormStatus();

  return (
    <button className={styles.button} type="submit" disabled={pending}>
      {pending ? "Saving reservation…" : editing ? "Save changes" : "Confirm reservation"}
    </button>
  );
}
