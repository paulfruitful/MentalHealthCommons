import { DAILY_MOODS, FUN_QUIZZES } from '../src/data/surveyData';
import {
  applyDailyCheckIn,
  applyQuizCompletion,
  DEFAULT_GAME_STATE,
  getUnlockedBadges,
  hasCheckedInToday,
} from '../src/utils/gamification';
import {
  buildAnonymizedCommonsPayload,
  compileQuizProfile,
} from '../src/utils/profileEngine';
import { parseDynamicQuestions } from '../src/services/geminiAgent';

describe('compileQuizProfile', () => {
  it('compiles a Thriving profile when all scores are 0', () => {
    const quiz = FUN_QUIZZES[0];
    const profile = compileQuizProfile(
      quiz,
      { eb_1: 0, eb_2: 0, eb_3: 0 },
      ['Peaceful'],
      40,
    );

    expect(profile.totalScore).toBe(0);
    expect(profile.maxScore).toBe(9);
    expect(profile.wellnessBand).toBe('Thriving');
    expect(profile.seedsEarned).toBe(40);
    expect(profile.domainBreakdown).toHaveLength(1);
  });

  it('compiles Needs Care when all scores are 3', () => {
    const quiz = FUN_QUIZZES[1];
    const profile = compileQuizProfile(
      quiz,
      { mw_1: 3, mw_2: 3, mw_3: 3 },
      ['Anxious'],
      30,
    );

    expect(profile.totalScore).toBe(9);
    expect(profile.wellnessBand).toBe('Needs Care');
    expect(profile.domainBreakdown[0].strainPercent).toBe(100);
  });

  it('builds an anonymized commons payload without personal identifiers', () => {
    const quiz = FUN_QUIZZES[2];
    const profile = compileQuizProfile(
      quiz,
      { sq_1: 1, sq_2: 2, sq_3: 1 },
      ['Tired'],
      40,
    );
    const payload = buildAnonymizedCommonsPayload(profile);

    expect(payload.anonymized).toBe(true);
    expect(payload.quizTitle).toBe(quiz.title);
    expect(payload.emotionLabels).toEqual(['Tired']);
    expect((payload as Record<string, unknown>).id).toBeUndefined();
  });
});

describe('gamification engine', () => {
  it('awards +25 Seeds and increments streak across consecutive days', () => {
    const day1 = new Date(2026, 11, 1);
    const day2 = new Date(2026, 11, 2);

    const first = applyDailyCheckIn(
      DEFAULT_GAME_STATE,
      DAILY_MOODS[0],
      'Hopeful',
      day1,
    );
    expect(first.seedsAwarded).toBe(25);
    expect(first.nextState.streakDays).toBe(1);
    expect(hasCheckedInToday(first.nextState, day1)).toBe(true);

    const second = applyDailyCheckIn(
      first.nextState,
      DAILY_MOODS[1],
      'Peaceful',
      day2,
    );
    expect(second.seedsAwarded).toBe(25);
    expect(second.nextState.streakDays).toBe(2);
    expect(second.nextState.seeds).toBe(50);
    expect(getUnlockedBadges(second.nextState).map(b => b.id)).toContain(
      'first-sprout',
    );
  });

  it('awards quiz reward plus first-time bonus', () => {
    const firstRun = applyQuizCompletion(DEFAULT_GAME_STATE, FUN_QUIZZES[0]);
    expect(firstRun.seedsAwarded).toBe(40); // 30 + 10 first-time bonus
    expect(firstRun.nextState.completedQuizIds).toEqual([FUN_QUIZZES[0].id]);

    const secondRun = applyQuizCompletion(firstRun.nextState, FUN_QUIZZES[0]);
    expect(secondRun.seedsAwarded).toBe(30);
    expect(secondRun.nextState.totalQuizzesCompleted).toBe(2);
  });
});

describe('geminiAgent parser', () => {
  it('parses valid dynamic Gemini quiz JSON and strips markdown fences', () => {
    const sample =
      '```json\n{"questions":[{"prompt":"Q1?","options":[{"emoji":"☀️","label":"Great","score":0},{"emoji":"🙂","label":"Okay","score":1},{"emoji":"😕","label":"Low","score":2},{"emoji":"🌧️","label":"Heavy","score":3}]},{"prompt":"Q2?","options":[{"emoji":"☀️","label":"Great","score":0},{"emoji":"🙂","label":"Okay","score":1},{"emoji":"😕","label":"Low","score":2},{"emoji":"🌧️","label":"Heavy","score":3}]},{"prompt":"Q3?","options":[{"emoji":"☀️","label":"Great","score":0},{"emoji":"🙂","label":"Okay","score":1},{"emoji":"😕","label":"Low","score":2},{"emoji":"🌧️","label":"Heavy","score":3}]}]}\n```';
    const parsed = parseDynamicQuestions(sample, 'energy-battery');
    expect(parsed).not.toBeNull();
    expect(parsed).toHaveLength(3);
    expect(parsed?.[0].prompt).toBe('Q1?');
    expect(parsed?.[0].options[3].score).toBe(3);
  });

  it('returns null for malformed JSON', () => {
    expect(parseDynamicQuestions('not json', 'test')).toBeNull();
  });
});
