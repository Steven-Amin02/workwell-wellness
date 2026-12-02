export type WaterUnit = "ml" | "oz";

export type WaterEntry = {
  id: string;
  amountML: number;
  loggedAt: string;
  localDay: string;
  timeZone: string;
};

export type WaterSnapshot = {
  today: string;
  todayML: number;
  entries: WaterEntry[];
  targetML: number | null;
  unit: WaterUnit;
  reminder: WaterReminder | null;
};

export type WaterReminder = { intervalMinutes: number; startTime: string; endTime: string };

export const reminderIntervals = [30, 60, 90, 120] as const;

export function isWithinReminderHours(time: string, start: string, end: string) {
  return start < end ? time >= start && time < end : time >= start || time < end;
}

const ML_PER_OUNCE = 29.5735295625;

export function asMilliliters(amount: number, unit: WaterUnit) {
  return Math.round(unit === "oz" ? amount * ML_PER_OUNCE : amount);
}

export function asDisplayAmount(amountML: number, unit: WaterUnit) {
  return unit === "oz" ? Math.round((amountML / ML_PER_OUNCE) * 10) / 10 : amountML;
}

export function waterLabel(amountML: number, unit: WaterUnit) {
  return `${asDisplayAmount(amountML, unit).toLocaleString("en-US")} ${unit === "oz" ? "fl oz" : "mL"}`;
}
