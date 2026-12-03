import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { COLORS, RADII, SPACING } from '../theme/colors';

interface ScreenHeaderProps {
  badge?: string;
  title: string;
  subtitle?: string;
  onBack?: () => void;
  rightActionLabel?: string;
  onRightAction?: () => void;
}

export function ScreenHeader({
  badge,
  title,
  subtitle,
  onBack,
  rightActionLabel,
  onRightAction,
}: ScreenHeaderProps) {
  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        {onBack ? (
          <TouchableOpacity
            onPress={onBack}
            style={styles.navPill}
            accessibilityRole="button"
            accessibilityLabel="Go back">
            <Text style={styles.navPillText}>← Back</Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.badge}>
            <View style={styles.badgeDot} />
            <Text style={styles.badgeText}>{badge ?? 'SRHI · Data Commons'}</Text>
          </View>
        )}

        {rightActionLabel && onRightAction ? (
          <TouchableOpacity
            onPress={onRightAction}
            style={styles.rightPill}
            accessibilityRole="button">
            <Text style={styles.rightPillText}>{rightActionLabel}</Text>
          </TouchableOpacity>
        ) : null}
      </View>

      <Text style={styles.title}>{title}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.primaryGreen,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.lg,
    borderBottomLeftRadius: RADII.lg,
    borderBottomRightRadius: RADII.lg,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.darkGreen,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 5,
    borderRadius: RADII.pill,
  },
  badgeDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.brightYellow,
    marginRight: 6,
  },
  badgeText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '600',
  },
  navPill: {
    backgroundColor: COLORS.darkGreen,
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    borderRadius: RADII.pill,
  },
  navPillText: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: '600',
  },
  rightPill: {
    backgroundColor: COLORS.brightYellow,
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    borderRadius: RADII.pill,
  },
  rightPillText: {
    color: COLORS.textPrimary,
    fontSize: 12,
    fontWeight: '700',
  },
  title: {
    color: COLORS.white,
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  subtitle: {
    color: COLORS.softGreen,
    fontSize: 14,
    marginTop: 4,
    lineHeight: 20,
  },
});
