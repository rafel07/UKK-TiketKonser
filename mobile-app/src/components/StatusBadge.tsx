import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { COLORS, RADIUS } from '../theme/tokens';

export type StatusBadgeVariant =
  | 'tersedia'
  | 'coming_soon'
  | 'sold_out'
  | 'closed'
  | 'active'
  | 'paid'
  | 'pending'
  | 'used'
  | 'expired';

interface StatusBadgeProps {
  variant: StatusBadgeVariant;
  label?: string;
}

const BADGE_MAP: Record<StatusBadgeVariant, { bg: string; fg: string; text: string }> = {
  tersedia: { bg: '#dcfce7', fg: '#15803d', text: 'TERSEDIA' },
  coming_soon: { bg: '#fef3c7', fg: '#b45309', text: 'SEGERA' },
  sold_out: { bg: COLORS.dangerBg, fg: COLORS.danger, text: 'SOLD OUT' },
  closed: { bg: '#f1f5f9', fg: '#475569', text: 'DITUTUP' },
  active: { bg: '#dcfce7', fg: '#15803d', text: 'AKTIF' },
  paid: { bg: '#dcfce7', fg: '#15803d', text: 'LUNAS' },
  pending: { bg: '#fef3c7', fg: '#b45309', text: 'MENUNGGU' },
  used: { bg: COLORS.blue50, fg: COLORS.blue700, text: 'TERPAKAI' },
  expired: { bg: COLORS.dangerBg, fg: COLORS.danger, text: 'TIDAK AKTIF' },
};

export const StatusBadge: React.FC<StatusBadgeProps> = ({ variant, label }) => {
  const cfg = BADGE_MAP[variant] || BADGE_MAP.pending;
  return (
    <View style={[styles.badge, { backgroundColor: cfg.bg }]}>
      <Text style={[styles.text, { color: cfg.fg }]}>{label || cfg.text}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
    alignSelf: 'flex-start',
  },
  text: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
});
