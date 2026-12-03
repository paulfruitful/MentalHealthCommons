import React, { useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { ScreenHeader } from '../components/ScreenHeader';
import { COLORS, RADII, SPACING } from '../theme/colors';
import {
  ConsentPreferences,
  MentalHealthProfile,
  StorageInfo,
} from '../types/mentalHealth';
import { buildAnonymizedCommonsPayload } from '../utils/profileEngine';

interface GovernanceScreenProps {
  consent: ConsentPreferences;
  profile: MentalHealthProfile | null;
  storageInfo: StorageInfo;
  hasGeminiKey: boolean;
  onUpdateConsent: (next: Partial<ConsentPreferences>) => void;
  onDeleteAllData: () => Promise<void>;
  onBack: () => void;
}

export function GovernanceScreen({
  consent,
  profile,
  storageInfo,
  hasGeminiKey,
  onUpdateConsent,
  onDeleteAllData,
  onBack,
}: GovernanceScreenProps) {
  const [showPayload, setShowPayload] = useState(false);

  const confirmDelete = () => {
    Alert.alert(
      'Withdraw Consent & Delete Data?',
      'This will permanently erase your saved mental health profile and consent record from this phone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete Everything',
          style: 'destructive',
          onPress: () => {
            void onDeleteAllData();
          },
        },
      ],
    );
  };

  return (
    <View style={styles.root}>
      <ScreenHeader
        title="Data Governance"
        subtitle="Community-owned consent & local vault controls"
        onBack={onBack}
      />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}>
        <View style={styles.vaultCard}>
          <Text style={styles.vaultEyebrow}>DEVICE VAULT STATUS</Text>
          <Text style={styles.vaultTitle}>
            {storageInfo.hasStoredProfile
              ? '1 Check-In Profile Stored Locally'
              : 'No Profile Stored on Device'}
          </Text>
          <Text style={styles.vaultMeta}>Engine: {storageInfo.storageEngine}</Text>
          <Text style={styles.vaultMeta}>
            Gemini BYOK Key: {hasGeminiKey ? 'Stored on phone only' : 'Not set'}
          </Text>
          {storageInfo.lastUpdatedIso ? (
            <Text style={styles.vaultMeta}>
              Last updated: {storageInfo.lastUpdatedIso}
            </Text>
          ) : null}
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Your Consent Controls</Text>

          <View style={styles.row}>
            <View style={styles.rowText}>
              <Text style={styles.rowLabel}>Store profile on this phone</Text>
              <Text style={styles.rowHint}>
                Keeps your check-in history private in your local Kotlin vault.
              </Text>
            </View>
            <Switch
              value={consent.storeLocally}
              onValueChange={val => onUpdateConsent({ storeLocally: val })}
              trackColor={{ false: COLORS.borderNeutral, true: COLORS.accentGreen }}
              thumbColor={consent.storeLocally ? COLORS.brightYellow : COLORS.white}
            />
          </View>

          <View style={styles.divider} />

          <View style={styles.row}>
            <View style={styles.rowText}>
              <Text style={styles.rowLabel}>
                Share anonymized summary to Commons
              </Text>
              <Text style={styles.rowHint}>
                Contributes aggregated domain percentages without names or phone
                IDs.
              </Text>
            </View>
            <Switch
              value={consent.shareAnonymizedWithCommons}
              onValueChange={val =>
                onUpdateConsent({ shareAnonymizedWithCommons: val })
              }
              trackColor={{ false: COLORS.borderNeutral, true: COLORS.accentGreen }}
              thumbColor={
                consent.shareAnonymizedWithCommons
                  ? COLORS.brightYellow
                  : COLORS.white
              }
            />
          </View>

          <View style={styles.divider} />

          <View style={styles.row}>
            <View style={styles.rowText}>
              <Text style={styles.rowLabel}>
                Allow SRHI-approved ethical research
              </Text>
              <Text style={styles.rowHint}>
                Researchers may request access only under rules approved by
                community data stewards.
              </Text>
            </View>
            <Switch
              value={consent.allowCommunityResearchAccess}
              onValueChange={val =>
                onUpdateConsent({ allowCommunityResearchAccess: val })
              }
              trackColor={{ false: COLORS.borderNeutral, true: COLORS.accentGreen }}
              thumbColor={
                consent.allowCommunityResearchAccess
                  ? COLORS.brightYellow
                  : COLORS.white
              }
            />
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Community Governance Charter</Text>
          <Text style={styles.charterItem}>
            • Community Data Stewards review every external access request.
          </Text>
          <Text style={styles.charterItem}>
            • Plain-language consent can be withdrawn at any moment.
          </Text>
          <Text style={styles.charterItem}>
            • Benefits and insights return to participating communities via SRHI.
          </Text>
        </View>

        {profile ? (
          <View style={styles.card}>
            <TouchableOpacity
              onPress={() => setShowPayload(prev => !prev)}
              accessibilityRole="button">
              <Text style={styles.previewToggle}>
                {showPayload
                  ? 'Hide Anonymized Commons Payload ▲'
                  : 'Inspect Anonymized Commons Payload ▼'}
              </Text>
            </TouchableOpacity>
            {showPayload ? (
              <View style={styles.codeBox}>
                <Text style={styles.codeText}>
                  {JSON.stringify(
                    buildAnonymizedCommonsPayload(profile),
                    null,
                    2,
                  )}
                </Text>
              </View>
            ) : null}
          </View>
        ) : null}

        <TouchableOpacity
          style={styles.deleteButton}
          onPress={confirmDelete}
          accessibilityRole="button">
          <Text style={styles.deleteButtonText}>
            Withdraw Consent & Delete All Local Data
          </Text>
        </TouchableOpacity>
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
  vaultCard: {
    backgroundColor: COLORS.softGreen,
    borderColor: COLORS.borderGreen,
    borderWidth: 1.5,
    borderRadius: RADII.md,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  vaultEyebrow: {
    color: COLORS.darkGreen,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.8,
    marginBottom: 4,
  },
  vaultTitle: {
    color: COLORS.textPrimary,
    fontSize: 17,
    fontWeight: '800',
    marginBottom: 4,
  },
  vaultMeta: {
    color: COLORS.textSecondary,
    fontSize: 12,
  },
  card: {
    backgroundColor: COLORS.white,
    borderColor: COLORS.borderNeutral,
    borderWidth: 1,
    borderRadius: RADII.md,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  cardTitle: {
    color: COLORS.textPrimary,
    fontSize: 16,
    fontWeight: '800',
    marginBottom: SPACING.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.md,
  },
  rowText: {
    flex: 1,
  },
  rowLabel: {
    color: COLORS.textPrimary,
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 2,
  },
  rowHint: {
    color: COLORS.textSecondary,
    fontSize: 12,
    lineHeight: 17,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.borderNeutral,
    marginVertical: SPACING.md,
  },
  charterItem: {
    color: COLORS.textSecondary,
    fontSize: 13,
    lineHeight: 20,
    marginBottom: 4,
  },
  previewToggle: {
    color: COLORS.primaryGreen,
    fontSize: 14,
    fontWeight: '700',
  },
  codeBox: {
    backgroundColor: COLORS.softYellow,
    borderColor: COLORS.borderYellow,
    borderWidth: 1,
    borderRadius: RADII.sm,
    padding: SPACING.sm,
    marginTop: SPACING.sm,
  },
  codeText: {
    color: COLORS.textPrimary,
    fontFamily: 'monospace',
    fontSize: 11,
    lineHeight: 16,
  },
  deleteButton: {
    backgroundColor: COLORS.softDanger,
    borderColor: COLORS.borderDanger,
    borderWidth: 1.5,
    paddingVertical: 15,
    borderRadius: RADII.md,
    alignItems: 'center',
    marginTop: SPACING.xs,
  },
  deleteButtonText: {
    color: COLORS.danger,
    fontSize: 14,
    fontWeight: '800',
  },
});
