"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/server/auth";
import { asMilliliters, reminderIntervals, type WaterReminder, type WaterUnit } from "./model";
import { addWaterEntry, editWaterEntry, getWaterSnapshot, removeWaterEntry, setWaterReminder, setWaterTarget, setWaterUnit } from "./repository";

const idFormat = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const clockFormat = /^([01][0-9]|2[0-3]):[0-5][0-9]$/;

function validateAmount(amount: number, unit: WaterUnit) {
  if (!Number.isFinite(amount) || (unit !== "ml" && unit !== "oz")) {
    return null;
  }
  const milliliters = asMilliliters(amount, unit);
  return milliliters >= 1 && milliliters <= 10000 ? milliliters : null;
}

export async function logWater(amount: number, unit: WaterUnit, requestId: string) {
  const user = await requireUser();
  const milliliters = validateAmount(amount, unit);
  if (!milliliters || typeof requestId !== "string" || !idFormat.test(requestId)) {
    return { error: "Enter a valid amount between 1 and 10,000 mL (about 338 fl oz)." };
  }
  addWaterEntry(user.id, user.timeZone, requestId, milliliters);
  revalidatePath("/dashboard");
  return { snapshot: getWaterSnapshot(user.id, user.timeZone) };
}

export async function updateWater(entryId: string, amount: number, unit: WaterUnit) {
  const user = await requireUser();
  const milliliters = validateAmount(amount, unit);
  if (!milliliters) {
    return { error: "Enter a valid amount between 1 and 10,000 mL (about 338 fl oz)." };
  }
  if (typeof entryId !== "string" || !idFormat.test(entryId) || !editWaterEntry(user.id, entryId, milliliters)) {
    return { error: "This entry is unavailable. Refresh your history to continue." };
  }
  revalidatePath("/dashboard");
  return { snapshot: getWaterSnapshot(user.id, user.timeZone) };
}

export async function deleteWater(entryId: string) {
  const user = await requireUser();
  if (typeof entryId !== "string" || !idFormat.test(entryId)) {
    return { error: "This entry is unavailable." };
  }
  removeWaterEntry(user.id, entryId);
  revalidatePath("/dashboard");
  return { snapshot: getWaterSnapshot(user.id, user.timeZone) };
}

export async function updateWaterTarget(amount: number | null, unit: WaterUnit) {
  const user = await requireUser();
  const milliliters = amount === null ? null : validateAmount(amount, unit);
  if (amount !== null && !milliliters) {
    return { error: "Enter a valid target or choose Remove target." };
  }
  setWaterTarget(user.id, milliliters);
  revalidatePath("/dashboard");
  return { snapshot: getWaterSnapshot(user.id, user.timeZone) };
}

export async function updateWaterUnit(unit: WaterUnit) {
  const user = await requireUser();
  if (unit !== "ml" && unit !== "oz") {
    return { error: "Choose milliliters or fluid ounces." };
  }
  setWaterUnit(user.id, unit);
  revalidatePath("/dashboard");
  return { snapshot: getWaterSnapshot(user.id, user.timeZone) };
}

export async function refreshWater() {
  const user = await requireUser();
  return getWaterSnapshot(user.id, user.timeZone);
}

export async function updateWaterReminder(reminder: WaterReminder | null) {
  const user = await requireUser();
  if (reminder !== null && (
    !reminder || typeof reminder.startTime !== "string" || typeof reminder.endTime !== "string"
    || !clockFormat.test(reminder.startTime) || !clockFormat.test(reminder.endTime)
    || reminder.startTime === reminder.endTime
    || !reminderIntervals.some((minutes) => minutes === reminder.intervalMinutes)
  )) {
    return { error: "Choose a reminder interval and two different working hours." };
  }
  setWaterReminder(user.id, reminder);
  return { snapshot: getWaterSnapshot(user.id, user.timeZone) };
}
