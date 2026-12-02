"use client";

import { Printer } from "lucide-react";

import styles from "@/features/campaign/campaign.module.css";
import { tr, type Locale } from "@/lib/locale";

export function PrintReport({ locale }: { locale: Locale }) {
  return (
    <button type="button" className={styles.secondary} onClick={() => window.print()}>
      <Printer size={16} aria-hidden="true" /> {tr(locale, "Print report", "طباعة التقرير")}
    </button>
  );
}
