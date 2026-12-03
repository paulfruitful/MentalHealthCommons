import React, { useEffect, useRef } from 'react';
import { Animated, Image, StyleSheet, Text, View } from 'react-native';
import { COLORS, RADII, SPACING } from '../theme/colors';

interface SplashScreenProps {
  onFinish: () => void;
}

export function SplashScreen({ onFinish }: SplashScreenProps) {
  const opacity = useRef(new Animated.Value(1)).current;
  const bounce = useRef(new Animated.Value(0.92)).current;

  useEffect(() => {
    Animated.spring(bounce, {
      toValue: 1,
      friction: 6,
      useNativeDriver: true,
    }).start();

    const timer = setTimeout(() => {
      Animated.timing(opacity, {
        toValue: 0,
        duration: 280,
        useNativeDriver: true,
      }).start(() => onFinish());
    }, 1150);

    return () => clearTimeout(timer);
  }, [bounce, onFinish, opacity]);

  return (
    <Animated.View style={[styles.container, { opacity }]}>
      <Animated.View
        style={[styles.manteeCircle, { transform: [{ scale: bounce }] }]}>
        <Image
          source={require('../assets/mantee.png')}
          style={styles.manteeImg}
          resizeMode="contain"
        />
      </Animated.View>

      <Text style={styles.title}>Mental Health Commons</Text>
      <View style={styles.accentBar} />
      <Text style={styles.subtitle}>Daily check-ins with Mantee</Text>

      <View style={styles.footerBadge}>
        <Text style={styles.footerText}>SRHI · Local-First & Private</Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: '#116C4B',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.xl,
    zIndex: 50,
  },
  manteeCircle: {
    width: 148,
    height: 148,
    borderRadius: 74,
    backgroundColor: COLORS.white,
    borderWidth: 4,
    borderColor: COLORS.brightYellow,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.lg,
    padding: 10,
  },
  manteeImg: {
    width: '100%',
    height: '100%',
  },
  title: {
    color: COLORS.white,
    fontSize: 25,
    fontWeight: '800',
    letterSpacing: -0.3,
    textAlign: 'center',
  },
  accentBar: {
    width: 52,
    height: 4,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.brightYellow,
    marginVertical: SPACING.sm,
  },
  subtitle: {
    color: COLORS.softGreen,
    fontSize: 15,
    fontWeight: '600',
    textAlign: 'center',
  },
  footerBadge: {
    position: 'absolute',
    bottom: 44,
    backgroundColor: COLORS.darkGreen,
    paddingHorizontal: SPACING.md,
    paddingVertical: 8,
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: COLORS.borderYellow,
  },
  footerText: {
    color: COLORS.brightYellow,
    fontSize: 12,
    fontWeight: '700',
  },
});
