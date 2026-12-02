'use server';

import { revalidatePath } from 'next/cache';
import { requireRole } from '@/server/auth';
import { saveResponses } from './repository';
import { surveyPhases, surveyQuestions } from './questions';
import type { SurveyPhase } from './questions';

type ActionResult = { status?: 'invalid' | 'saved' };

export async function submitSurvey(_previous: ActionResult, data: FormData): Promise<ActionResult> {
  const user = await requireRole('employee');
  const phase = data.get('phase') as SurveyPhase;
  const answers = surveyQuestions.map((_, index) => Number(data.get('answer-' + index)));
  if (!surveyPhases.includes(phase) || !await saveResponses(user.id, phase, answers)) {
    return { status: 'invalid' };
  }
  revalidatePath('/admin');
  revalidatePath('/feedback');
  return { status: 'saved' };
}
