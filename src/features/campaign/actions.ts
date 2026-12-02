"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { getSurveySummary } from "@/features/feedback/repository";
import { requireUser } from "@/server/auth";

import { recordCheckIn, saveCampaignStartDate, saveEventDetails, saveEventRegistration, saveWeeklyPlan, setEventAttendance, setReservation } from "./data";
import { archiveCampaignReport } from "./reporting";
import { campaignEvents } from "./schedule";

function readField(form: FormData, key: string) {
  const value = form.get(key);
  return typeof value === "string" ? value.trim() : "";
}

export async function checkInAction() {
  const user = await requireUser();
  if (user.role !== "employee") redirect("/challenge?notice=restricted");

  const result = await recordCheckIn(user.id);
  revalidatePath("/challenge");
  revalidatePath("/admin");
  redirect(`/challenge?notice=${result}`);
}

export async function saveWeeklyPlanAction(form: FormData) {
  const user = await requireUser();
  if (user.role !== "employee") redirect("/challenge?notice=restricted");

  const result = await saveWeeklyPlan(user.id, Number(readField(form, "week")), readField(form, "activity"), readField(form, "cue"));
  revalidatePath("/challenge");
  redirect(`/challenge?notice=${result}#weekly-plan`);
}

export async function reservationAction(form: FormData) {
  const user = await requireUser();
  if (user.role !== "employee") redirect("/events?notice=restricted");

  const eventId = readField(form, "eventId");
  const intent = readField(form, "intent");
  if (intent !== "reserve" && intent !== "cancel") redirect("/events?notice=invalid");

  const result = await setReservation(user.id, eventId, intent === "reserve");
  revalidatePath("/events");
  revalidatePath("/admin");
  redirect(`/events?notice=${result === "saved" ? intent : result}#${encodeURIComponent(eventId)}`);
}

export async function saveRegistrationAction(form: FormData) {
  const user = await requireUser();
  if (user.role !== "employee") redirect("/events?notice=restricted");

  const eventId = readField(form, "eventId");
  if (!campaignEvents.some(event => event.id === eventId)) redirect("/events?notice=invalid");

  const result = await saveEventRegistration(user.id, eventId, {
    preferredTime: readField(form, "preferredTime"),
    preferredTimeZone: user.timeZone,
    fitnessLevel: readField(form, "fitnessLevel"),
  });
  if (result === "invalid" || result === "closed") redirect(`/events/${eventId}/reserve?notice=${result}`);

  revalidatePath("/events");
  revalidatePath(`/events/${eventId}/reserve`);
  revalidatePath("/admin");
  redirect(`/events?notice=${result === "updated" ? "updated" : "reserve"}#${eventId}`);
}

export async function attendanceAction(form: FormData) {
  const user = await requireUser();
  if (user.role !== "coordinator" && user.role !== "planner") redirect("/admin?notice=restricted");

  const eventId = readField(form, "eventId");
  const intent = readField(form, "intent");
  if (intent !== "confirm" && intent !== "undo") redirect("/admin?notice=invalid");

  const result = await setEventAttendance(eventId, readField(form, "userId"), intent === "confirm");
  revalidatePath("/events");
  revalidatePath("/admin");
  redirect(`/admin?notice=${result === "saved" ? intent : result}#${encodeURIComponent(eventId)}`);
}

export async function editEventAction(form: FormData) {
  const user = await requireUser();
  if (user.role !== "coordinator" && user.role !== "planner") redirect("/admin?notice=restricted");

  const eventId = readField(form, "eventId");
  const booking = form.has("bookingStatus") || form.has("contactId")
    ? { contactId: readField(form, "contactId"), bookingStatus: readField(form, "bookingStatus") }
    : undefined;
  const result = await saveEventDetails(eventId, readField(form, "hostName"), readField(form, "joinUrl"), new Date(), booking);
  revalidatePath("/events");
  revalidatePath("/admin");
  redirect(`/admin?notice=${result}#${encodeURIComponent(eventId)}`);
}

export async function editCampaignDateAction(form: FormData) {
  const user = await requireUser();
  if (user.role !== "coordinator") redirect("/dashboard");

  const result = await saveCampaignStartDate(readField(form, "startDate"), new Date(), async () => {
    const { baseline, followup } = await getSurveySummary();
    return baseline.responses > 0 || followup.responses > 0;
  });
  revalidatePath("/", "layout");
  redirect(`/admin?notice=${result}#campaign-schedule`);
}

export async function archiveReportAction() {
  const user = await requireUser();
  if (user.role !== "coordinator" && user.role !== "analyst") redirect("/dashboard");

  const result = await archiveCampaignReport();
  revalidatePath("/admin");
  redirect(`/admin?notice=${result}#report-archive`);
}
