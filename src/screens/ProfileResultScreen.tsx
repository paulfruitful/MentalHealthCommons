import React from 'react';
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { ScreenHeader } from '../components/ScreenHeader';
import { SoundFX } from '../native/SoundFX';
import { COLORS, RADII, SPACING } from '../theme/colors';
import { MentalHealthProfile } from '../types/mentalHealth';

interface ProfileResultScreenProps {
  profile: MentalHealthProfile;
  onBackHome: () => void;
  onPlayAnother: () => void;
  onOpenGovernance: () => void;
}

export function ProfileResultScreen({
  profile,
  onBackHome,
  onPlayAnother,
  onOpenGovernance,
}: ProfileResultScreenProps) {
  const domain = profile.domainBreakdown[0];

  return (
    <View style={styles.root}>
      <ScreenHeader
        title={profile.quizTitle}
        subtitle="Instant Wellness Snapshot"
        onBack={() => {
          SoundFX.playTap();
          onBackHome();
        }}
        rightActionLabel="Privacy"
        onRightAction={() => {
          SoundFX.playTap();
          onOpenGovernance();
        }}
      />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}>
        {/* Reward Banner */}
        <View style={styles.rewardBanner}>
          <Text style={styles.rewardText}>
            ⭐ +{profile.seedsEarned} Seeds Earned!
          </Text>
        </View>

        {/* Sleek Summary Card */}
        <View style={styles.summaryCard}>
          <View style={styles.topRow}>
            <View style={styles.manteeBadge}>
              <Image
                source={require('../assets/mantee.png')}
                style={styles.manteeImg}
                resizeMode="contain"
              />
            </View>
            <View style={styles.summaryRight}>
              <View style={styles.bandPill}>
                <Text style={styles.bandText}>{profile.wellnessBand}</Text>
              </View>
              <Text style={styles.headline}>{profile.summaryHeadline}</Text>
            </View>
          </View>

          {domain ? (
            <View style={styles.barSection}>
              <View style={styles.barHeader}>
                <Text style={styles.barLabel}>{domain.title}</Text>
                <Text style={styles.barStatus}>{domain.statusLabel}</Text>
              </View>
              <View style={styles.barTrack}>
                <View
                  style={[
                    styles.barFill,
                    {
                      width: `${Math.max(domain.strainPercent, 10)}%`,
                      backgroundColor:
                        domain.strainPercent > 50
                          ? COLORS.warmYellow
                          : COLORS.primaryGreen,
                    },
                  ]}
                />
              </View>
            </View>
          ) : null}

          <View style={styles.vibeRow}>
            {profile.selectedEmotions.map(tag => (
              <View key={tag} style={styles.vibePill}>
                <Text style={styles.vibePillText}>Vibe: {tag}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Mantee Tip */}
        <View style={styles.tipCard}>
          <Text style={styles.tipText}>{profile.manteeTip}</Text>
        </View>

        <TouchableOpacity
          style={styles.primaryButton}
          onPress={() => {
            SoundFX.playTap();
            onBackHome();
          }}
          accessibilityRole="button">
          <Text style={styles.primaryButtonText}>Back to Home</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.secondaryButton}
          onPress={() => {
            SoundFX.playTap();
            onPlayAnother();
          }}
          accessibilityRole="button">
          <Text style={styles.secondaryButtonText}>Play Again</Text>
        </TouchableOpacity>

        <Text style={styles.tinyDisclaimer}>
          Self-reflection check-in only, not a medical diagnosis.
        </Text>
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
  rewardBanner: {
    backgroundColor: COLORS.softYellow,
    borderColor: COLORS.brightYellow,
    borderWidth: 1.5,
    borderRadius: RADII.pill,
    paddingVertical: 10,
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  rewardText: {
    color: COLORS.textPrimary,
    fontSize: 15,
    fontWeight: '800',
  },
  summaryCard: {
    backgroundColor: COLORS.white,
    borderColor: COLORS.borderGreen,
    borderWidth: 1.5,
    borderRadius: RADII.lg,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    marginBottom: SPACING.md,
  },
  manteeBadge: {
    width: 66,
    height: 66,
    borderRadius: 33,
    backgroundColor: COLORS.softGreen,
    padding: 4,
  },
  manteeImg: {
    width: '100%',
    height: '100%',
  },
  summaryRight: {
    flex: 1,
  },
  bandPill: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.primaryGreen,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: RADII.pill,
    marginBottom: 4,
  },
  bandText: {
    color: COLORS.brightYellow,
    fontSize: 12,
    fontWeight: '800',
  },
  headline: {
    color: COLORS.textPrimary,
    fontSize: 17,
    fontWeight: '800',
    lineHeight: 23,
  },
  barSection: {
    marginBottom: SPACING.sm,
  },
  barHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 5,
  },
  barLabel: {
    color: COLORS.textSecondary,
    fontSize: 13,
    fontWeight: '700',
  },
  barStatus: {
    color: COLORS.darkGreen,
    fontSize: 13,
    fontWeight: '800',
  },
  barTrack: {
    height: 10,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.softGreen,
    overflow: 'hidden',
  },
  barFill: {
    height: 10,
    borderRadius: RADII.pill,
  },
  vibeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 4,
  },
  vibePill: {
    backgroundColor: COLORS.softGreen,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: RADII.pill,
  },
  vibePillText: {
    color: COLORS.darkGreen,
    fontSize: 12,
    fontWeight: '700',
  },
  tipCard: {
    backgroundColor: COLORS.softGreen,
    borderColor: COLORS.borderGreen,
    borderWidth: 1,
    borderRadius: RADII.md,
    padding: SPACING.md,
    marginBottom: SPACING.lg,
  },
  tipText: {
    color: COLORS.darkGreen,
    fontSize: 14,
    fontWeight: '700',
    lineHeight: 20,
  },
  primaryButton: {
    backgroundColor: COLORS.primaryGreen,
    paddingVertical: 15,
    borderRadius: RADII.md,
    alignItems: 'center',
    marginBottom: SPACING.sm,
    borderBottomWidth: 3,
    borderBottomColor: COLORS.brightYellow,
  },
  primaryButtonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '800',
  },
  secondaryButton: {
    backgroundColor: COLORS.softYellow,
    borderColor: COLORS.borderYellow,
    borderWidth: 1,
    paddingVertical: 14,
    borderRadius: RADII.md,
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  secondaryButtonText: {
    color: COLORS.textPrimary,
    fontSize: 14,
    fontWeight: '700',
  },
  tinyDisclaimer: {
    color: COLORS.textMuted,
    fontSize: 12,
    textAlign: 'center',
  },
});
