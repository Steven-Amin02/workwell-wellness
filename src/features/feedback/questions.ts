export const surveyQuestions = [
  'I make time for movement breaks during my workday.',
  'I make space for regular meals and drinks during my workday.',
  'I feel able to manage everyday work stress.',
] as const;

export const answerOptions = ['Strongly disagree', 'Disagree', 'Neutral', 'Agree', 'Strongly agree'] as const;
export const arabicSurveyQuestions = [
  'أخصّص وقتًا لاستراحات الحركة أثناء يوم العمل.',
  'أخصّص وقتًا لتناول الوجبات وشرب السوائل بانتظام أثناء يوم العمل.',
  'أشعر بأنني قادر على التعامل مع ضغوط العمل اليومية.',
] as const;
export const arabicAnswerOptions = ['لا أوافق بشدة', 'لا أوافق', 'محايد', 'أوافق', 'أوافق بشدة'] as const;
export const surveyPhases = ['baseline', 'followup'] as const;
export type SurveyPhase = typeof surveyPhases[number];
