"use client";

import { useFormStatus } from "react-dom";

import styles from "@/features/campaign/campaign.module.css";
import { tr, type Locale } from "@/lib/locale";

export function ReservationSubmit({ editing, locale }: { editing: boolean; locale: Locale }) {
  const { pending } = useFormStatus();
  const label = pending ? tr(locale, "Saving reservation…", "جارٍ حفظ الحجز…")
    : editing ? tr(locale, "Save changes", "حفظ التعديلات") : tr(locale, "Confirm reservation", "تأكيد الحجز");

  return (
    <button className={styles.button} type="submit" disabled={pending}>{label}</button>
  );
}
