"use client";

import { useState, useTransition } from "react";
import { Check } from "lucide-react";
import { localeTag, tr } from "@/lib/locale";
import { useLocale } from "@/lib/locale/context";
import { saveShutdownCheck } from "./actions";
import { shutdownSteps, type ShutdownStepId } from "./model";
import styles from "../activities.module.css";

const messages = {
  "invalid-step": ["Choose a valid checklist step.", "اختر خطوة صالحة من القائمة."],
  save: ["The checklist could not save your change.", "تعذّر حفظ التغيير في القائمة."],
  connection: ["The checklist could not connect. Please try again.", "تعذّر الاتصال. حاول مجدّدًا."],
} as const;

export function ShutdownChecklist({
  initial,
  signedIn,
}: {
  initial: ShutdownStepId[];
  signedIn: boolean;
}) {
  const locale = useLocale();
  const [selected, setSelected] = useState(initial);
  const [error, setError] = useState<keyof typeof messages | null>(null);
  const [pending, startTransition] = useTransition();
  const number = new Intl.NumberFormat(localeTag(locale));

  function toggle(step: ShutdownStepId, checked: boolean) {
    setError(null);
    if (!signedIn) {
      setSelected((previous) => checked ? [...previous, step] : previous.filter((value) => value !== step));
      return;
    }
    startTransition(async () => {
      try {
        const result = await saveShutdownCheck(step, checked);
        if (result.selected) {
          setSelected(result.selected);
        } else {
          setError(result.error ?? "save");
        }
      } catch {
        setError("connection");
      }
    });
  }

  return (
    <section className={styles.checklist} aria-labelledby="shutdown-list">
      <div className={styles.checklistHeader}>
        <h2 id="shutdown-list">{tr(locale, "Your wrap-up checklist", "قائمة ختام العمل")}</h2>
        <span>{tr(locale, `${selected.length} of ${shutdownSteps.length} complete`, `تمّ إنجاز ${number.format(selected.length)} من ${number.format(shutdownSteps.length)}`)}</span>
      </div>
      <progress className={styles.checklistProgress} max={shutdownSteps.length} value={selected.length} aria-label={tr(locale, "Wrap-up progress", "تقدّم ختام العمل")} />
      {shutdownSteps.map((step) => (
        <label key={step.id} className={styles.checklistStep} data-complete={selected.includes(step.id)}>
          <input
            type="checkbox"
            disabled={pending}
            checked={selected.includes(step.id)}
            onChange={(event) => toggle(step.id, event.target.checked)}
          />
          <span className={styles.checkMark} aria-hidden="true"><Check size={15} /></span>
          <span><strong>{tr(locale, step.title, step.titleAr)}</strong><small>{tr(locale, step.text, step.textAr)}</small></span>
        </label>
      ))}
      {error ? <p className={styles.error} role="alert">{tr(locale, messages[error][0], messages[error][1])}</p> : (
        <p className={styles.status} role="status">{selected.length === shutdownSteps.length ? tr(locale, "Your workday wrap-up is complete.", "أتممت خطوات ختام يوم العمل.") : ""}</p>
      )}
    </section>
  );
}
