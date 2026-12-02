'use client';

import { useActionState } from 'react';
import { submitSurvey } from './actions';
import { answerOptions, surveyQuestions } from './questions';
import type { SurveyPhase } from './questions';

export function SurveyForm({ phase, answers }: { phase: SurveyPhase; answers: [number, number, number] | null }) {
  const [state, action, pending] = useActionState(submitSurvey, {});
  return (
    <form action={action} className="form-stack">
      <input type="hidden" name="phase" value={phase} />
      {surveyQuestions.map((question, index) => (
        <label key={question} className="form-field">
          {question}
          <select name={'answer-' + index} defaultValue={answers?.[index] ?? ''} required>
            <option value="" disabled>Select an answer</option>
            {answerOptions.map((label, value) => <option key={label} value={value + 1}>{label}</option>)}
          </select>
        </label>
      ))}
      {state.message && <div className={'form-result' + (state.ok ? '' : ' form-error')} role={state.ok ? 'status' : 'alert'}>{state.message}</div>}
      <button className="button button-primary" type="submit" disabled={pending}>{pending ? 'Saving…' : answers ? 'Update response' : 'Submit response'}</button>
    </form>
  );
}
