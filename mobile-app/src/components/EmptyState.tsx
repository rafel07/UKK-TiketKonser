import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS } from '../theme/tokens';

interface EmptyStateProps {
  title?: string;
  description?: string;
  ctaLabel?: string;
  onCtaPress?: () => void;
  iconName?: keyof typeof Ionicons.glyphMap;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title = 'Belum ada tiket, yuk cari konser',
  description = 'Tiket konser yang kamu beli akan muncul di sini lengkap dengan QR Code resmi.',
  ctaLabel = 'Cari Konser',
  onCtaPress,
  iconName = 'pricetag-outline',
}) => {
  return (
    <View style={styles.container}>
      <View style={styles.iconCircle}>
        <Ionicons name={iconName} size={28} color={COLORS.blue700} />
      </View>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.desc}>{description}</Text>
      {onCtaPress && (
        <TouchableOpacity style={styles.btn} activeOpacity={0.85} onPress={onCtaPress}>
          <Text style={styles.btnText}>{ctaLabel}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: COLORS.borderLight,
    padding: 28,
    alignItems: 'center',
    marginVertical: 16,
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: COLORS.blue50,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  title: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.textMain,
    textAlign: 'center',
    marginBottom: 6,
  },
  desc: {
    fontSize: 13,
    color: COLORS.textMuted,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 18,
  },
  btn: {
    minHeight: 44,
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.blue700,
    justifyContent: 'center',
    alignItems: 'center',
  },
  btnText: {
    color: COLORS.textWhite,
    fontWeight: '700',
    fontSize: 14,
  },
});
