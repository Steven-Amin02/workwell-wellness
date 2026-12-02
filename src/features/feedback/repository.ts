import 'server-only';
import { createHash } from 'node:crypto';
import { getCampaignOverview } from '@/features/campaign/data';
import { demoEnabled } from '@/server/auth';
import { db } from '@/server/db';
import { surveyQuestions } from './questions';
import type { SurveyPhase } from './questions';

db.exec(`
  CREATE TABLE IF NOT EXISTS feedback_answers (
    campaign_key TEXT NOT NULL,
    participant_key TEXT NOT NULL,
    phase TEXT NOT NULL CHECK(phase IN ('baseline','followup')),
    score_movement INTEGER NOT NULL CHECK(score_movement BETWEEN 1 AND 5),
    score_nutrition INTEGER NOT NULL CHECK(score_nutrition BETWEEN 1 AND 5),
    score_stress INTEGER NOT NULL CHECK(score_stress BETWEEN 1 AND 5),
    is_demo INTEGER NOT NULL,
    updated_at TEXT NOT NULL,
    PRIMARY KEY(campaign_key, participant_key, phase)
  )
`);

type Scores = [number, number, number];
type Row = { participant_key: string; phase: SurveyPhase; score_movement: number; score_nutrition: number; score_stress: number };
const asScores = (row: Row): Scores => [row.score_movement, row.score_nutrition, row.score_stress];

function context(now = new Date()) {
  const campaign = getCampaignOverview(undefined, now);
  const day = new Intl.DateTimeFormat('en-CA', {
    timeZone: campaign.timeZone, year: 'numeric', month: '2-digit', day: '2-digit',
  }).format(now);
  const followupEnd = new Date(campaign.endDate + 'T00:00:00Z');
  followupEnd.setUTCDate(followupEnd.getUTCDate() + 6);
  return {
    key: campaign.startDate + '|' + campaign.timeZone,
    baselineOpen: campaign.state === 'upcoming',
    followupOpen: campaign.state === 'ended' && day <= followupEnd.toISOString().slice(0, 10),
  };
}

function participantKey(userId: string, campaignKey: string) {
  return createHash('sha256').update(userId + '|' + campaignKey).digest('hex');
}

function allowsSubmission(phase: SurveyPhase, scope: ReturnType<typeof context>, userId: string) {
  if (demoEnabled && userId.startsWith('demo-')) return true;
  return phase === 'baseline' ? scope.baselineOpen : scope.followupOpen;
}

export function employeeSurveys(userId: string) {
  const scope = context();
  const rows = db.prepare('SELECT * FROM feedback_answers WHERE campaign_key = ? AND participant_key = ?')
    .all(scope.key, participantKey(userId, scope.key)) as Row[];
  return (['baseline', 'followup'] as const).map(phase => {
    const existing = rows.find(row => row.phase === phase);
    return { phase, open: allowsSubmission(phase, scope, userId), answers: existing ? asScores(existing) : null };
  });
}

export function saveResponses(userId: string, phase: SurveyPhase, answers: number[]) {
  const scope = context();
  if (!allowsSubmission(phase, scope, userId) || answers.length !== surveyQuestions.length
    || !answers.every(value => Number.isInteger(value) && value >= 1 && value <= 5)) return false;
  db.prepare(`INSERT INTO feedback_answers VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(campaign_key, participant_key, phase) DO UPDATE SET
      score_movement = excluded.score_movement, score_nutrition = excluded.score_nutrition,
      score_stress = excluded.score_stress, updated_at = excluded.updated_at`)
    .run(scope.key, participantKey(userId, scope.key), phase, answers[0], answers[1], answers[2],
      userId.startsWith('demo-') ? 1 : 0, new Date().toISOString());
  return true;
}

function averages(rows: Scores[]) {
  const visible = rows.length > 0 && (rows.length >= 5 || demoEnabled);
  return surveyQuestions.map((_, index) => visible
    ? Math.round(rows.reduce((sum, row) => sum + row[index], 0) * 100 / rows.length) / 100
    : null);
}

export function getSurveySummary() {
  const rows = db.prepare('SELECT * FROM feedback_answers WHERE campaign_key = ? AND (is_demo = 0 OR ? = 1)')
    .all(context().key, demoEnabled ? 1 : 0) as Row[];
  const baseline = rows.filter(row => row.phase === 'baseline');
  const followup = rows.filter(row => row.phase === 'followup');
  const beforeById = new Map(baseline.map(row => [row.participant_key, row]));
  const pairs = followup.flatMap(row => {
    const before = beforeById.get(row.participant_key);
    return before ? [asScores(row).map((value, index) => value - asScores(before)[index]) as Scores] : [];
  });
  return {
    baseline: { responses: baseline.length, averages: averages(baseline.map(asScores)) },
    followup: { responses: followup.length, averages: averages(followup.map(asScores)) },
    matched: { responses: pairs.length, deltas: averages(pairs) },
  };
}
