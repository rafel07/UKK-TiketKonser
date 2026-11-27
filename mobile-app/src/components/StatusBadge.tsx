import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { COLORS, RADIUS } from '../theme/tokens';
import { MOTION_EASING, getReduceMotionEnabled } from '../theme/motion';

export type StatusBadgeVariant =
  | 'active'
  | 'used'
  | 'cancelled'
  | 'pending'
  | 'paid'
  | 'expired'
  | 'failed'
  | 'refunded'
  | 'available'
  | 'low_stock'
  | 'sold_out';

const VARIANT_CONFIG: Record<
  StatusBadgeVariant,
  { defaultLabel: string; bg: string; color: string; border: string }
> = {
  active: { defaultLabel: 'Aktif', bg: COLORS.successBg, color: COLORS.success, border: '#a7f3d0' },
  used: { defaultLabel: 'Sudah dipakai', bg: COLORS.bgCardMuted, color: COLORS.textMuted, border: COLORS.borderLight },
  cancelled: { defaultLabel: 'Dibatalkan', bg: COLORS.dangerBg, color: COLORS.danger, border: '#fecaca' },
  pending: { defaultLabel: 'Pending', bg: COLORS.warningBg, color: '#b45309', border: '#fde68a' },
  paid: { defaultLabel: 'Sukses', bg: COLORS.successBg, color: COLORS.success, border: '#a7f3d0' },
  expired: { defaultLabel: 'Expired', bg: COLORS.dangerBg, color: COLORS.danger, border: '#fecaca' },
  failed: { defaultLabel: 'Gagal', bg: COLORS.dangerBg, color: COLORS.danger, border: '#fecaca' },
  refunded: { defaultLabel: 'Refund', bg: COLORS.infoBg, color: COLORS.info, border: '#bae6fd' },
  available: { defaultLabel: 'Tersedia', bg: COLORS.blue50, color: COLORS.blue700, border: COLORS.blue200 },
  low_stock: { defaultLabel: 'Hampir habis', bg: '#fef2f2', color: '#dc2626', border: '#fca5a5' },
  sold_out: { defaultLabel: 'Sold Out', bg: '#0f172a', color: '#ffffff', border: '#334155' },
};

export function getSlotBadgeInfo(remaining: number, total: number): { variant: StatusBadgeVariant; label: string; pulse: boolean } {
  if (remaining <= 0) {
    return { variant: 'sold_out', label: 'Sold Out', pulse: false };
  }
  const ratio = total > 0 ? remaining / total : 1;
  if (ratio < 0.1 || remaining <= 15) {
    return { variant: 'low_stock', label: `Hampir habis (${remaining})`, pulse: true };
  }
  return { variant: 'available', label: `Sisa ${remaining}`, pulse: false };
}

interface StatusBadgeProps {
  variant: StatusBadgeVariant;
  label?: string;
  remaining?: number;
  pulse?: boolean;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ variant, label, remaining, pulse }) => {
  const cfg = VARIANT_CONFIG[variant];
  const displayText =
    label ?? (variant === 'available' && typeof remaining === 'number' ? `Sisa ${remaining}` : cfg.defaultLabel);
  const shouldPulse = pulse ?? variant === 'low_stock';
  const scaleAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (!shouldPulse) return;
    let loop: Animated.CompositeAnimation | null = null;
    let mounted = true;
    getReduceMotionEnabled().then((reduced) => {
      if (!mounted || reduced) return;
      loop = Animated.loop(
        Animated.sequence([
          Animated.timing(scaleAnim, {
            toValue: 1.05,
            duration: 900,
            easing: MOTION_EASING.smoothInOut,
            useNativeDriver: true,
          }),
          Animated.timing(scaleAnim, {
            toValue: 1,
            duration: 900,
            easing: MOTION_EASING.smoothInOut,
            useNativeDriver: true,
          }),
        ])
      );
      loop.start();
    });
    return () => {
      mounted = false;
      loop?.stop();
    };
  }, [shouldPulse, scaleAnim]);

  return (
    <Animated.View
      style={[
        styles.badge,
        {
          backgroundColor: cfg.bg,
          borderColor: cfg.border,
          transform: [{ scale: scaleAnim }],
        },
      ]}
    >
      {shouldPulse && <View style={[styles.dot, { backgroundColor: cfg.color }]} />}
      <Text style={[styles.text, { color: cfg.color }]}>{displayText}</Text>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  text: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.3,
    textTransform: 'uppercase',
  },
});
