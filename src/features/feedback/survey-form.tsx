'use client';

import { useActionState } from 'react';
import { tr } from '@/lib/locale';
import { useLocale } from '@/lib/locale/context';
import { submitSurvey } from './actions';
import { answerOptions, arabicAnswerOptions, arabicSurveyQuestions, surveyQuestions } from './questions';
import type { SurveyPhase } from './questions';

export function SurveyForm({ phase, answers }: { phase: SurveyPhase; answers: [number, number, number] | null }) {
  const locale = useLocale();
  const [state, action, pending] = useActionState(submitSurvey, {});
  return (
    <form action={action} className="form-stack">
      <input type="hidden" name="phase" value={phase} />
      {surveyQuestions.map((question, index) => (
        <label key={question} className="form-field">
          {tr(locale, question, arabicSurveyQuestions[index])}
          <select name={'answer-' + index} defaultValue={answers?.[index] ?? ''} required>
            <option value="" disabled>{tr(locale, 'Select an answer', 'اختر إجابة')}</option>
            {answerOptions.map((label, index) => <option key={label} value={index + 1}>{tr(locale, label, arabicAnswerOptions[index])}</option>)}
          </select>
        </label>
      ))}
      {state.status && (
        <div className={'form-result' + (state.status === 'saved' ? '' : ' form-error')} role={state.status === 'saved' ? 'status' : 'alert'}>
          {state.status === 'saved' ? tr(locale, 'Your response was saved.', 'تم حفظ إجابتك.')
            : tr(locale, 'Check that every question has an answer and that the survey is open.', 'تأكد من الإجابة عن كل سؤال ومن أن الاستبيان متاح.')}
        </div>
      )}
      <button className="button button-primary" type="submit" disabled={pending}>{pending
        ? tr(locale, 'Saving…', 'جارٍ الحفظ…')
        : answers ? tr(locale, 'Update response', 'تحديث الإجابة') : tr(locale, 'Submit response', 'إرسال الإجابة')}</button>
    </form>
  );
}
