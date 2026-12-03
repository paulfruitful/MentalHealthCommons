import { Badge, DailyMoodOption, FunQuiz, GameState } from '../types/mentalHealth';

export const DEFAULT_GAME_STATE: GameState = {
  seeds: 0,
  streakDays: 0,
  lastCheckInDate: null,
  checkIns: [],
  completedQuizIds: [],
  totalQuizzesCompleted: 0,
  soundEnabled: true,
};

export const BADGES: Badge[] = [
  {
    id: 'first-sprout',
    title: 'First Sprout',
    emoji: '🌱',
    requirementLabel: '1st check-in',
    isUnlocked: s => s.checkIns.length >= 1,
  },
  {
    id: 'streak-3',
    title: '3-Day Spark',
    emoji: '🔥',
    requirementLabel: '3-day streak',
    isUnlocked: s => s.streakDays >= 3,
  },
  {
    id: 'quiz-explorer',
    title: 'Quiz Explorer',
    emoji: '🧭',
    requirementLabel: '3 quizzes done',
    isUnlocked: s => s.completedQuizIds.length >= 3,
  },
  {
    id: 'seed-collector',
    title: 'Seed Keeper',
    emoji: '⭐',
    requirementLabel: '100+ Seeds',
    isUnlocked: s => s.seeds >= 100,
  },
  {
    id: 'commons-ally',
    title: 'All 5 Quests',
    emoji: '🛡️',
    requirementLabel: 'Finish all 5',
    isUnlocked: s => s.completedQuizIds.length >= 5,
  },
];

export function getDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getYesterdayKey(date = new Date()): string {
  const prev = new Date(date);
  prev.setDate(prev.getDate() - 1);
  return getDateKey(prev);
}

export function hasCheckedInToday(state: GameState, now = new Date()): boolean {
  return state.lastCheckInDate === getDateKey(now);
}

export function applyDailyCheckIn(
  state: GameState,
  mood: DailyMoodOption,
  feelingTag: string,
  now = new Date(),
): { nextState: GameState; seedsAwarded: number } {
  const todayKey = getDateKey(now);
  const yesterdayKey = getYesterdayKey(now);
  const alreadyToday = state.lastCheckInDate === todayKey;

  const seedsAwarded = alreadyToday ? 5 : 25;
  let nextStreak = state.streakDays;
  if (!alreadyToday) {
    nextStreak = state.lastCheckInDate === yesterdayKey ? state.streakDays + 1 : 1;
  }

  const entry = {
    dateKey: todayKey,
    moodId: mood.id,
    moodLabel: mood.label,
    emoji: mood.emoji,
    feelingTag,
    seedsEarned: seedsAwarded,
  };

  const filtered = state.checkIns.filter(c => c.dateKey !== todayKey);

  return {
    seedsAwarded,
    nextState: {
      ...state,
      seeds: state.seeds + seedsAwarded,
      streakDays: nextStreak,
      lastCheckInDate: todayKey,
      checkIns: [entry, ...filtered].slice(0, 30),
    },
  };
}

export function applyQuizCompletion(
  state: GameState,
  quiz: FunQuiz,
): { nextState: GameState; seedsAwarded: number } {
  const isFirstTime = !state.completedQuizIds.includes(quiz.id);
  const seedsAwarded = quiz.rewardSeeds + (isFirstTime ? 10 : 0);

  return {
    seedsAwarded,
    nextState: {
      ...state,
      seeds: state.seeds + seedsAwarded,
      completedQuizIds: isFirstTime
        ? [...state.completedQuizIds, quiz.id]
        : state.completedQuizIds,
      totalQuizzesCompleted: state.totalQuizzesCompleted + 1,
    },
  };
}

export function getUnlockedBadges(state: GameState): Badge[] {
  return BADGES.filter(b => b.isUnlocked(state));
}

export function getManteeMessage(state: GameState, now = new Date()): string {
  if (!hasCheckedInToday(state, now)) {
    return 'Hey friend! Tap your mood below for +25 Seeds today.';
  }
  if (state.streakDays >= 3) {
    return `${state.streakDays} days strong! Pick a 20-sec quest to keep growing.`;
  }
  return 'Nice check-in today! Try a quick mini-quiz whenever you like.';
}
