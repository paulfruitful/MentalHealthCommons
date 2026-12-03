import React, { useRef, useState } from 'react';
import {
  Animated,
  Image,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SoundFX } from '../native/SoundFX';
import { COLORS, RADII, SPACING } from '../theme/colors';

interface ManteeTalkModalProps {
  visible: boolean;
  onClose: () => void;
}

const HIGH_FIVE_LINES = [
  'Mantee gives you a big flipper high-five!',
  'Mantee is cheering for you today!',
  'Mantee says: one small step is plenty!',
];

export function ManteeTalkModal({ visible, onClose }: ManteeTalkModalProps) {
  const [tapCount, setTapCount] = useState(0);
  const scale = useRef(new Animated.Value(1)).current;

  const handleHighFive = () => {
    SoundFX.playSuccess();
    setTapCount(prev => prev + 1);
    Animated.sequence([
      Animated.timing(scale, {
        toValue: 1.12,
        duration: 110,
        useNativeDriver: true,
      }),
      Animated.spring(scale, {
        toValue: 1,
        friction: 4,
        useNativeDriver: true,
      }),
    ]).start();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <View style={styles.soonPill}>
            <Text style={styles.soonText}>COMING SOON</Text>
          </View>

          <TouchableOpacity
            onPress={handleHighFive}
            activeOpacity={0.85}
            accessibilityRole="button"
            accessibilityLabel="High-five Mantee">
            <Animated.View
              style={[styles.avatarWrap, { transform: [{ scale }] }]}>
              <Image
                source={require('../assets/mantee.png')}
                style={styles.avatar}
                resizeMode="contain"
              />
            </Animated.View>
          </TouchableOpacity>

          <Text style={styles.title}>Talk to Mantee</Text>
          <Text style={styles.body}>
            {tapCount > 0
              ? HIGH_FIVE_LINES[tapCount % HIGH_FIVE_LINES.length]
              : 'Soon you can chat or send quick voice reflections to Mantee — private, gentle, and right on your phone.'}
          </Text>

          <View style={styles.perksBox}>
            <Text style={styles.perk}>• 1-minute guided mood chats</Text>
            <Text style={styles.perk}>• Simple local-language prompts</Text>
            <Text style={styles.perk}>• 100% consent-first & private</Text>
          </View>

          <TouchableOpacity
            style={styles.highFiveBtn}
            onPress={handleHighFive}
            accessibilityRole="button">
            <Text style={styles.highFiveText}>
              Tap for a Mantee High-Five {tapCount > 0 ? `(${tapCount})` : '🙌'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.closeBtn}
            onPress={() => {
              SoundFX.playTap();
              onClose();
            }}
            accessibilityRole="button">
            <Text style={styles.closeText}>Got it</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(16, 42, 30, 0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.lg,
  },
  card: {
    width: '100%',
    backgroundColor: COLORS.white,
    borderRadius: RADII.lg,
    padding: SPACING.lg,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: COLORS.borderGreen,
  },
  soonPill: {
    backgroundColor: COLORS.brightYellow,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: RADII.pill,
    marginBottom: SPACING.sm,
  },
  soonText: {
    color: COLORS.textPrimary,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.7,
  },
  avatarWrap: {
    width: 112,
    height: 112,
    borderRadius: 56,
    backgroundColor: COLORS.softGreen,
    padding: 8,
    marginBottom: SPACING.sm,
  },
  avatar: {
    width: '100%',
    height: '100%',
  },
  title: {
    color: COLORS.textPrimary,
    fontSize: 22,
    fontWeight: '800',
    marginBottom: 6,
  },
  body: {
    color: COLORS.textSecondary,
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: SPACING.md,
  },
  perksBox: {
    width: '100%',
    backgroundColor: COLORS.softYellow,
    borderColor: COLORS.borderYellow,
    borderWidth: 1,
    borderRadius: RADII.md,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    gap: 4,
  },
  perk: {
    color: COLORS.textPrimary,
    fontSize: 13,
    fontWeight: '600',
  },
  highFiveBtn: {
    width: '100%',
    backgroundColor: COLORS.softGreen,
    borderColor: COLORS.borderGreen,
    borderWidth: 1,
    paddingVertical: 12,
    borderRadius: RADII.md,
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  highFiveText: {
    color: COLORS.darkGreen,
    fontSize: 14,
    fontWeight: '700',
  },
  closeBtn: {
    width: '100%',
    backgroundColor: COLORS.primaryGreen,
    paddingVertical: 13,
    borderRadius: RADII.md,
    alignItems: 'center',
  },
  closeText: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: '800',
  },
});
