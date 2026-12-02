"use client";

import { Printer } from "lucide-react";

import styles from "@/features/campaign/campaign.module.css";

export function PrintReport() {
  return (
    <button type="button" className={styles.secondary} onClick={() => window.print()}>
      <Printer size={16} aria-hidden="true" /> Print report
    </button>
  );
}
