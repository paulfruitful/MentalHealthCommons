import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { QUICK_VIBE_TAGS } from '../data/surveyData';
import { SoundFX } from '../native/SoundFX';
import { generateDynamicQuizQuestions } from '../services/geminiAgent';
import { COLORS, RADII, SPACING } from '../theme/colors';
import { FunQuiz, FunQuizQuestion, GameState } from '../types/mentalHealth';

interface QuizScreenProps {
  quiz: FunQuiz;
  apiKey: string | null;
  gameState: GameState;
  onCancel: () => void;
  onComplete: (
    quiz: FunQuiz,
    answers: Record<string, number>,
    selectedEmotions: string[],
  ) => void;
}

export function QuizScreen({
  quiz,
  apiKey,
  gameState,
  onCancel,
  onComplete,
}: QuizScreenProps) {
  const [questions, setQuestions] = useState<FunQuizQuestion[]>(quiz.questions);
  const [loadingAI, setLoadingAI] = useState(Boolean(apiKey));
  const [isDynamicAI, setIsDynamicAI] = useState(false);

  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const loadQuestions = useCallback(async () => {
    if (!apiKey) {
      setQuestions(quiz.questions);
      setIsDynamicAI(false);
      setLoadingAI(false);
      return;
    }
    setLoadingAI(true);
    setStepIndex(0);
    setAnswers({});
    try {
      const fresh = await generateDynamicQuizQuestions(apiKey, quiz, gameState);
      setQuestions(fresh);
      setIsDynamicAI(true);
    } catch {
      setQuestions(quiz.questions);
      setIsDynamicAI(false);
    } finally {
      setLoadingAI(false);
    }
  }, [apiKey, gameState, quiz]);

  useEffect(() => {
    void loadQuestions();
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [loadQuestions]);

  const totalSteps = questions.length + 1;
  const isVibeStep = stepIndex === questions.length;
  const currentQuestion = !isVibeStep ? questions[stepIndex] : null;
  const progressPercent = Math.round(((stepIndex + 1) / totalSteps) * 100);

  const handleOptionPress = (score: number) => {
    if (!currentQuestion) {
      return;
    }
    SoundFX.playOptionSelect();
    const updated = { ...answers, [currentQuestion.id]: score };
    setAnswers(updated);

    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
    timerRef.current = setTimeout(() => {
      setStepIndex(prev => prev + 1);
    }, 180);
  };

  const handleVibePress = (vibe: string) => {
    SoundFX.playReward();
    onComplete({ ...quiz, questions }, answers, [vibe]);
  };

  const handleBack = () => {
    SoundFX.playTap();
    if (stepIndex === 0) {
      onCancel();
      return;
    }
    setStepIndex(prev => prev - 1);
  };

  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={handleBack}
          style={styles.backPill}
          accessibilityRole="button">
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>

        <View style={styles.titleWrap}>
          <Text style={styles.headerTitle}>
            {quiz.emoji} {quiz.title}
          </Text>
          {isDynamicAI ? (
            <Text style={styles.aiTag}>✨ Fresh by Mantee</Text>
          ) : null}
        </View>

        {apiKey && !loadingAI ? (
          <TouchableOpacity
            style={styles.stepPill}
            onPress={() => {
              SoundFX.playTap();
              void loadQuestions();
            }}
            accessibilityRole="button"
            accessibilityLabel="Generate fresh questions">
            <Text style={styles.stepText}>↻ {stepIndex + 1}/{totalSteps}</Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.stepPill}>
            <Text style={styles.stepText}>
              {stepIndex + 1}/{totalSteps}
            </Text>
          </View>
        )}
      </View>

      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: `${progressPercent}%` }]} />
      </View>

      {loadingAI ? (
        <View style={styles.loadingWrap}>
          <View style={styles.loadingAvatar}>
            <Image
              source={require('../assets/mantee.png')}
              style={styles.manteeImg}
              resizeMode="contain"
            />
          </View>
          <ActivityIndicator size="large" color={COLORS.primaryGreen} />
          <Text style={styles.loadingText}>
            Mantee is creating fresh questions for you...
          </Text>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}>
          <View style={styles.manteePromptRow}>
            <View style={styles.manteeMini}>
              <Image
                source={require('../assets/mantee.png')}
                style={styles.manteeImg}
                resizeMode="contain"
              />
            </View>
            <Text style={styles.prompt}>
              {isVibeStep
                ? 'One last tap — pick your vibe word right now:'
                : currentQuestion?.prompt}
            </Text>
          </View>

          {!isVibeStep && currentQuestion ? (
            <View style={styles.optionsList}>
              {currentQuestion.options.map(option => {
                const selected = answers[currentQuestion.id] === option.score;
                return (
                  <TouchableOpacity
                    key={option.label}
                    style={[
                      styles.optionCard,
                      selected && styles.optionCardSelected,
                    ]}
                    onPress={() => handleOptionPress(option.score)}
                    accessibilityRole="button">
                    <Text style={styles.optionEmoji}>{option.emoji}</Text>
                    <Text
                      style={[
                        styles.optionLabel,
                        selected && styles.optionLabelSelected,
                      ]}>
                      {option.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          ) : (
            <View style={styles.vibeGrid}>
              {QUICK_VIBE_TAGS.map(vibe => (
                <TouchableOpacity
                  key={vibe}
                  style={styles.vibeCard}
                  onPress={() => handleVibePress(vibe)}
                  accessibilityRole="button">
                  <Text style={styles.vibeText}>{vibe}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.surface,
  },
  header: {
    backgroundColor: COLORS.primaryGreen,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backPill: {
    backgroundColor: COLORS.darkGreen,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADII.pill,
  },
  backText: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: '700',
  },
  titleWrap: {
    alignItems: 'center',
  },
  headerTitle: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '800',
  },
  aiTag: {
    color: COLORS.brightYellow,
    fontSize: 10,
    fontWeight: '800',
  },
  stepPill: {
    backgroundColor: COLORS.brightYellow,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADII.pill,
  },
  stepText: {
    color: COLORS.textPrimary,
    fontSize: 12,
    fontWeight: '800',
  },
  progressTrack: {
    height: 6,
    backgroundColor: COLORS.softGreen,
    width: '100%',
  },
  progressFill: {
    height: 6,
    backgroundColor: COLORS.warmYellow,
  },
  loadingWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.xl,
    gap: SPACING.md,
  },
  loadingAvatar: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: COLORS.white,
    borderWidth: 2,
    borderColor: COLORS.brightYellow,
    padding: 8,
  },
  loadingText: {
    color: COLORS.textPrimary,
    fontSize: 15,
    fontWeight: '700',
    textAlign: 'center',
  },
  content: {
    padding: SPACING.lg,
    paddingBottom: SPACING.xl * 2,
  },
  manteePromptRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    marginBottom: SPACING.lg,
  },
  manteeMini: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: COLORS.white,
    borderWidth: 2,
    borderColor: COLORS.brightYellow,
    padding: 4,
  },
  manteeImg: {
    width: '100%',
    height: '100%',
  },
  prompt: {
    flex: 1,
    color: COLORS.textPrimary,
    fontSize: 20,
    fontWeight: '800',
    lineHeight: 27,
  },
  optionsList: {
    gap: SPACING.sm,
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderColor: COLORS.borderNeutral,
    borderWidth: 1.5,
    borderRadius: RADII.md,
    paddingVertical: 16,
    paddingHorizontal: SPACING.md,
  },
  optionCardSelected: {
    backgroundColor: COLORS.softGreen,
    borderColor: COLORS.primaryGreen,
  },
  optionEmoji: {
    fontSize: 26,
    marginRight: SPACING.md,
  },
  optionLabel: {
    flex: 1,
    color: COLORS.textPrimary,
    fontSize: 16,
    fontWeight: '700',
  },
  optionLabelSelected: {
    color: COLORS.darkGreen,
  },
  vibeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  vibeCard: {
    width: '48%',
    backgroundColor: COLORS.softYellow,
    borderColor: COLORS.warmYellow,
    borderWidth: 1.5,
    borderRadius: RADII.md,
    paddingVertical: 18,
    alignItems: 'center',
  },
  vibeText: {
    color: COLORS.textPrimary,
    fontSize: 16,
    fontWeight: '800',
  },
});
