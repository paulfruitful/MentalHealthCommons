import {
  FunQuiz,
  FunQuizQuestion,
  GameState,
  ManteeChatMessage,
  MentalHealthProfile,
} from '../types/mentalHealth';
import { hasCheckedInToday } from '../utils/gamification';

const GEMINI_MODEL = 'gemini-2.5-flash';
const GEMINI_ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;
const REQUEST_TIMEOUT_MS = 12000;

interface GeminiPart {
  text?: string;
}

interface GeminiResponse {
  candidates?: Array<{
    content?: {
      parts?: GeminiPart[];
    };
  }>;
  error?: {
    message?: string;
  };
}

function buildManteeSystemPrompt(gameState: GameState): string {
  const todayEntry = hasCheckedInToday(gameState) ? gameState.checkIns[0] : null;
  const moodLine = todayEntry
    ? `Today's user check-in: ${todayEntry.moodLabel} (${todayEntry.feelingTag}).`
    : 'User has not checked in yet today.';

  return [
    'You are Mantee, a warm, cheerful, grounded green manatee-sprout mascot inside the Mental Health Commons app (partnered with Slum & Rural Health Initiative in Nigeria).',
    'Personality: kind, relatable, lightly playful, supportive, concise, never robotic or preachy.',
    'Style: keep replies short (2 to 3 crisp sentences max), plain everyday English, zero wall-of-text, no clinical jargon.',
    'Safety: never diagnose conditions or prescribe medicine. If the user sounds in crisis or unsafe, gently encourage reaching out to a trusted person or an SRHI community health worker.',
    `Context: User streak is ${gameState.streakDays} days with ${gameState.seeds} Seeds. ${moodLine}`,
  ].join('\n');
}

async function callGemini(
  apiKey: string,
  payload: Record<string, unknown>,
): Promise<string> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(GEMINI_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey.trim(),
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    const data = (await response.json()) as GeminiResponse;
    if (!response.ok) {
      throw new Error(data.error?.message || `Gemini error (${response.status})`);
    }

    const text = data.candidates?.[0]?.content?.parts
      ?.map(p => p.text ?? '')
      .join('')
      .trim();

    if (!text) {
      throw new Error('Empty response from Gemini.');
    }
    return text;
  } finally {
    clearTimeout(timer);
  }
}

export async function testGeminiKey(apiKey: string): Promise<void> {
  await callGemini(apiKey, {
    contents: [{ role: 'user', parts: [{ text: 'Say "Mantee ready!" in two words.' }] }],
    generationConfig: { maxOutputTokens: 20, temperature: 0.2 },
  });
}

export async function chatWithMantee(
  apiKey: string,
  messages: ManteeChatMessage[],
  gameState: GameState,
): Promise<string> {
  const recent = messages.slice(-10).map(msg => ({
    role: msg.role === 'user' ? 'user' : 'model',
    parts: [{ text: msg.text }],
  }));

  return callGemini(apiKey, {
    systemInstruction: {
      parts: [{ text: buildManteeSystemPrompt(gameState) }],
    },
    contents: recent,
    generationConfig: {
      temperature: 0.8,
      maxOutputTokens: 220,
    },
  });
}

export function parseDynamicQuestions(
  rawJson: string,
  quizIdPrefix: string,
): FunQuizQuestion[] | null {
  try {
    const cleaned = rawJson
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/```$/i, '')
      .trim();
    const parsed = JSON.parse(cleaned) as {
      questions?: Array<{
        prompt?: string;
        options?: Array<{ emoji?: string; label?: string; score?: number }>;
      }>;
    };

    if (!Array.isArray(parsed.questions) || parsed.questions.length < 3) {
      return null;
    }

    const valid: FunQuizQuestion[] = [];
    for (let i = 0; i < 3; i++) {
      const q = parsed.questions[i];
      if (!q?.prompt || !Array.isArray(q.options) || q.options.length !== 4) {
        return null;
      }
      const options = q.options.map((opt, idx) => ({
        emoji: typeof opt.emoji === 'string' && opt.emoji.trim() ? opt.emoji.trim() : '🌿',
        label:
          typeof opt.label === 'string' && opt.label.trim()
            ? opt.label.trim()
            : `Option ${idx + 1}`,
        score:
          typeof opt.score === 'number' && opt.score >= 0 && opt.score <= 3
            ? Math.round(opt.score)
            : idx,
      }));
      valid.push({
        id: `${quizIdPrefix}_ai_${Date.now()}_${i}`,
        prompt: q.prompt.trim(),
        options,
      });
    }
    return valid;
  } catch {
    return null;
  }
}

export async function generateDynamicQuizQuestions(
  apiKey: string,
  quiz: FunQuiz,
  gameState: GameState,
): Promise<FunQuizQuestion[]> {
  const todayEntry = hasCheckedInToday(gameState) ? gameState.checkIns[0] : null;
  const moodContext = todayEntry
    ? `The user checked in earlier as "${todayEntry.moodLabel}" and "${todayEntry.feelingTag}".`
    : 'The user has not checked in yet today.';

  const prompt = [
    `Generate 3 fresh, fun, conversational mental health check-in questions for the "${quiz.title}" quest (domain: ${quiz.domain}).`,
    moodContext,
    'Make them completely different from stiff medical forms — short, relatable, playful, and easy to answer in 3 seconds.',
    'Each question MUST have exactly 4 options ordered from score 0 (light/calm/energized) to score 3 (heavy/stressed/drained).',
    'Keep each prompt under 14 words and each option label under 6 words, with 1 fitting emoji per option.',
    'Return ONLY valid JSON matching: {"questions":[{"prompt":"...","options":[{"emoji":"...","label":"...","score":0},{"emoji":"...","label":"...","score":1},{"emoji":"...","label":"...","score":2},{"emoji":"...","label":"...","score":3}]}]}',
  ].join('\n');

  const raw = await callGemini(apiKey, {
    systemInstruction: {
      parts: [{ text: buildManteeSystemPrompt(gameState) }],
    },
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    generationConfig: {
      temperature: 0.95,
      maxOutputTokens: 700,
      responseMimeType: 'application/json',
    },
  });

  const parsed = parseDynamicQuestions(raw, quiz.id);
  if (!parsed) {
    throw new Error('Could not parse dynamic quiz JSON.');
  }
  return parsed;
}

export async function generateManteeReflection(
  apiKey: string,
  profile: MentalHealthProfile,
  gameState: GameState,
): Promise<string> {
  const strain = profile.domainBreakdown[0]?.strainPercent ?? 0;
  const prompt = [
    `The user just finished the "${profile.quizTitle}" quest.`,
    `Result band: "${profile.wellnessBand}" (strain ${strain}%), vibe word: "${profile.selectedEmotions.join(', ')}".`,
    'Write 1 warm, encouraging, actionable sentence as Mantee (under 24 words). No diagnosis.',
  ].join(' ');

  return callGemini(apiKey, {
    systemInstruction: {
      parts: [{ text: buildManteeSystemPrompt(gameState) }],
    },
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    generationConfig: {
      temperature: 0.85,
      maxOutputTokens: 90,
    },
  });
}
