"use client";

import { Bell, ChevronDown, Droplet, GlassWater, History, Pencil, Plus, Settings2, Trash2, Undo2 } from "lucide-react";
import { useEffect, useRef, useState, useTransition, type FormEvent } from "react";
import {
  deleteWater,
  logWater,
  refreshWater,
  updateWater,
  updateWaterReminder,
  updateWaterTarget,
  updateWaterUnit,
} from "./actions";
import { localDay } from "../day";
import { asDisplayAmount, isWithinReminderHours, reminderIntervals, waterLabel, type WaterSnapshot, type WaterUnit } from "./model";
import styles from "../activities.module.css";

type Result = { snapshot?: WaterSnapshot; error?: string };
type FeedbackArea = "overview" | "log" | "preferences" | "history";
type Feedback = { area: FeedbackArea; message: string; error?: boolean };

function describeDay(day: string, today: string) {
  if (day === today) return "Today";
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeZone: "UTC",
  }).format(new Date(`${day}T12:00:00Z`));
}

export function WaterTracker({ initial, timeZone }: { initial: WaterSnapshot; timeZone: string }) {
  const [snapshot, setSnapshot] = useState(initial);
  const [day, setDay] = useState(initial.today);
  const [editing, setEditing] = useState<string | null>(null);
  const [editAmount, setEditAmount] = useState("");
  const [customAmount, setCustomAmount] = useState("");
  const [targetAmount, setTargetAmount] = useState(initial.targetML ? String(asDisplayAmount(initial.targetML, initial.unit)) : "");
  const [intervalMinutes, setIntervalMinutes] = useState(initial.reminder?.intervalMinutes ?? 60);
  const [startTime, setStartTime] = useState(initial.reminder?.startTime ?? "09:00");
  const [endTime, setEndTime] = useState(initial.reminder?.endTime ?? "17:00");
  const [reminderVisible, setReminderVisible] = useState(false);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [pending, startTransition] = useTransition();
  const preferences = useRef<HTMLDetailsElement>(null);
  const targetInput = useRef<HTMLInputElement>(null);
  const entryInput = useRef<HTMLInputElement>(null);
  const inFlight = useRef(false);
  const mutationVersion = useRef(0);
  const attempt = useRef<{ amount: number; unit: WaterUnit; requestId: string } | null>(null);
  const unitLabel = snapshot.unit === "oz" ? "fl oz" : "mL";
  const amounts = snapshot.unit === "oz" ? [4, 8, 16] : [150, 250, 500];
  const days = [...new Set([snapshot.today, ...snapshot.entries.map((entry) => entry.localDay)])].sort().reverse();
  const selectedDay = days.includes(day) ? day : snapshot.today;
  const entries = snapshot.entries.filter((entry) => entry.localDay === selectedDay);
  const total = entries.reduce((sum, entry) => sum + entry.amountML, 0);
  const latest = snapshot.entries.find((entry) => entry.localDay === snapshot.today);
  const reminder = snapshot.reminder;
  const { intervalMinutes: savedInterval, startTime: savedStart, endTime: savedEnd } = reminder ?? {};
  const percentage = snapshot.targetML ? Math.min(100, Math.round(snapshot.todayML / snapshot.targetML * 100)) : 0;

  useEffect(() => {
    if (editing) entryInput.current?.focus();
  }, [editing]);

  useEffect(() => {
    let active = true;
    async function syncDay() {
      if (inFlight.current || localDay(new Date(), timeZone) === snapshot.today) return;
      const version = mutationVersion.current;
      try {
        const next = await refreshWater();
        if (!active || inFlight.current || mutationVersion.current !== version) return;
        setDay((previous) => previous === snapshot.today ? next.today : previous);
        setSnapshot(next);
      } catch {
        // Keep the last successful snapshot while the connection is unavailable.
      }
    }
    const timer = window.setInterval(syncDay, 15_000);
    window.addEventListener("focus", syncDay);
    return () => {
      active = false;
      window.clearInterval(timer);
      window.removeEventListener("focus", syncDay);
    };
  }, [snapshot.today, timeZone]);

  useEffect(() => {
    if (!savedInterval || !savedStart || !savedEnd) return;
    const clock = new Intl.DateTimeFormat("en-GB", { timeZone, hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
    const interval = savedInterval * 60_000;
    let nextAt = Date.now() + interval;
    const checkTime = () => {
      const now = new Date();
      if (!isWithinReminderHours(clock.format(now), savedStart, savedEnd)) {
        nextAt = now.getTime() + interval;
        setReminderVisible(false);
        return;
      }
      if (now.getTime() >= nextAt) {
        setReminderVisible(true);
        nextAt = now.getTime() + interval;
      }
    };
    const timer = window.setInterval(checkTime, 15_000);
    window.addEventListener("focus", checkTime);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", checkTime);
    };
  }, [savedInterval, savedStart, savedEnd, latest?.loggedAt, timeZone]);

  function run(
    action: () => Promise<Result>,
    message: string,
    { area = "log", after }: { area?: FeedbackArea; after?: (next: WaterSnapshot) => void } = {},
  ) {
    if (inFlight.current) return;
    inFlight.current = true;
    mutationVersion.current += 1;
    setFeedback(null);

    startTransition(async () => {
      try {
        const result = await action();
        const next = result.snapshot;
        if (!next) {
          setFeedback({ area, error: true, message: result.error ?? "The tracker could not save your change." });
          return;
        }
        setDay((previous) => previous === snapshot.today ? next.today : previous);
        setSnapshot(next);
        after?.(next);
        setFeedback({ area, message });
      } catch {
        setFeedback({ area, error: true, message: "The tracker could not connect. Please try again." });
      } finally {
        inFlight.current = false;
      }
    });
  }

  function feedbackFor(area: FeedbackArea) {
    const current = feedback?.area === area ? feedback : null;
    return (
      <div className={styles.feedback}>
        <p className={styles.status} role="status">{current && !current.error ? current.message : ""}</p>
        <p className={styles.error} role="alert">{current?.error ? current.message : ""}</p>
      </div>
    );
  }

  function addAmount(amount: number, clearCustom = false) {
    if (inFlight.current) return;
    const unit = snapshot.unit;
    if (attempt.current?.amount !== amount || attempt.current.unit !== unit) {
      attempt.current = { amount, unit, requestId: crypto.randomUUID() };
    }
    const { requestId } = attempt.current;
    run(() => logWater(amount, unit, requestId), `Logged ${amount} ${unitLabel}.`, {
      after: (next) => {
        attempt.current = null;
        setReminderVisible(false);
        setDay(next.today);
        if (clearCustom) setCustomAmount("");
      },
    });
  }

  function saveCustom(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    addAmount(Number(customAmount), true);
  }

  function saveTarget(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (snapshot.targetML !== null && Number(targetAmount) === asDisplayAmount(snapshot.targetML, snapshot.unit)) return;
    run(() => updateWaterTarget(Number(targetAmount), snapshot.unit), "Personal target saved.", { area: "preferences" });
  }

  return (
    <div className={styles.trackerContent}>
      {reminder && reminderVisible && (
        <div className={styles.waterReminder}>
          <p role="status"><Bell aria-hidden="true" size={18} /> Time for a water break?</p>
          <button type="button" className={styles.textButton} onClick={() => setReminderVisible(false)}>Dismiss</button>
        </div>
      )}
      <div className={styles.trackerGrid}>
        <section className={styles.todayCard} aria-labelledby="water-today">
          <div className={styles.todayHeading}>
            <h2 id="water-today">Today’s water</h2>
            <span className={styles.todayIcon}><Droplet aria-hidden="true" size={26} strokeWidth={1.5} /></span>
          </div>
          <p className={styles.waterTotal}>
            <strong>{waterLabel(snapshot.todayML, snapshot.unit)}</strong>
            <span>{snapshot.targetML ? `of ${waterLabel(snapshot.targetML, snapshot.unit)}` : "logged"}</span>
          </p>
          {snapshot.targetML && (
            <progress className={styles.waterProgress} value={percentage} max={100} aria-label="Progress toward personal water target" />
          )}
          <div className={styles.waterOverviewActions}>
            {latest && (
              <button
                className={styles.undo}
                type="button"
                disabled={pending}
                onClick={() => run(() => deleteWater(latest.id), "Last entry undone.", { area: "overview" })}
              >
                <Undo2 size={16} aria-hidden="true" /> Undo last entry
              </button>
            )}
            {snapshot.targetML === null && (
              <button
                className={styles.undo}
                type="button"
                onClick={() => {
                  if (preferences.current) preferences.current.open = true;
                  targetInput.current?.focus();
                }}
              >Set a target</button>
            )}
          </div>
          {feedbackFor("overview")}
        </section>

        <section className={styles.panel} aria-labelledby="water-log">
          <div className={styles.panelHeading}>
            <GlassWater aria-hidden="true" size={20} />
            <h2 id="water-log">Log a drink</h2>
          </div>

          <div className={styles.quickGrid} role="group" aria-label="Quick amounts">
            {amounts.map((amount) => (
              <button key={amount} className={styles.quickButton} type="button" disabled={pending} onClick={() => addAmount(amount)}>
                <Plus aria-hidden="true" size={16} /> <span>{amount} {unitLabel}</span>
              </button>
            ))}
          </div>

          <form className={styles.inlineForm} onSubmit={saveCustom}>
            <label>
              Custom amount ({unitLabel})
              <input type="number" required min={snapshot.unit === "oz" ? .1 : 1} step="any" inputMode="decimal" value={customAmount} onChange={(event) => setCustomAmount(event.target.value)} />
            </label>
            <button className={styles.primaryButton} type="submit" disabled={pending}>Add drink</button>
          </form>
          {feedbackFor("log")}
        </section>

        <details className={styles.preferencesPanel} ref={preferences}>
          <summary>
            <Settings2 size={19} aria-hidden="true" />
            <span>Tracker preferences</span>
            <ChevronDown size={17} aria-hidden="true" />
          </summary>
          <div className={styles.preferences}>
            <form className={styles.inlineForm} onSubmit={saveTarget}>
              <label>
                Personal target ({unitLabel})
                <input ref={targetInput} type="number" required min={snapshot.unit === "oz" ? .1 : 1} step="any" inputMode="decimal" value={targetAmount} onChange={(event) => setTargetAmount(event.target.value)} />
              </label>
              <button className={styles.secondaryButton} type="submit" disabled={pending}>Save target</button>
            </form>
            <div className={styles.preferenceFooter}>
              <label className={styles.unitLabel}>
                Units
                <select
                  value={snapshot.unit}
                  disabled={pending}
                  onChange={(event) => {
                    const unit = event.target.value as WaterUnit;
                    run(() => updateWaterUnit(unit), "Display units updated.", {
                      area: "preferences",
                      after: (next) => {
                        setTargetAmount(next.targetML ? String(asDisplayAmount(next.targetML, next.unit)) : "");
                        setEditing(null);
                        setCustomAmount("");
                      },
                    });
                  }}
                >
                  <option value="ml">mL</option>
                  <option value="oz">fl oz</option>
                </select>
              </label>
              {snapshot.targetML !== null && (
                <button
                  className={styles.textButton}
                  type="button"
                  disabled={pending}
                  onClick={() => run(() => updateWaterTarget(null, snapshot.unit), "Personal target removed.", {
                    area: "preferences",
                    after: () => setTargetAmount(""),
                  })}
                >Remove target</button>
              )}
            </div>
            <details className={styles.reminderSettings}>
              <summary>Water reminders {reminder ? "· On" : ""}</summary>
              <p>Show a reminder during your working hours while this tracker is open.</p>
              <form
                className={styles.reminderForm}
                onSubmit={(event) => {
                  event.preventDefault();
                  run(() => updateWaterReminder({ intervalMinutes, startTime, endTime }), "Water reminders enabled.", {
                    area: "preferences",
                    after: () => setReminderVisible(false),
                  });
                }}
              >
                <label>
                  Remind every
                  <select value={intervalMinutes} onChange={(event) => setIntervalMinutes(Number(event.target.value))}>
                    {reminderIntervals.map((minutes) => <option key={minutes} value={minutes}>{minutes} min</option>)}
                  </select>
                </label>
                <label>From <input type="time" required value={startTime} onChange={(event) => setStartTime(event.target.value)} /></label>
                <label>Until <input type="time" required value={endTime} onChange={(event) => setEndTime(event.target.value)} /></label>
                <div className={styles.reminderActions}>
                  <button type="submit" className={styles.secondaryButton} disabled={pending}>Save reminders</button>
                  {reminder && (
                    <button
                      type="button"
                      className={styles.textButton}
                      disabled={pending}
                      onClick={() => run(() => updateWaterReminder(null), "Water reminders paused.", {
                        area: "preferences",
                        after: () => setReminderVisible(false),
                      })}
                    >Pause reminders</button>
                  )}
                </div>
              </form>
            </details>
            {feedbackFor("preferences")}
          </div>
        </details>

        <section className={`${styles.panel} ${styles.historyPanel}`} aria-labelledby="water-history">
          <div className={styles.historyHeading}>
            <div className={styles.panelHeading}>
              <History size={20} aria-hidden="true" />
              <h2 id="water-history">Drink history</h2>
            </div>
            <label className={styles.historyFilter}>
              <span>Day</span>
              <select value={selectedDay} onChange={(event) => { setDay(event.target.value); setEditing(null); }}>
                {days.map((item) => <option key={item} value={item}>{describeDay(item, snapshot.today)}</option>)}
              </select>
            </label>
          </div>
          {feedbackFor("history")}
          {entries.length ? (
            <>
              <p className={styles.historyTotal}>{waterLabel(total, snapshot.unit)} recorded</p>
              <ul className={styles.historyList}>
                {entries.map((entry) => (
                  <li key={entry.id}>
                    <span className={styles.historyIcon}><Droplet size={18} aria-hidden="true" /></span>
                    <div className={styles.historyAmount}>
                      <strong>{waterLabel(entry.amountML, snapshot.unit)}</strong>
                      <time dateTime={entry.loggedAt} title={entry.timeZone}>
                        {new Intl.DateTimeFormat("en-US", { timeStyle: "short", timeZone: entry.timeZone }).format(new Date(entry.loggedAt))}
                      </time>
                    </div>
                    {editing === entry.id ? (
                      <form
                        className={styles.inlineForm}
                        onSubmit={(event) => {
                          event.preventDefault();
                          if (Number(editAmount) === asDisplayAmount(entry.amountML, snapshot.unit)) {
                            setEditing(null);
                            return;
                          }
                          run(() => updateWater(entry.id, Number(editAmount), snapshot.unit), "Entry updated.", {
                            area: "history",
                            after: () => setEditing(null),
                          });
                        }}
                      >
                        <label>
                          Amount ({unitLabel})
                          <input ref={entryInput} type="number" min={snapshot.unit === "oz" ? .1 : 1} step="any" inputMode="decimal" required value={editAmount} onChange={(event) => setEditAmount(event.target.value)} />
                        </label>
                        <button className={styles.secondaryButton} type="submit" disabled={pending}>Save</button>
                        <button className={styles.textButton} type="button" onClick={() => setEditing(null)}>Cancel</button>
                      </form>
                    ) : (
                      <div className={styles.historyActions}>
                        <button
                          className={styles.iconButton}
                          aria-label={`Edit drink of ${waterLabel(entry.amountML, snapshot.unit)}`}
                          type="button"
                          disabled={pending}
                          onClick={() => { setEditing(entry.id); setEditAmount(String(asDisplayAmount(entry.amountML, snapshot.unit))); }}
                        ><Pencil size={17} aria-hidden="true" /></button>
                        <button
                          className={styles.iconButton}
                          aria-label={`Delete drink of ${waterLabel(entry.amountML, snapshot.unit)}`}
                          type="button"
                          disabled={pending}
                          onClick={() => run(() => deleteWater(entry.id), "Entry removed.", { area: "history" })}
                        ><Trash2 size={17} aria-hidden="true" /></button>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            </>
          ) : <p className={styles.empty}>Your first drink will appear here when you log it.</p>}
        </section>
      </div>
    </div>
  );
}
