import React, { useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS } from '../theme/tokens';
import { MOTION_DURATION, MOTION_EASING } from '../theme/motion';

interface CountdownProps {
  initialSeconds?: number;
  expiresAt?: string | number | Date;
  label?: string;
  onExpire?: () => void;
  compact?: boolean;
}

export const Countdown: React.FC<CountdownProps> = ({
  initialSeconds = 15 * 60,
  expiresAt,
  label = 'Batas waktu bayar',
  onExpire,
  compact = false,
}) => {
  const computeRemaining = () => {
    if (expiresAt) {
      const diff = Math.floor((new Date(expiresAt).getTime() - Date.now()) / 1000);
      return Math.max(0, diff);
    }
    return Math.max(0, initialSeconds);
  };

  const [secondsLeft, setSecondsLeft] = useState<number>(computeRemaining);
  const expiredCalledRef = useRef(false);
  const tickAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    setSecondsLeft(computeRemaining());
    expiredCalledRef.current = false;
  }, [expiresAt, initialSeconds]);

  useEffect(() => {
    const id = setInterval(() => {
      setSecondsLeft((prev) => {
        const next = expiresAt ? computeRemaining() : Math.max(0, prev - 1);
        if (next <= 0 && !expiredCalledRef.current) {
          expiredCalledRef.current = true;
          onExpire?.();
        }
        return next;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [expiresAt, onExpire]);

  useEffect(() => {
    tickAnim.setValue(-3);
    Animated.timing(tickAnim, {
      toValue: 0,
      duration: MOTION_DURATION.fast,
      easing: MOTION_EASING.standard,
      useNativeDriver: true,
    }).start();
  }, [secondsLeft, tickAnim]);

  const isCritical = secondsLeft > 0 && secondsLeft <= 120;
  const isExpired = secondsLeft <= 0;

  const hrs = Math.floor(secondsLeft / 3600);
  const mins = Math.floor((secondsLeft % 3600) / 60);
  const secs = secondsLeft % 60;
  const formatted =
    hrs > 0
      ? `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
      : `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

  const bg = isExpired || isCritical ? COLORS.dangerBg : COLORS.warningBg;
  const fg = isExpired || isCritical ? COLORS.danger : '#b45309';
  const border = isExpired || isCritical ? '#fca5a5' : '#fde68a';

  return (
    <View style={[styles.container, compact && styles.compact, { backgroundColor: bg, borderColor: border }]}>
      <Ionicons name="time-outline" size={compact ? 14 : 16} color={fg} />
      {!compact && <Text style={[styles.label, { color: fg }]}>{label}:</Text>}
      <Animated.Text style={[styles.timer, compact && styles.timerCompact, { color: fg, transform: [{ translateY: tickAnim }] }]}>
        {isExpired ? '00:00 (Expired)' : formatted}
      </Animated.Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  compact: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    gap: 5,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
  },
  timer: {
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  timerCompact: {
    fontSize: 12,
  },
});
