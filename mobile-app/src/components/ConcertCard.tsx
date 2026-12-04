import React, { useRef } from 'react';
import { Animated, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS, SHADOWS } from '../theme/tokens';
import { MOTION_DURATION, MOTION_EASING } from '../theme/motion';
import { StatusBadge, StatusBadgeVariant } from './StatusBadge';
import {
  EventRecord,
  formatEventDate,
  formatRupiah,
  getEventAvailability,
  resolveMediaUrl,
} from '../../services/api';

interface ConcertCardProps {
  event: EventRecord;
  onPress: () => void;
}

export const ConcertCard: React.FC<ConcertCardProps> = ({ event, onPress }) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const { totalAvailable, isClosed, isSoldOut } = getEventAvailability(event);
  const categoriesCount = event.ticketCategories?.length || 0;
  const variant: StatusBadgeVariant = isClosed
    ? 'closed'
    : isSoldOut
      ? 'sold_out'
      : categoriesCount === 0
        ? 'coming_soon'
        : 'tersedia';
  const badgeLabel = isClosed
    ? 'DITUTUP'
    : isSoldOut
      ? 'SOLD OUT'
      : categoriesCount === 0
        ? 'SEGERA'
        : `${totalAvailable} TIKET`;
  const isDisabled = isClosed || isSoldOut;
  const posterUri = resolveMediaUrl(event.image || event.artist?.image);

  const handlePressIn = () => {
    Animated.timing(scaleAnim, {
      toValue: 0.985,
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
        activeOpacity={0.94}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={styles.card}
      >
        <View style={styles.posterBox}>
          {posterUri ? (
            <Image source={{ uri: posterUri }} style={styles.poster} resizeMode="cover" />
          ) : (
            <View style={styles.posterFallback}>
              <Ionicons name="musical-notes" size={38} color={COLORS.yellow400} />
              <Text style={styles.posterFallbackText}>{event.artist?.name || 'CONCERTIX'}</Text>
            </View>
          )}
          <View style={styles.badgeTop}>
            <StatusBadge variant={variant} label={badgeLabel} />
          </View>
        </View>

        <View style={styles.body}>
          <Text style={styles.category} numberOfLines={1}>
            {[event.category || 'Concert', event.genre, event.artist?.name].filter(Boolean).join(' • ').toUpperCase()}
          </Text>
          <Text style={styles.title} numberOfLines={2}>
            {event.title}
          </Text>

          <View style={styles.metaRow}>
            <Ionicons name="calendar-outline" size={14} color={COLORS.blue700} />
            <Text style={styles.metaText} numberOfLines={1}>
              {formatEventDate(event.event_date)}
            </Text>
          </View>
          <View style={[styles.metaRow, { marginBottom: 14 }]}>
            <Ionicons name="location-outline" size={14} color={COLORS.blue700} />
            <Text style={styles.metaText} numberOfLines={1}>
              {event.city ? `${event.location}, ${event.city}` : event.location}
            </Text>
          </View>

          <View style={styles.footer}>
            <View>
              <Text style={styles.priceLabel}>Mulai dari</Text>
              <Text style={styles.priceValue}>
                {event.min_price && Number(event.min_price) > 0 ? formatRupiah(event.min_price) : 'Lihat Harga'}
              </Text>
            </View>
            <View style={[styles.ctaBtn, isDisabled && styles.ctaDisabled]}>
              <Text style={[styles.ctaText, isDisabled && styles.ctaDisabledText]}>
                {isClosed ? 'Ditutup' : isSoldOut ? 'Sold Out' : 'Beli Tiket'}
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
    height: 184,
    backgroundColor: COLORS.blue950,
    position: 'relative',
  },
  poster: {
    width: '100%',
    height: '100%',
  },
  posterFallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.blue900,
    gap: 8,
  },
  posterFallbackText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 1,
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
    gap: 6,
    marginBottom: 4,
  },
  metaText: {
    fontSize: 13,
    color: COLORS.textMuted,
    flexShrink: 1,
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
    minHeight: 42,
    paddingHorizontal: 16,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.blue700,
    justifyContent: 'center',
    alignItems: 'center',
  },
  ctaDisabled: {
    backgroundColor: COLORS.borderSubtle,
  },
  ctaText: {
    color: COLORS.textWhite,
    fontWeight: '700',
    fontSize: 13,
  },
  ctaDisabledText: {
    color: COLORS.textMuted,
  },
});
