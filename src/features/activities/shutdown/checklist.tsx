"use client";

import { useState, useTransition } from "react";
import { Check } from "lucide-react";
import { saveShutdownCheck } from "./actions";
import { shutdownSteps, type ShutdownStepId } from "./model";
import styles from "../activities.module.css";

export function ShutdownChecklist({
  initial,
  signedIn,
}: {
  initial: ShutdownStepId[];
  signedIn: boolean;
}) {
  const [selected, setSelected] = useState(initial);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  function toggle(step: ShutdownStepId, checked: boolean) {
    setError("");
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
          setError(result.error ?? "The checklist could not save your change.");
        }
      } catch {
        setError("The checklist could not connect. Please try again.");
      }
    });
  }

  return (
    <section className={styles.checklist} aria-labelledby="shutdown-list">
      <div className={styles.checklistHeader}>
        <h2 id="shutdown-list">Your wrap-up checklist</h2>
        <span>{selected.length} of {shutdownSteps.length} complete</span>
      </div>
      <progress className={styles.checklistProgress} max={shutdownSteps.length} value={selected.length} aria-label="Wrap-up progress" />
      {shutdownSteps.map((step) => (
        <label key={step.id} className={styles.checklistStep} data-complete={selected.includes(step.id)}>
          <input
            type="checkbox"
            disabled={pending}
            checked={selected.includes(step.id)}
            onChange={(event) => toggle(step.id, event.target.checked)}
          />
          <span className={styles.checkMark} aria-hidden="true"><Check size={15} /></span>
          <span><strong>{step.title}</strong><small>{step.text}</small></span>
        </label>
      ))}
      {error ? <p className={styles.error} role="alert">{error}</p> : (
        <p className={styles.status} role="status">{selected.length === shutdownSteps.length ? "Your workday wrap-up is complete." : ""}</p>
      )}
    </section>
  );
}
