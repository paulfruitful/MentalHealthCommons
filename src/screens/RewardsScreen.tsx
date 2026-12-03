import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { ScreenHeader } from '../components/ScreenHeader';
import { SoundFX } from '../native/SoundFX';
import { COLORS, RADII, SPACING } from '../theme/colors';
import { GameState } from '../types/mentalHealth';
import { BADGES } from '../utils/gamification';

interface RewardsScreenProps {
  gameState: GameState;
  onBack: () => void;
}

export function RewardsScreen({ gameState, onBack }: RewardsScreenProps) {
  return (
    <View style={styles.root}>
      <ScreenHeader
        title="Rewards & Streak"
        subtitle="Grow your garden one check-in at a time"
        onBack={() => {
          SoundFX.playTap();
          onBack();
        }}
      />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}>
        {/* Stats Row */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>🔥 {gameState.streakDays}</Text>
            <Text style={styles.statLabel}>Day Streak</Text>
          </View>
          <View style={styles.statCardYellow}>
            <Text style={styles.statValue}>⭐ {gameState.seeds}</Text>
            <Text style={styles.statLabel}>Total Seeds</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>🎯 {gameState.totalQuizzesCompleted}</Text>
            <Text style={styles.statLabel}>Quests</Text>
          </View>
        </View>

        {/* Badges */}
        <Text style={styles.sectionTitle}>Badges</Text>
        <View style={styles.badgesGrid}>
          {BADGES.map(badge => {
            const unlocked = badge.isUnlocked(gameState);
            return (
              <View
                key={badge.id}
                style={[
                  styles.badgeCard,
                  unlocked ? styles.badgeUnlocked : styles.badgeLocked,
                ]}>
                <Text style={styles.badgeEmoji}>{badge.emoji}</Text>
                <Text style={styles.badgeTitle}>{badge.title}</Text>
                <Text style={styles.badgeReq}>
                  {unlocked ? 'Unlocked!' : badge.requirementLabel}
                </Text>
              </View>
            );
          })}
        </View>

        {/* Recent Check-Ins */}
        <Text style={styles.sectionTitle}>Recent Check-Ins</Text>
        <View style={styles.historyCard}>
          {gameState.checkIns.length === 0 ? (
            <Text style={styles.emptyText}>
              No check-ins yet — tap your mood on Home for +25 Seeds!
            </Text>
          ) : (
            gameState.checkIns.slice(0, 7).map(entry => (
              <View key={entry.dateKey} style={styles.historyRow}>
                <Text style={styles.historyEmoji}>{entry.emoji}</Text>
                <View style={styles.historyText}>
                  <Text style={styles.historyMood}>
                    {entry.moodLabel} · {entry.feelingTag}
                  </Text>
                  <Text style={styles.historyDate}>{entry.dateKey}</Text>
                </View>
                <Text style={styles.historySeeds}>+{entry.seedsEarned} ⭐</Text>
              </View>
            ))
          )}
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
  content: {
    padding: SPACING.lg,
    paddingBottom: SPACING.xl * 2,
  },
  statsRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginBottom: SPACING.lg,
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderColor: COLORS.borderGreen,
    borderWidth: 1.5,
    borderRadius: RADII.md,
    paddingVertical: SPACING.md,
    alignItems: 'center',
  },
  statCardYellow: {
    flex: 1,
    backgroundColor: COLORS.softYellow,
    borderColor: COLORS.borderYellow,
    borderWidth: 1.5,
    borderRadius: RADII.md,
    paddingVertical: SPACING.md,
    alignItems: 'center',
  },
  statValue: {
    color: COLORS.textPrimary,
    fontSize: 20,
    fontWeight: '800',
  },
  statLabel: {
    color: COLORS.textSecondary,
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
  },
  sectionTitle: {
    color: COLORS.textPrimary,
    fontSize: 16,
    fontWeight: '800',
    marginBottom: SPACING.sm,
  },
  badgesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    marginBottom: SPACING.lg,
  },
  badgeCard: {
    width: '48%',
    borderRadius: RADII.md,
    padding: SPACING.md,
    alignItems: 'center',
    borderWidth: 1.5,
  },
  badgeUnlocked: {
    backgroundColor: COLORS.softGreen,
    borderColor: COLORS.primaryGreen,
  },
  badgeLocked: {
    backgroundColor: COLORS.white,
    borderColor: COLORS.borderNeutral,
    opacity: 0.6,
  },
  badgeEmoji: {
    fontSize: 28,
    marginBottom: 4,
  },
  badgeTitle: {
    color: COLORS.textPrimary,
    fontSize: 14,
    fontWeight: '800',
  },
  badgeReq: {
    color: COLORS.textSecondary,
    fontSize: 11,
    fontWeight: '600',
    marginTop: 2,
  },
  historyCard: {
    backgroundColor: COLORS.white,
    borderColor: COLORS.borderNeutral,
    borderWidth: 1,
    borderRadius: RADII.md,
    padding: SPACING.md,
  },
  emptyText: {
    color: COLORS.textMuted,
    fontSize: 13,
    textAlign: 'center',
  },
  historyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderNeutral,
  },
  historyEmoji: {
    fontSize: 22,
    marginRight: SPACING.sm,
  },
  historyText: {
    flex: 1,
  },
  historyMood: {
    color: COLORS.textPrimary,
    fontSize: 14,
    fontWeight: '700',
  },
  historyDate: {
    color: COLORS.textMuted,
    fontSize: 11,
  },
  historySeeds: {
    color: COLORS.primaryGreen,
    fontSize: 13,
    fontWeight: '800',
  },
});
