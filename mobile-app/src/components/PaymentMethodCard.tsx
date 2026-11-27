import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS } from '../theme/tokens';
import { triggerHaptic } from '../utils/haptics';

export interface PaymentMethodOption {
  id: string;
  label: string;
  subtitle: string;
  category: 'QRIS' | 'VA' | 'EWALLET' | 'CARD';
  badge?: string;
}

interface PaymentMethodCardProps {
  option: PaymentMethodOption;
  selected: boolean;
  onSelect: (id: string) => void;
}

export const PaymentMethodCard: React.FC<PaymentMethodCardProps> = ({ option, selected, onSelect }) => {
  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={() => {
        triggerHaptic('light');
        onSelect(option.id);
      }}
      style={[styles.card, selected && styles.cardSelected]}
    >
      <View style={styles.left}>
        <View style={styles.titleRow}>
          <Text style={styles.label}>{option.label}</Text>
          {option.badge && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{option.badge}</Text>
            </View>
          )}
        </View>
        <Text style={styles.subtitle}>{option.subtitle}</Text>
      </View>
      {selected ? (
        <Ionicons name="checkmark-circle" size={22} color={COLORS.blue700} />
      ) : (
        <View style={styles.radioOuter} />
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: RADIUS.lg,
    borderWidth: 2,
    borderColor: COLORS.borderLight,
    backgroundColor: COLORS.bgCard,
    marginBottom: 10,
  },
  cardSelected: {
    borderColor: COLORS.blue700,
    backgroundColor: COLORS.blue50,
  },
  left: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  label: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.textMain,
  },
  badge: {
    backgroundColor: COLORS.yellow400,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: RADIUS.full,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.textMain,
  },
  subtitle: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  radioOuter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: COLORS.borderLight,
  },
});
