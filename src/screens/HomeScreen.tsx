import React, { useState } from 'react';
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { DAILY_MOODS, FUN_QUIZZES, QUICK_VIBE_TAGS } from '../data/surveyData';
import { SoundFX } from '../native/SoundFX';
import { COLORS, RADII, SPACING } from '../theme/colors';
import {
  DailyMoodOption,
  FunQuiz,
  GameState,
} from '../types/mentalHealth';
import {
  getManteeMessage,
  hasCheckedInToday,
} from '../utils/gamification';

interface HomeScreenProps {
  gameState: GameState;
  hasGeminiKey: boolean;
  onToggleSound: () => void;
  onDailyCheckIn: (mood: DailyMoodOption, feelingTag: string) => void;
  onStartQuiz: (quiz: FunQuiz) => void;
  onOpenRewards: () => void;
  onOpenGovernance: () => void;
  onOpenManteeTalk: () => void;
}

export function HomeScreen({
  gameState,
  hasGeminiKey,
  onToggleSound,
  onDailyCheckIn,
  onStartQuiz,
  onOpenRewards,
  onOpenGovernance,
  onOpenManteeTalk,
}: HomeScreenProps) {
  const [pendingMood, setPendingMood] = useState<DailyMoodOption | null>(null);
  const [justAwarded, setJustAwarded] = useState<number | null>(null);

  const checkedIn = hasCheckedInToday(gameState);
  const todayEntry = checkedIn ? gameState.checkIns[0] : null;

  const handleMoodTap = (mood: DailyMoodOption) => {
    SoundFX.playOptionSelect();
    setPendingMood(mood);
    setJustAwarded(null);
  };

  const handleVibeTap = (tag: string) => {
    if (!pendingMood) {
      return;
    }
    SoundFX.playReward();
    onDailyCheckIn(pendingMood, tag);
    setJustAwarded(checkedIn ? 5 : 25);
    setPendingMood(null);
  };

  return (
    <View style={styles.root}>
      {/* Sleek Green Header */}
      <View style={styles.topBar}>
        <TouchableOpacity
          style={styles.statsPill}
          onPress={() => {
            SoundFX.playTap();
            onOpenRewards();
          }}
          accessibilityRole="button">
          <Text style={styles.statsText}>
            🔥 {gameState.streakDays}d   ·   ⭐ {gameState.seeds}
          </Text>
        </TouchableOpacity>

        <View style={styles.topActions}>
          <TouchableOpacity
            style={styles.iconPill}
            onPress={onToggleSound}
            accessibilityRole="button"
            accessibilityLabel={gameState.soundEnabled ? 'Mute sound' : 'Enable sound'}>
            <Text style={styles.iconPillText}>
              {gameState.soundEnabled ? '🔊' : '🔇'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.iconPill}
            onPress={() => {
              SoundFX.playTap();
              onOpenGovernance();
            }}
            accessibilityRole="button"
            accessibilityLabel="Data privacy and consent">
            <Text style={styles.iconPillText}>🛡️</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        {/* Mantee Mascot Card */}
        <View style={styles.manteeCard}>
          <View style={styles.manteeRow}>
            <View style={styles.manteeAvatar}>
              <Image
                source={require('../assets/mantee.png')}
                style={styles.manteeImage}
                resizeMode="contain"
              />
            </View>
            <View style={styles.manteeTextCol}>
              <Text style={styles.manteeName}>Mantee</Text>
              <Text style={styles.manteeBubble}>
                {getManteeMessage(gameState)}
              </Text>
            </View>
          </View>

          <TouchableOpacity
            style={styles.talkSoonPill}
            onPress={() => {
              SoundFX.playTap();
              onOpenManteeTalk();
            }}
            accessibilityRole="button">
            <Text style={styles.talkSoonText}>💬 Talk to Mantee</Text>
            <View style={styles.soonTag}>
              <Text style={styles.soonTagText}>
                {hasGeminiKey ? 'GEMINI LIVE' : 'ADD KEY'}
              </Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Daily Check-In Card */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Daily Check-In</Text>
          <Text style={styles.sectionReward}>
            {checkedIn ? '✓ Done today' : '+25 ⭐ Seeds'}
          </Text>
        </View>

        <View style={styles.card}>
          {justAwarded ? (
            <View style={styles.rewardFlash}>
              <Text style={styles.rewardFlashText}>
                🎉 +{justAwarded} Seeds added! Keep your streak going.
              </Text>
            </View>
          ) : null}

          <View style={styles.moodRow}>
            {DAILY_MOODS.map(mood => {
              const isSelected =
                pendingMood?.id === mood.id ||
                (!pendingMood && todayEntry?.moodId === mood.id);
              return (
                <TouchableOpacity
                  key={mood.id}
                  style={[
                    styles.moodBtn,
                    isSelected && styles.moodBtnSelected,
                  ]}
                  onPress={() => handleMoodTap(mood)}
                  accessibilityRole="button">
                  <Text style={styles.moodEmoji}>{mood.emoji}</Text>
                  <Text
                    style={[
                      styles.moodLabel,
                      isSelected && styles.moodLabelSelected,
                    ]}>
                    {mood.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {pendingMood ? (
            <View style={styles.vibePicker}>
              <Text style={styles.vibePrompt}>Pick 1 word for your vibe:</Text>
              <View style={styles.vibeWrap}>
                {QUICK_VIBE_TAGS.map(tag => (
                  <TouchableOpacity
                    key={tag}
                    style={styles.vibeChip}
                    onPress={() => handleVibeTap(tag)}
                    accessibilityRole="button">
                    <Text style={styles.vibeChipText}>{tag}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          ) : todayEntry ? (
            <Text style={styles.todaySummary}>
              Today: {todayEntry.emoji} {todayEntry.moodLabel} · {todayEntry.feelingTag}
            </Text>
          ) : (
            <Text style={styles.todayHint}>
              Tap one face above — takes 10 seconds.
            </Text>
          )}
        </View>

        {/* Fun Mini-Quizzes */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Fun Quests</Text>
          <Text style={styles.sectionHint}>
            {hasGeminiKey ? '✨ Dynamic AI' : '20 sec each'}
          </Text>
        </View>

        <View style={styles.quizGrid}>
          {FUN_QUIZZES.map(quiz => {
            const done = gameState.completedQuizIds.includes(quiz.id);
            const isYellow = quiz.accent === 'yellow';
            return (
              <TouchableOpacity
                key={quiz.id}
                style={[
                  styles.quizCard,
                  isYellow ? styles.quizCardYellow : styles.quizCardGreen,
                ]}
                onPress={() => {
                  SoundFX.playTap();
                  onStartQuiz(quiz);
                }}
                accessibilityRole="button">
                <View style={styles.quizTopRow}>
                  <Text style={styles.quizEmoji}>{quiz.emoji}</Text>
                  <View
                    style={[
                      styles.quizRewardPill,
                      done && styles.quizDonePill,
                    ]}>
                    <Text
                      style={[
                        styles.quizRewardText,
                        done && styles.quizDoneText,
                      ]}>
                      {done ? '✓ Play' : `+${quiz.rewardSeeds} ⭐`}
                    </Text>
                  </View>
                </View>

                <Text style={styles.quizTitle}>{quiz.title}</Text>
                <Text style={styles.quizSub}>{quiz.subtitle}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.surface,
  },
  topBar: {
    backgroundColor: COLORS.primaryGreen,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomLeftRadius: RADII.lg,
    borderBottomRightRadius: RADII.lg,
  },
  statsPill: {
    backgroundColor: COLORS.darkGreen,
    paddingHorizontal: SPACING.md,
    paddingVertical: 8,
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: COLORS.brightYellow,
  },
  statsText: {
    color: COLORS.brightYellow,
    fontSize: 13,
    fontWeight: '800',
  },
  topActions: {
    flexDirection: 'row',
    gap: 8,
  },
  iconPill: {
    backgroundColor: COLORS.darkGreen,
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconPillText: {
    fontSize: 17,
  },
  scrollContent: {
    padding: SPACING.lg,
    paddingBottom: SPACING.xl * 2,
  },
  manteeCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADII.lg,
    padding: SPACING.md,
    borderWidth: 1.5,
    borderColor: COLORS.borderGreen,
    marginBottom: SPACING.lg,
  },
  manteeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    marginBottom: SPACING.sm,
  },
  manteeAvatar: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: COLORS.softGreen,
    padding: 4,
    borderWidth: 2,
    borderColor: COLORS.brightYellow,
  },
  manteeImage: {
    width: '100%',
    height: '100%',
  },
  manteeTextCol: {
    flex: 1,
  },
  manteeName: {
    color: COLORS.primaryGreen,
    fontSize: 13,
    fontWeight: '800',
    marginBottom: 2,
  },
  manteeBubble: {
    color: COLORS.textPrimary,
    fontSize: 15,
    fontWeight: '700',
    lineHeight: 21,
  },
  talkSoonPill: {
    backgroundColor: COLORS.softYellow,
    borderColor: COLORS.borderYellow,
    borderWidth: 1,
    borderRadius: RADII.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  talkSoonText: {
    color: COLORS.textPrimary,
    fontSize: 13,
    fontWeight: '700',
  },
  soonTag: {
    backgroundColor: COLORS.brightYellow,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADII.pill,
  },
  soonTagText: {
    color: COLORS.textPrimary,
    fontSize: 10,
    fontWeight: '800',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  sectionTitle: {
    color: COLORS.textPrimary,
    fontSize: 17,
    fontWeight: '800',
  },
  sectionReward: {
    color: COLORS.primaryGreen,
    fontSize: 12,
    fontWeight: '800',
    backgroundColor: COLORS.softGreen,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: RADII.pill,
  },
  sectionHint: {
    color: COLORS.textMuted,
    fontSize: 12,
    fontWeight: '600',
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: RADII.md,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.borderNeutral,
    marginBottom: SPACING.lg,
  },
  rewardFlash: {
    backgroundColor: COLORS.softYellow,
    borderColor: COLORS.borderYellow,
    borderWidth: 1,
    borderRadius: RADII.sm,
    padding: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  rewardFlashText: {
    color: COLORS.darkGreen,
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'center',
  },
  moodRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 6,
  },
  moodBtn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: RADII.md,
    backgroundColor: COLORS.surface,
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  moodBtnSelected: {
    backgroundColor: COLORS.softGreen,
    borderColor: COLORS.primaryGreen,
  },
  moodEmoji: {
    fontSize: 24,
    marginBottom: 4,
  },
  moodLabel: {
    color: COLORS.textSecondary,
    fontSize: 11,
    fontWeight: '600',
  },
  moodLabelSelected: {
    color: COLORS.darkGreen,
    fontWeight: '800',
  },
  vibePicker: {
    marginTop: SPACING.md,
    paddingTop: SPACING.sm,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderNeutral,
  },
  vibePrompt: {
    color: COLORS.textPrimary,
    fontSize: 13,
    fontWeight: '700',
    marginBottom: SPACING.xs,
  },
  vibeWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  vibeChip: {
    backgroundColor: COLORS.softYellow,
    borderColor: COLORS.warmYellow,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADII.pill,
  },
  vibeChipText: {
    color: COLORS.textPrimary,
    fontSize: 13,
    fontWeight: '700',
  },
  todaySummary: {
    marginTop: SPACING.sm,
    color: COLORS.primaryGreen,
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'center',
  },
  todayHint: {
    marginTop: SPACING.sm,
    color: COLORS.textMuted,
    fontSize: 12,
    textAlign: 'center',
  },
  quizGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  quizCard: {
    width: '48.5%',
    borderRadius: RADII.md,
    padding: SPACING.md,
    borderWidth: 1.5,
  },
  quizCardGreen: {
    backgroundColor: COLORS.white,
    borderColor: COLORS.borderGreen,
  },
  quizCardYellow: {
    backgroundColor: COLORS.softYellow,
    borderColor: COLORS.borderYellow,
  },
  quizTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  quizEmoji: {
    fontSize: 26,
  },
  quizRewardPill: {
    backgroundColor: COLORS.primaryGreen,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADII.pill,
  },
  quizDonePill: {
    backgroundColor: COLORS.softGreen,
    borderWidth: 1,
    borderColor: COLORS.borderGreen,
  },
  quizRewardText: {
    color: COLORS.brightYellow,
    fontSize: 11,
    fontWeight: '800',
  },
  quizDoneText: {
    color: COLORS.darkGreen,
  },
  quizTitle: {
    color: COLORS.textPrimary,
    fontSize: 15,
    fontWeight: '800',
    marginBottom: 2,
  },
  quizSub: {
    color: COLORS.textSecondary,
    fontSize: 12,
  },
});
