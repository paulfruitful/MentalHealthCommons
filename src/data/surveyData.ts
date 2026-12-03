import { DailyMoodOption, FunQuiz } from '../types/mentalHealth';

export const DAILY_MOODS: DailyMoodOption[] = [
  { id: 'sunny', emoji: '☀️', label: 'Bright', strainScore: 0 },
  { id: 'steady', emoji: '🌿', label: 'Steady', strainScore: 1 },
  { id: 'mixed', emoji: '🌤️', label: 'Mixed', strainScore: 1 },
  { id: 'heavy', emoji: '🌧️', label: 'Heavy', strainScore: 2 },
  { id: 'stormy', emoji: '⚡', label: 'Overloaded', strainScore: 3 },
];

export const QUICK_VIBE_TAGS = [
  'Peaceful',
  'Hopeful',
  'Focused',
  'Tired',
  'Anxious',
  'Grateful',
];

export const FUN_QUIZZES: FunQuiz[] = [
  {
    id: 'energy-battery',
    title: 'Energy Battery',
    subtitle: '3 taps · Check your spark',
    emoji: '⚡',
    accent: 'yellow',
    durationLabel: '20 sec',
    rewardSeeds: 30,
    domain: 'mood',
    questions: [
      {
        id: 'eb_1',
        prompt: 'What is your battery level right now?',
        options: [
          { emoji: '🔋', label: 'Full & ready to go', score: 0 },
          { emoji: '🪫', label: 'Halfway, pacing myself', score: 1 },
          { emoji: '😴', label: 'Running low today', score: 2 },
          { emoji: '🔌', label: 'Need an immediate recharge', score: 3 },
        ],
      },
      {
        id: 'eb_2',
        prompt: 'How excited do you feel about small things today?',
        options: [
          { emoji: '✨', label: 'Looking forward to stuff', score: 0 },
          { emoji: '🙂', label: 'Doing okay overall', score: 1 },
          { emoji: '😐', label: 'Kind of flat or meh', score: 2 },
          { emoji: '🌫️', label: 'Hard to enjoy much lately', score: 3 },
        ],
      },
      {
        id: 'eb_3',
        prompt: 'What kind of pace fits your mind right now?',
        options: [
          { emoji: '🏃', label: 'Active & playful', score: 0 },
          { emoji: '🚶', label: 'Calm, steady walk', score: 1 },
          { emoji: '🪑', label: 'Slow & quiet rest', score: 2 },
          { emoji: '🛏️', label: 'Pause everything & breathe', score: 3 },
        ],
      },
    ],
  },
  {
    id: 'mind-weather',
    title: 'Mind Weather',
    subtitle: '3 taps · Spot stress early',
    emoji: '🌤️',
    accent: 'green',
    durationLabel: '20 sec',
    rewardSeeds: 30,
    domain: 'stress',
    questions: [
      {
        id: 'mw_1',
        prompt: 'If your thoughts were weather today, what would they be?',
        options: [
          { emoji: '☀️', label: 'Clear & sunny skies', score: 0 },
          { emoji: '⛅', label: 'Light passing clouds', score: 1 },
          { emoji: '🌬️', label: 'Gusty & restless', score: 2 },
          { emoji: '⛈️', label: 'Loud storm overhead', score: 3 },
        ],
      },
      {
        id: 'mw_2',
        prompt: 'How easy is it to put worries down today?',
        options: [
          { emoji: '🍃', label: 'Very easy to let go', score: 0 },
          { emoji: '🤏', label: 'Takes a moment, then okay', score: 1 },
          { emoji: '🌀', label: 'They keep looping back', score: 2 },
          { emoji: '🔒', label: 'Feels stuck on repeat', score: 3 },
        ],
      },
      {
        id: 'mw_3',
        prompt: 'How do your shoulders & jaw feel right now?',
        options: [
          { emoji: '😌', label: 'Soft & relaxed', score: 0 },
          { emoji: '🙂', label: 'Mostly loose', score: 1 },
          { emoji: '😬', label: 'A bit tight', score: 2 },
          { emoji: '🪨', label: 'Very tense', score: 3 },
        ],
      },
    ],
  },
  {
    id: 'sleep-quest',
    title: 'Sleep & Recharge',
    subtitle: '3 taps · Nightly rest check',
    emoji: '🌙',
    accent: 'yellow',
    durationLabel: '20 sec',
    rewardSeeds: 30,
    domain: 'sleep',
    questions: [
      {
        id: 'sq_1',
        prompt: 'How did you wake up this morning?',
        options: [
          { emoji: '🌅', label: 'Fresh & rested', score: 0 },
          { emoji: '☕', label: 'Slow start, then fine', score: 1 },
          { emoji: '🥱', label: 'Still groggy', score: 2 },
          { emoji: '😵', label: 'Barely slept at all', score: 3 },
        ],
      },
      {
        id: 'sq_2',
        prompt: 'How easy has falling asleep been this week?',
        options: [
          { emoji: '🛌', label: 'Out like a light', score: 0 },
          { emoji: '📖', label: 'Needed a little wind-down', score: 1 },
          { emoji: '📱', label: 'Tossed & turned a bit', score: 2 },
          { emoji: '🦉', label: 'Wide awake past midnight', score: 3 },
        ],
      },
      {
        id: 'sq_3',
        prompt: 'How clear is your focus today?',
        options: [
          { emoji: '🎯', label: 'Sharp & clear', score: 0 },
          { emoji: '🧩', label: 'Good enough for tasks', score: 1 },
          { emoji: '🫧', label: 'A little foggy', score: 2 },
          { emoji: '🌫️', label: 'Hard to concentrate', score: 3 },
        ],
      },
    ],
  },
  {
    id: 'circle-check',
    title: 'Circle & Support',
    subtitle: '3 taps · Connection check',
    emoji: '🤝',
    accent: 'green',
    durationLabel: '20 sec',
    rewardSeeds: 30,
    domain: 'connection',
    questions: [
      {
        id: 'cc_1',
        prompt: 'How connected do you feel to people around you?',
        options: [
          { emoji: '💛', label: 'Warm & supported', score: 0 },
          { emoji: '👋', label: 'In touch with a few folks', score: 1 },
          { emoji: '🏝️', label: 'A bit distant lately', score: 2 },
          { emoji: '🫧', label: 'Feeling pretty alone', score: 3 },
        ],
      },
      {
        id: 'cc_2',
        prompt: 'If today got tough, is there someone you could text or call?',
        options: [
          { emoji: '📞', label: 'Yes, right away', score: 0 },
          { emoji: '💬', label: 'Probably one person', score: 1 },
          { emoji: '🤔', label: 'Not sure who to bother', score: 2 },
          { emoji: '🚪', label: 'No one comes to mind', score: 3 },
        ],
      },
      {
        id: 'cc_3',
        prompt: 'How did your last real chat with someone feel?',
        options: [
          { emoji: '😊', label: 'Uplifting & easy', score: 0 },
          { emoji: '🙂', label: 'Good & normal', score: 1 },
          { emoji: '😮‍💨', label: 'Draining', score: 2 },
          { emoji: '🤐', label: 'Haven’t really talked much', score: 3 },
        ],
      },
    ],
  },
  {
    id: 'calm-reset',
    title: 'Calm Reset',
    subtitle: '3 taps · Quick self-check',
    emoji: '🌿',
    accent: 'yellow',
    durationLabel: '25 sec',
    rewardSeeds: 35,
    domain: 'stress',
    questions: [
      {
        id: 'cr_1',
        prompt: 'How fast does today feel?',
        options: [
          { emoji: '🐢', label: 'Nice & manageable', score: 0 },
          { emoji: '🚶', label: 'Busy, keeping up', score: 1 },
          { emoji: '🏃', label: 'Rushed & stretched', score: 2 },
          { emoji: '🌪️', label: 'Spinning too fast', score: 3 },
        ],
      },
      {
        id: 'cr_2',
        prompt: 'Did you get 5 quiet minutes just for yourself today?',
        options: [
          { emoji: '🍵', label: 'Yes, felt great', score: 0 },
          { emoji: '⏱️', label: 'Just a tiny moment', score: 1 },
          { emoji: '😅', label: 'Not yet today', score: 2 },
          { emoji: '🚫', label: 'Haven’t had space all week', score: 3 },
        ],
      },
      {
        id: 'cr_3',
        prompt: 'Pick one tiny kindness for yourself tonight:',
        options: [
          { emoji: '💧', label: 'Water & early rest', score: 0 },
          { emoji: '🎵', label: 'Favorite song & stretch', score: 1 },
          { emoji: '🗣️', label: 'Voice note to a friend', score: 2 },
          { emoji: '🫂', label: 'Ask SRHI / someone for support', score: 3 },
        ],
      },
    ],
  },
];
