import React, { useRef } from 'react';
import { Animated, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS, SHADOWS, formatIDR } from '../theme/tokens';
import { MOTION_DURATION, MOTION_EASING } from '../theme/motion';
import { StatusBadge, getSlotBadgeInfo } from './StatusBadge';
import { triggerHaptic } from '../utils/haptics';

export interface MobileConcertItem {
  id: string;
  title: string;
  subtitle: string;
  category?: string;
  date: string;
  time?: string;
  city?: string;
  location: string;
  price: number;
  img: string;
  quotaTotal?: number;
  quotaSold?: number;
  isFeatured?: boolean;
  description?: string;
  ticketCategories: Array<{
    id: string;
    name: string;
    price: number;
    quota?: number;
    sold?: number;
    benefits?: string[];
  }>;
}

interface ConcertCardProps {
  event: MobileConcertItem;
  onPress: (event: MobileConcertItem) => void;
}

export const ConcertCard: React.FC<ConcertCardProps> = ({ event, onPress }) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const totalQuota = event.quotaTotal ?? 100;
  const totalSold = event.quotaSold ?? 0;
  const remaining = Math.max(0, totalQuota - totalSold);
  const isSoldOut = remaining <= 0;
  const slot = getSlotBadgeInfo(remaining, totalQuota);

  const handlePressIn = () => {
    Animated.timing(scaleAnim, {
      toValue: 0.97,
      duration: MOTION_DURATION.fast,
      easing: MOTION_EASING.standard,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.timing(scaleAnim, {
      toValue: 1,
      duration: MOTION_DURATION.fast,
      easing: MOTION_EASING.standard,
      useNativeDriver: true,
    }).start();
  };

  return (
    <Animated.View style={[styles.cardWrapper, { transform: [{ scale: scaleAnim }] }]}>
      <TouchableOpacity
        activeOpacity={0.95}
        disabled={isSoldOut}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={() => {
          triggerHaptic('light');
          onPress(event);
        }}
        style={styles.card}
      >
        <View style={styles.posterBox}>
          <Image
            source={{ uri: event.img }}
            style={[styles.poster, isSoldOut && { opacity: 0.55 }]}
            resizeMode="cover"
          />
          <View style={styles.badgeTop}>
            <StatusBadge variant={slot.variant} label={slot.label} pulse={slot.pulse} />
          </View>
        </View>

        <View style={styles.body}>
          <Text style={styles.category}>{(event.category || 'CONCERT').toUpperCase()}</Text>
          <Text style={styles.title} numberOfLines={2}>
            {event.title}
          </Text>
          <View style={styles.metaRow}>
            <Ionicons name="calendar-outline" size={14} color={COLORS.textMuted} />
            <Text style={styles.metaText}>{event.date}</Text>
            <Text style={styles.dot}>•</Text>
            <Ionicons name="location-outline" size={14} color={COLORS.textMuted} />
            <Text style={styles.metaText} numberOfLines={1}>
              {event.location}
            </Text>
          </View>

          <View style={styles.footer}>
            <View>
              <Text style={styles.priceLabel}>Mulai dari</Text>
              <Text style={styles.priceValue}>{formatIDR(event.price)}</Text>
            </View>
            <View style={[styles.ctaBtn, isSoldOut && styles.ctaDisabled]}>
              <Text style={[styles.ctaText, isSoldOut && styles.ctaDisabledText]}>
                {isSoldOut ? 'Sold Out' : 'Beli Tiket'}
              </Text>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  cardWrapper: {
    marginBottom: 16,
  },
  card: {
    backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    overflow: 'hidden',
    ...SHADOWS.card,
  },
  posterBox: {
    height: 190,
    backgroundColor: COLORS.blue950,
    position: 'relative',
  },
  poster: {
    width: '100%',
    height: '100%',
  },
  badgeTop: {
    position: 'absolute',
    top: 12,
    left: 12,
  },
  body: {
    padding: 16,
  },
  category: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.blue700,
    letterSpacing: 0.6,
    marginBottom: 4,
  },
  title: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.textMain,
    marginBottom: 8,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginBottom: 14,
  },
  metaText: {
    fontSize: 13,
    color: COLORS.textMuted,
    flexShrink: 1,
  },
  dot: {
    color: COLORS.textLight,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: COLORS.borderSubtle,
    paddingTop: 12,
  },
  priceLabel: {
    fontSize: 11,
    color: COLORS.textMuted,
    fontWeight: '600',
  },
  priceValue: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.blue700,
  },
  ctaBtn: {
    minHeight: 44,
    paddingHorizontal: 16,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.blue700,
    justifyContent: 'center',
    alignItems: 'center',
  },
  ctaText: {
    color: COLORS.textWhite,
    fontWeight: '700',
    fontSize: 13,
  },
  ctaDisabled: {
    backgroundColor: COLORS.bgCardMuted,
  },
  ctaDisabledText: {
    color: COLORS.textMuted,
  },
});
