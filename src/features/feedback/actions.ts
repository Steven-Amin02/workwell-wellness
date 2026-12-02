'use server';

import { revalidatePath } from 'next/cache';
import { requireRole } from '@/server/auth';
import { saveResponses } from './repository';
import { surveyPhases, surveyQuestions } from './questions';
import type { SurveyPhase } from './questions';

type ActionResult = { message?: string; ok?: boolean };

export async function submitSurvey(_previous: ActionResult, data: FormData): Promise<ActionResult> {
  const user = await requireRole('employee');
  const phase = data.get('phase') as SurveyPhase;
  const answers = surveyQuestions.map((_, index) => Number(data.get('answer-' + index)));
  if (!surveyPhases.includes(phase) || !saveResponses(user.id, phase, answers)) {
    return { message: 'Check that every question has an answer and that the survey is open.' };
  }
  revalidatePath('/admin');
  revalidatePath('/feedback');
  return { ok: true, message: 'Your response was saved.' };
}
