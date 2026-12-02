"use client";

import { Pause, Play, RotateCcw } from "lucide-react";
import { useEffect, useState, type CSSProperties } from "react";
import styles from "./activities.module.css";

const options = {
  movement: [2, 5, 10],
  mindfulness: [1, 3, 5],
};

const prompts = [
  "Settle into a comfortable position and notice what is supporting you.",
  "Let your breathing stay natural. Notice a sound or sensation around you.",
  "Bring your attention back to the room and choose your next small action.",
];

export function ActivityTimer({ mode }: { mode: keyof typeof options }) {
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

  const timerText = `${String(Math.floor(remaining / 60)).padStart(2, "0")}:${String(remaining % 60).padStart(2, "0")}`;
  const complete = remaining === 0;
  const elapsed = (1 - remaining / (minutes * 60)) * 100;
  const phase = Math.min(2, Math.floor((1 - remaining / (minutes * 60)) * 3));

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
    <section className={styles.timerPanel} data-mode={mode} aria-label={mode === "movement" ? "Movement break timer" : "Mindful pause timer"}>
      <div className={styles.timerControls}>
        <fieldset>
          <legend>Choose a duration</legend>
          <div className={styles.segmented}>
            {durations.map((duration) => (
              <button type="button" aria-pressed={minutes === duration} key={duration} onClick={() => reset(duration)}>
                {duration} min
              </button>
            ))}
          </div>
        </fieldset>
        {mode === "movement" && (
          <fieldset>
            <legend>Choose how to move</legend>
            <div className={styles.segmented}>
              <button type="button" aria-pressed={position === "seated"} onClick={() => setPosition("seated")}>Seated</button>
              <button type="button" aria-pressed={position === "standing"} onClick={() => setPosition("standing")}>Standing</button>
            </div>
          </fieldset>
        )}
      </div>

      <div className={styles.timerDisplay}>
        <div className={styles.timerDial} style={{ "--elapsed": `${elapsed}%` } as CSSProperties}>
          <strong role="timer" aria-label={`${Math.floor(remaining / 60)} minutes and ${remaining % 60} seconds remaining`}>{timerText}</strong>
        </div>
        <p>{mode === "movement"
          ? position === "seated"
            ? "Try a gentle position change or a comfortable shoulder roll."
            : "Try a short walk or a comfortable change of position."
          : prompts[phase]}</p>
      </div>
      <div className={styles.timerActions}>
        <button className={styles.primaryButton} type="button" onClick={toggle}>
          {deadline !== null ? <Pause size={17} aria-hidden="true" /> : <Play size={17} aria-hidden="true" />}
          {deadline !== null ? "Pause" : complete ? "Start again" : remaining < minutes * 60 ? "Resume" : "Start"}
        </button>
        <button className={styles.secondaryButton} type="button" onClick={() => reset()}><RotateCcw size={16} aria-hidden="true" /> Reset</button>
      </div>
      <p className={styles.status} role="status">{complete ? "Activity complete." : ""}</p>
    </section>
  );
}
