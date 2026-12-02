"use client";

import { Pause, Play, RotateCcw } from "lucide-react";
import { useEffect, useState, type CSSProperties } from "react";
import { localeTag, tr } from "@/lib/locale";
import { useLocale } from "@/lib/locale/context";
import styles from "./activities.module.css";

const options = {
  movement: [2, 5, 10],
  mindfulness: [1, 3, 5],
};

const prompts = [
  ["Settle into a comfortable position and notice what is supporting you.", "اتّخذ وضعية مريحة ولاحظ ما يستند إليه جسمك."],
  ["Let your breathing stay natural. Notice a sound or sensation around you.", "تنفّس بشكل طبيعي ولاحظ صوتًا أو إحساسًا من حولك."],
  ["Bring your attention back to the room and choose your next small action.", "أعد انتباهك إلى المكان من حولك واختر خطوة بسيطة تالية."],
] as const;

export function ActivityTimer({ mode }: { mode: keyof typeof options }) {
  const locale = useLocale();
  const durations = options[mode];
  const [minutes, setMinutes] = useState(durations[0]);
  const [remaining, setRemaining] = useState(minutes * 60);
  const [deadline, setDeadline] = useState<number | null>(null);
  const [position, setPosition] = useState<"seated" | "standing">("seated");

  useEffect(() => {
    if (deadline === null) return;
    const interval = window.setInterval(() => {
      const next = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setRemaining(next);
      if (!next) setDeadline(null);
    }, 200);
    return () => window.clearInterval(interval);
  }, [deadline]);

  const digits = new Intl.NumberFormat(localeTag(locale), { minimumIntegerDigits: 2, useGrouping: false });
  const durationLabel = new Intl.NumberFormat(localeTag(locale), { style: "unit", unit: "minute", unitDisplay: "short" });
  const timerText = `${digits.format(Math.floor(remaining / 60))}:${digits.format(remaining % 60)}`;
  const complete = remaining === 0;
  const elapsed = (1 - remaining / (minutes * 60)) * 100;
  const phase = Math.min(2, Math.floor((1 - remaining / (minutes * 60)) * 3));
  const [promptEn, promptAr] = prompts[phase];

  function reset(nextMinutes = minutes) {
    setMinutes(nextMinutes);
    setDeadline(null);
    setRemaining(nextMinutes * 60);
  }

  function toggle() {
    if (deadline !== null) {
      setRemaining(Math.max(0, Math.ceil((deadline - Date.now()) / 1000)));
      setDeadline(null);
      return;
    }
    const seconds = remaining || minutes * 60;
    setRemaining(seconds);
    setDeadline(Date.now() + seconds * 1000);
  }

  return (
    <section className={styles.timerPanel} data-mode={mode} aria-label={mode === "movement" ? tr(locale, "Movement break timer", "مؤقّت استراحة الحركة") : tr(locale, "Mindful pause timer", "مؤقّت الوقفة الذهنية")}>
      <div className={styles.timerControls}>
        <fieldset>
          <legend>{tr(locale, "Choose a duration", "اختر المدة")}</legend>
          <div className={styles.segmented}>
            {durations.map((duration) => (
              <button type="button" aria-pressed={minutes === duration} key={duration} onClick={() => reset(duration)}>
                {durationLabel.format(duration)}
              </button>
            ))}
          </div>
        </fieldset>
        {mode === "movement" && (
          <fieldset>
            <legend>{tr(locale, "Choose how to move", "اختر طريقة الحركة")}</legend>
            <div className={styles.segmented}>
              <button type="button" aria-pressed={position === "seated"} onClick={() => setPosition("seated")}>{tr(locale, "Seated", "جلوسًا")}</button>
              <button type="button" aria-pressed={position === "standing"} onClick={() => setPosition("standing")}>{tr(locale, "Standing", "وقوفًا")}</button>
            </div>
          </fieldset>
        )}
      </div>

      <div className={styles.timerDisplay}>
        <div className={styles.timerDial} style={{ "--elapsed": `${elapsed}%` } as CSSProperties}>
          <strong role="timer" aria-label={tr(locale, `${Math.floor(remaining / 60)} minutes and ${remaining % 60} seconds remaining`, `الوقت المتبقّي بالدقائق والثواني: ${timerText}`)}>{timerText}</strong>
        </div>
        <p>{mode === "movement"
          ? position === "seated"
            ? tr(locale, "Try a gentle position change or a comfortable shoulder roll.", "غيّر وضعية جلوسك برفق أو حرّك كتفيك بحركة دائرية مريحة.")
            : tr(locale, "Try a short walk or a comfortable change of position.", "امشِ قليلًا أو غيّر وضعيتك بطريقة مريحة.")
          : tr(locale, promptEn, promptAr)}</p>
      </div>
      <div className={styles.timerActions}>
        <button className={styles.primaryButton} type="button" onClick={toggle}>
          {deadline !== null ? <Pause size={17} aria-hidden="true" /> : <Play size={17} aria-hidden="true" />}
          {deadline !== null ? tr(locale, "Pause", "إيقاف مؤقّت") : complete ? tr(locale, "Start again", "ابدأ مجدّدًا") : remaining < minutes * 60 ? tr(locale, "Resume", "استئناف") : tr(locale, "Start", "ابدأ")}
        </button>
        <button className={styles.secondaryButton} type="button" onClick={() => reset()}><RotateCcw size={16} aria-hidden="true" /> {tr(locale, "Reset", "إعادة الضبط")}</button>
      </div>
      <p className={styles.status} role="status">{complete ? tr(locale, "Activity complete.", "اكتمل النشاط.") : ""}</p>
    </section>
  );
}
