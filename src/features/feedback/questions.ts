export const surveyQuestions = [
  'I make time for movement breaks during my workday.',
  'I make space for regular meals and drinks during my workday.',
  'I feel able to manage everyday work stress.',
] as const;

export const answerOptions = ['Strongly disagree', 'Disagree', 'Neutral', 'Agree', 'Strongly agree'] as const;
export const surveyPhases = ['baseline', 'followup'] as const;
export type SurveyPhase = typeof surveyPhases[number];
