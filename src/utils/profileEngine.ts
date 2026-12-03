import {
  DomainBreakdown,
  DomainKey,
  FunQuiz,
  MentalHealthProfile,
  WellnessBand,
} from '../types/mentalHealth';

const DOMAIN_META: Record<DomainKey, string> = {
  mood: 'Mood & Energy',
  stress: 'Calm & Stress',
  sleep: 'Sleep & Rest',
  connection: 'Circle & Support',
};

function getStatusLabel(strainPercent: number): string {
  if (strainPercent <= 25) {
    return 'Steady';
  }
  if (strainPercent <= 55) {
    return 'Mild load';
  }
  if (strainPercent <= 75) {
    return 'Elevated';
  }
  return 'Needs care';
}

function getWellnessBand(totalScore: number, maxScore: number): WellnessBand {
  const ratio = maxScore === 0 ? 0 : totalScore / maxScore;
  if (ratio <= 0.25) {
    return 'Thriving';
  }
  if (ratio <= 0.5) {
    return 'Steady';
  }
  if (ratio <= 0.75) {
    return 'Light Load';
  }
  return 'Needs Care';
}

function getBandCopy(band: WellnessBand): { headline: string; tip: string } {
  switch (band) {
    case 'Thriving':
      return {
        headline: 'You are feeling bright and grounded right now.',
        tip: 'Mantee says: Save a drop of this good energy — share a kind word or enjoy something you love.',
      };
    case 'Steady':
      return {
        headline: 'You are holding a steady balance today.',
        tip: 'Mantee says: Take a slow breath and drink a glass of water before your next task.',
      };
    case 'Light Load':
      return {
        headline: 'You are carrying some noticeable weight today.',
        tip: 'Mantee says: Go easy on yourself. Five quiet minutes or texting someone you trust helps.',
      };
    case 'Needs Care':
      return {
        headline: 'Today feels heavy — you deserve gentle support.',
        tip: 'Mantee says: Please don’t carry this solo. Reach out to a friend or an SRHI health worker.',
      };
  }
}

export function compileQuizProfile(
  quiz: FunQuiz,
  answers: Record<string, number>,
  selectedEmotions: string[],
  seedsEarned: number,
): MentalHealthProfile {
  let totalScore = 0;
  const maxScore = quiz.questions.length * 3;

  for (const q of quiz.questions) {
    totalScore += answers[q.id] ?? 0;
  }

  const strainPercent =
    maxScore === 0 ? 0 : Math.round((totalScore / maxScore) * 100);
  const wellnessBand = getWellnessBand(totalScore, maxScore);
  const { headline, tip } = getBandCopy(wellnessBand);

  const domainBreakdown: DomainBreakdown[] = [
    {
      domain: quiz.domain,
      title: DOMAIN_META[quiz.domain],
      strainPercent,
      statusLabel: getStatusLabel(strainPercent),
    },
  ];

  return {
    id: `profile_${Date.now()}`,
    quizTitle: quiz.title,
    createdAtIso: new Date().toISOString(),
    totalScore,
    maxScore,
    wellnessBand,
    summaryHeadline: headline,
    manteeTip: tip,
    selectedEmotions,
    domainBreakdown,
    seedsEarned,
  };
}

export function buildAnonymizedCommonsPayload(profile: MentalHealthProfile) {
  return {
    schemaVersion: '1.1',
    anonymized: true,
    quizTitle: profile.quizTitle,
    wellnessBand: profile.wellnessBand,
    emotionLabels: profile.selectedEmotions,
    domainStrainPercentages: profile.domainBreakdown.reduce<Record<string, number>>(
      (acc, item) => {
        acc[item.domain] = item.strainPercent;
        return acc;
      },
      {},
    ),
    governance: {
      steward: 'SRHI Community Data Stewards',
      purpose: 'Community-governed mental health insights',
    },
  };
}
