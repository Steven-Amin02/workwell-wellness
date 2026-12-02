"use client";

import { Bell, ChevronDown, Droplet, GlassWater, History, Pencil, Plus, Settings2, Trash2, Undo2 } from "lucide-react";
import { useEffect, useRef, useState, useTransition, type FormEvent } from "react";
import { localeTag, tr, type Locale } from "@/lib/locale";
import { useLocale } from "@/lib/locale/context";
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
import { asDisplayAmount, isWithinReminderHours, normalizeAmountInput, reminderIntervals, waterLabel, waterUnitLabel, type WaterSnapshot, type WaterUnit } from "./model";
import styles from "../activities.module.css";

const feedbackMessages = {
  invalidAmount: ["Enter a valid amount between 1 and 10,000 mL (about 338 fl oz).", "أدخل كمية صحيحة بين ١ و١٠٬٠٠٠ مل، أي نحو ٣٣٨ أونصة سائلة."],
  refreshEntry: ["This entry is unavailable. Refresh your history to continue.", "هذا الإدخال غير متاح. حدّث السجلّ للمتابعة."],
  missingEntry: ["This entry is unavailable.", "هذا الإدخال غير متاح."],
  invalidTarget: ["Enter a valid target or choose Remove target.", "أدخل هدفًا صالحًا أو اختر إزالة الهدف."],
  invalidUnit: ["Choose milliliters or fluid ounces.", "اختر الملليلتر أو الأونصة السائلة."],
  invalidReminder: ["Choose a reminder interval and two different working hours.", "اختر فاصلًا للتذكير ووقتَين مختلفَين لبدء العمل وانتهائه."],
  save: ["The tracker could not save your change.", "تعذّر حفظ التغيير."],
  connection: ["The tracker could not connect. Please try again.", "تعذّر الاتصال. حاول مجدّدًا."],
  targetSaved: ["Personal target saved.", "تمّ حفظ هدفك الشخصي."],
  undone: ["Last entry undone.", "تمّ التراجع عن آخر إدخال."],
  unitsUpdated: ["Display units updated.", "تمّ تحديث وحدة القياس."],
  targetRemoved: ["Personal target removed.", "تمّت إزالة هدفك الشخصي."],
  remindersEnabled: ["Water reminders enabled.", "تمّ تفعيل تذكيرات شرب الماء."],
  remindersPaused: ["Water reminders paused.", "تمّ إيقاف تذكيرات شرب الماء."],
  entryUpdated: ["Entry updated.", "تمّ تحديث الإدخال."],
  entryRemoved: ["Entry removed.", "تمّت إزالة الإدخال."],
} as const;

type FeedbackKey = keyof typeof feedbackMessages;
type FeedbackMessage = FeedbackKey | { amount: number; unit: WaterUnit };
type Result = { snapshot?: WaterSnapshot; error?: FeedbackKey };
type FeedbackArea = "overview" | "log" | "preferences" | "history";
type Feedback = { area: FeedbackArea; message: FeedbackMessage; error?: boolean };

function describeDay(day: string, today: string, locale: Locale) {
  if (day === today) return tr(locale, "Today", "اليوم");
  return new Intl.DateTimeFormat(localeTag(locale), {
    dateStyle: "medium",
    timeZone: "UTC",
  }).format(new Date(`${day}T12:00:00Z`));
}

export function WaterTracker({ initial, timeZone }: { initial: WaterSnapshot; timeZone: string }) {
  const locale = useLocale();
  const localeName = localeTag(locale);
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
  const unitLabel = waterUnitLabel(snapshot.unit, locale);
  const durationLabel = new Intl.NumberFormat(localeName, { style: "unit", unit: "minute", unitDisplay: "short" });
  const amountInput = locale === "ar"
    ? { type: "text", pattern: "[0-9]*[.]?[0-9]+" }
    : { type: "number", min: snapshot.unit === "oz" ? .1 : 1, step: "any" };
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
    message: FeedbackMessage,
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
          setFeedback({ area, error: true, message: result.error ?? "save" });
          return;
        }
        setDay((previous) => previous === snapshot.today ? next.today : previous);
        setSnapshot(next);
        after?.(next);
        setFeedback({ area, message });
      } catch {
        setFeedback({ area, error: true, message: "connection" });
      } finally {
        inFlight.current = false;
      }
    });
  }

  function feedbackFor(area: FeedbackArea) {
    const current = feedback?.area === area ? feedback : null;
    let message = "";
    if (current) {
      if (typeof current.message === "string") {
        const [english, arabic] = feedbackMessages[current.message];
        message = tr(locale, english, arabic);
      } else {
        const amount = `${current.message.amount.toLocaleString(localeName)} ${waterUnitLabel(current.message.unit, locale)}`;
        message = tr(locale, `Logged ${amount}.`, `تمّ تسجيل ${amount}.`);
      }
    }
    return (
      <div className={styles.feedback}>
        <p className={styles.status} role="status">{!current?.error ? message : ""}</p>
        <p className={styles.error} role="alert">{current?.error ? message : ""}</p>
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
    run(() => logWater(amount, unit, requestId), { amount, unit }, {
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
    run(() => updateWaterTarget(Number(targetAmount), snapshot.unit), "targetSaved", { area: "preferences" });
  }

  return (
    <div className={styles.trackerContent}>
      {reminder && reminderVisible && (
        <div className={styles.waterReminder}>
          <p role="status"><Bell aria-hidden="true" size={18} /> {tr(locale, "Time for a water break?", "حان وقت شرب الماء؟")}</p>
          <button type="button" className={styles.textButton} onClick={() => setReminderVisible(false)}>{tr(locale, "Dismiss", "إغلاق")}</button>
        </div>
      )}
      <div className={styles.trackerGrid}>
        <section className={styles.todayCard} aria-labelledby="water-today">
          <div className={styles.todayHeading}>
            <h2 id="water-today">{tr(locale, "Today’s water", "ما شربته اليوم")}</h2>
            <span className={styles.todayIcon}><Droplet aria-hidden="true" size={26} strokeWidth={1.5} /></span>
          </div>
          <p className={styles.waterTotal} data-unit={snapshot.unit}>
            <strong>{waterLabel(snapshot.todayML, snapshot.unit, locale)}</strong>
            <span>{snapshot.targetML ? tr(locale, "of", "من أصل") + " " + waterLabel(snapshot.targetML, snapshot.unit, locale) : tr(locale, "logged", "تمّ تسجيلها")}</span>
          </p>
          {snapshot.targetML && (
            <progress className={styles.waterProgress} value={percentage} max={100} aria-label={tr(locale, "Progress toward personal water target", "التقدّم نحو هدفك لشرب الماء")} />
          )}
          <div className={styles.waterOverviewActions}>
            {latest && (
              <button
                className={styles.undo}
                type="button"
                disabled={pending}
                onClick={() => run(() => deleteWater(latest.id), "undone", { area: "overview" })}
              >
                <Undo2 size={16} aria-hidden="true" /> {tr(locale, "Undo last entry", "تراجع عن آخر إدخال")}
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
              >{tr(locale, "Set a target", "حدّد هدفًا")}</button>
            )}
          </div>
          {feedbackFor("overview")}
        </section>

        <section className={styles.panel} aria-labelledby="water-log">
          <div className={styles.panelHeading}>
            <GlassWater aria-hidden="true" size={20} />
            <h2 id="water-log">{tr(locale, "Log a drink", "تسجيل مشروب")}</h2>
          </div>

          <div className={styles.quickGrid} role="group" aria-label={tr(locale, "Quick amounts", "كميات سريعة")}>
            {amounts.map((amount) => (
              <button key={amount} className={styles.quickButton} type="button" disabled={pending} onClick={() => addAmount(amount)}>
                <Plus aria-hidden="true" size={16} /> <span>{amount.toLocaleString(localeName)} {unitLabel}</span>
              </button>
            ))}
          </div>

          <form className={styles.inlineForm} onSubmit={saveCustom}>
            <label>
              {tr(locale, "Custom amount", "كمية مخصّصة")} ({unitLabel})
              <input {...amountInput} dir="ltr" required inputMode="decimal" value={customAmount} onChange={(event) => setCustomAmount(normalizeAmountInput(event.target.value))} />
            </label>
            <button className={styles.primaryButton} type="submit" disabled={pending}>{tr(locale, "Add drink", "إضافة مشروب")}</button>
          </form>
          {feedbackFor("log")}
        </section>

        <details className={styles.preferencesPanel} ref={preferences}>
          <summary>
            <Settings2 size={19} aria-hidden="true" />
            <span>{tr(locale, "Tracker preferences", "إعدادات المتتبّع")}</span>
            <ChevronDown size={17} aria-hidden="true" />
          </summary>
          <div className={styles.preferences}>
            <form className={styles.inlineForm} onSubmit={saveTarget}>
              <label>
                {tr(locale, "Personal target", "الهدف الشخصي")} ({unitLabel})
                <input ref={targetInput} {...amountInput} dir="ltr" required inputMode="decimal" value={targetAmount} onChange={(event) => setTargetAmount(normalizeAmountInput(event.target.value))} />
              </label>
              <button className={styles.secondaryButton} type="submit" disabled={pending}>{tr(locale, "Save target", "حفظ الهدف")}</button>
            </form>
            <div className={styles.preferenceFooter}>
              <label className={styles.unitLabel}>
                {tr(locale, "Units", "وحدة القياس")}
                <select
                  value={snapshot.unit}
                  disabled={pending}
                  onChange={(event) => {
                    const unit = event.target.value as WaterUnit;
                    run(() => updateWaterUnit(unit), "unitsUpdated", {
                      area: "preferences",
                      after: (next) => {
                        setTargetAmount(next.targetML ? String(asDisplayAmount(next.targetML, next.unit)) : "");
                        setEditing(null);
                        setCustomAmount("");
                      },
                    });
                  }}
                >
                  <option value="ml">{waterUnitLabel("ml", locale)}</option>
                  <option value="oz">{waterUnitLabel("oz", locale)}</option>
                </select>
              </label>
              {snapshot.targetML !== null && (
                <button
                  className={styles.textButton}
                  type="button"
                  disabled={pending}
                  onClick={() => run(() => updateWaterTarget(null, snapshot.unit), "targetRemoved", {
                    area: "preferences",
                    after: () => setTargetAmount(""),
                  })}
                >{tr(locale, "Remove target", "إزالة الهدف")}</button>
              )}
            </div>
            <details className={styles.reminderSettings}>
              <summary><ChevronDown size={16} aria-hidden="true" />{tr(locale, "Water reminders", "تذكيرات شرب الماء")} {reminder ? tr(locale, "· On", "· مفعّلة") : ""}</summary>
              <p>{tr(locale, "Show a reminder during your working hours while this tracker is open.", "تظهر التذكيرات خلال ساعات عملك ما دامت هذه الصفحة مفتوحة.")}</p>
              <form
                className={styles.reminderForm}
                onSubmit={(event) => {
                  event.preventDefault();
                  run(() => updateWaterReminder({ intervalMinutes, startTime, endTime }), "remindersEnabled", {
                    area: "preferences",
                    after: () => setReminderVisible(false),
                  });
                }}
              >
                <label>
                  {tr(locale, "Remind every", "ذكّرني كلّ")}
                  <select value={intervalMinutes} onChange={(event) => setIntervalMinutes(Number(event.target.value))}>
                    {reminderIntervals.map((minutes) => <option key={minutes} value={minutes}>{durationLabel.format(minutes)}</option>)}
                  </select>
                </label>
                <label>{tr(locale, "From", "من")} <input type="time" dir="ltr" required value={startTime} onChange={(event) => setStartTime(event.target.value)} /></label>
                <label>{tr(locale, "Until", "حتى")} <input type="time" dir="ltr" required value={endTime} onChange={(event) => setEndTime(event.target.value)} /></label>
                <div className={styles.reminderActions}>
                  <button type="submit" className={styles.secondaryButton} disabled={pending}>{tr(locale, "Save reminders", "حفظ التذكيرات")}</button>
                  {reminder && (
                    <button
                      type="button"
                      className={styles.textButton}
                      disabled={pending}
                      onClick={() => run(() => updateWaterReminder(null), "remindersPaused", {
                        area: "preferences",
                        after: () => setReminderVisible(false),
                      })}
                    >{tr(locale, "Pause reminders", "إيقاف التذكيرات")}</button>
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
              <h2 id="water-history">{tr(locale, "Drink history", "سجلّ المشروبات")}</h2>
            </div>
            <label className={styles.historyFilter}>
              <span>{tr(locale, "Day", "التاريخ")}</span>
              <select value={selectedDay} onChange={(event) => { setDay(event.target.value); setEditing(null); }}>
                {days.map((item) => <option key={item} value={item}>{describeDay(item, snapshot.today, locale)}</option>)}
              </select>
            </label>
          </div>
          {feedbackFor("history")}
          {entries.length ? (
            <>
              <p className={styles.historyTotal}>{waterLabel(total, snapshot.unit, locale)} {tr(locale, "recorded", "تمّ تسجيلها")}</p>
              <ul className={styles.historyList}>
                {entries.map((entry) => (
                  <li key={entry.id}>
                    <span className={styles.historyIcon}><Droplet size={18} aria-hidden="true" /></span>
                    <div className={styles.historyAmount}>
                      <strong>{waterLabel(entry.amountML, snapshot.unit, locale)}</strong>
                      <time dateTime={entry.loggedAt} title={entry.timeZone}>
                        {new Intl.DateTimeFormat(localeName, { timeStyle: "short", timeZone: entry.timeZone }).format(new Date(entry.loggedAt))}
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
                          run(() => updateWater(entry.id, Number(editAmount), snapshot.unit), "entryUpdated", {
                            area: "history",
                            after: () => setEditing(null),
                          });
                        }}
                      >
                        <label>
                          {tr(locale, "Amount", "الكمية")} ({unitLabel})
                          <input ref={entryInput} {...amountInput} dir="ltr" inputMode="decimal" required value={editAmount} onChange={(event) => setEditAmount(normalizeAmountInput(event.target.value))} />
                        </label>
                        <button className={styles.secondaryButton} type="submit" disabled={pending}>{tr(locale, "Save", "حفظ")}</button>
                        <button className={styles.textButton} type="button" onClick={() => setEditing(null)}>{tr(locale, "Cancel", "إلغاء")}</button>
                      </form>
                    ) : (
                      <div className={styles.historyActions}>
                        <button
                          className={styles.iconButton}
                          aria-label={tr(locale, "Edit drink of", "عدّل المشروب بكمية") + " " + waterLabel(entry.amountML, snapshot.unit, locale)}
                          type="button"
                          disabled={pending}
                          onClick={() => { setEditing(entry.id); setEditAmount(String(asDisplayAmount(entry.amountML, snapshot.unit))); }}
                        ><Pencil size={17} aria-hidden="true" /></button>
                        <button
                          className={styles.iconButton}
                          aria-label={tr(locale, "Delete drink of", "احذف المشروب بكمية") + " " + waterLabel(entry.amountML, snapshot.unit, locale)}
                          type="button"
                          disabled={pending}
                          onClick={() => run(() => deleteWater(entry.id), "entryRemoved", { area: "history" })}
                        ><Trash2 size={17} aria-hidden="true" /></button>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            </>
          ) : <p className={styles.empty}>{tr(locale, "Your first drink will appear here when you log it.", "سيظهر أول مشروب هنا بعد تسجيله.")}</p>}
        </section>
      </div>
    </div>
  );
}
