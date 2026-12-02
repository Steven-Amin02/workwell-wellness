"use server";

import { requireUser } from "@/server/auth";
import { shutdownSteps, type ShutdownStepId } from "./model";
import { getShutdownChecked, setShutdownChecked } from "./repository";

export async function saveShutdownCheck(step: ShutdownStepId, checked: boolean) {
  const user = await requireUser();
  if (typeof checked !== "boolean" || !shutdownSteps.some((option) => option.id === step)) {
    return { error: "invalid-step" as const };
  }
  await setShutdownChecked(user.id, user.timeZone, step, checked);
  return { selected: await getShutdownChecked(user.id, user.timeZone) };
}
