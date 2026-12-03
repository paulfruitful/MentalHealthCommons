export type DomainKey = 'mood' | 'stress' | 'sleep' | 'connection';

export type DailyMoodId = 'sunny' | 'steady' | 'mixed' | 'heavy' | 'stormy';

export interface DailyMoodOption {
  id: DailyMoodId;
  emoji: string;
  label: string;
  strainScore: number; // 0 (bright) to 3 (heavy)
}

export interface DailyCheckInEntry {
  dateKey: string;
  moodId: DailyMoodId;
  moodLabel: string;
  emoji: string;
  feelingTag: string;
  seedsEarned: number;
}

export interface FunQuizOption {
  emoji: string;
  label: string;
  score: number; // 0 (low strain) to 3 (high strain)
}

export interface FunQuizQuestion {
  id: string;
  prompt: string;
  options: FunQuizOption[];
}

export interface FunQuiz {
  id: string;
  title: string;
  subtitle: string;
  emoji: string;
  accent: 'green' | 'yellow';
  durationLabel: string;
  rewardSeeds: number;
  domain: DomainKey;
  questions: FunQuizQuestion[];
}

export interface Badge {
  id: string;
  title: string;
  emoji: string;
  requirementLabel: string;
  isUnlocked: (state: GameState) => boolean;
}

export interface GameState {
  seeds: number;
  streakDays: number;
  lastCheckInDate: string | null;
  checkIns: DailyCheckInEntry[];
  completedQuizIds: string[];
  totalQuizzesCompleted: number;
  soundEnabled: boolean;
}

export interface ConsentPreferences {
  storeLocally: boolean;
  shareAnonymizedWithCommons: boolean;
  allowCommunityResearchAccess: boolean;
  updatedAtIso: string;
}

export type WellnessBand =
  | 'Thriving'
  | 'Steady'
  | 'Light Load'
  | 'Needs Care';

export interface DomainBreakdown {
  domain: DomainKey;
  title: string;
  strainPercent: number;
  statusLabel: string;
}

export interface MentalHealthProfile {
  id: string;
  quizTitle: string;
  createdAtIso: string;
  totalScore: number;
  maxScore: number;
  wellnessBand: WellnessBand;
  summaryHeadline: string;
  manteeTip: string;
  selectedEmotions: string[];
  domainBreakdown: DomainBreakdown[];
  seedsEarned: number;
}

export interface StorageInfo {
  hasStoredProfile: boolean;
  lastUpdatedIso: string | null;
  storageEngine: string;
}

export interface ManteeChatMessage {
  id: string;
  role: 'user' | 'mantee';
  text: string;
  timestampIso: string;
}

