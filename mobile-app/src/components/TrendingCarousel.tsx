import React, { useEffect, useState } from 'react';
import { Dimensions, FlatList, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS, SHADOWS, formatIDR } from '../theme/tokens';
import { API_BASE_URL } from '../../services/auth';
import { MOBILE_CONCERTS } from '../data/mockConcerts';
import type { MobileConcertItem } from './ConcertCard';
import { StatusBadge, getSlotBadgeInfo } from './StatusBadge';
import { Skeleton } from './Skeleton';
import { triggerHaptic } from '../utils/haptics';

const { width } = Dimensions.get('window');

interface TrendingItem {
  concert: MobileConcertItem;
  rank: number;
  soldRecent: number;
}

interface TrendingCarouselProps {
  onSelectConcert: (event: MobileConcertItem) => void;
}

export const TrendingCarousel: React.FC<TrendingCarouselProps> = ({ onSelectConcert }) => {
  const [items, setItems] = useState<TrendingItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    fetch(`${API_BASE_URL}/api/concerts/trending?limit=3`)
      .then((res) => res.json())
      .then((json) => {
        if (!mounted) return;
        if (json?.success && Array.isArray(json.data) && json.data.length > 0) {
          const mapped: TrendingItem[] = json.data.map((row: any, idx: number) => {
            const matched = MOBILE_CONCERTS.find((m) => String(m.id) === String(row.id));
            const concert: MobileConcertItem = matched || {
              id: String(row.id),
              title: String(row.title),
              subtitle: String(row.location),
              category: 'Concert',
              date: String(row.event_date),
              time: '19:00 WIB',
              city: String(row.location),
              location: String(row.location),
              price: Number(row.min_price || 0),
              img:
                row.banner_url ||
                'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?q=80&w=800&auto=format&fit=crop',
              quotaTotal: Number(row.total_quota || 100),
              quotaSold: Math.max(0, Number(row.total_quota || 100) - Number(row.remaining_quota || 0)),
              ticketCategories: [{ id: `${row.id}-std`, name: 'Regular', price: Number(row.min_price || 0), quota: Number(row.total_quota || 100), sold: 0 }],
            };
            return {
              concert,
              rank: Number(row.rank || idx + 1),
              soldRecent: Number(row.sold_recent || 0),
            };
          });
          setItems(mapped);
        } else {
          // Graceful fallback using mock concerts with remaining quota > 0
          const fallback: TrendingItem[] = MOBILE_CONCERTS.filter(
            (c) => (c.quotaTotal ?? 100) - (c.quotaSold ?? 0) > 0
          )
            .slice(0, 3)
            .map((c, idx) => ({
              concert: c,
              rank: idx + 1,
              soldRecent: Math.max(24, Math.round((c.quotaSold ?? 50) * 0.25)),
            }));
          setItems(fallback);
        }
      })
      .catch(() => {
        if (mounted) setItems([]);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  if (!loading && items.length === 0) return null;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Ionicons name="flame" size={18} color="#dc2626" />
          <Text style={styles.sectionTitle}>Konser Trending</Text>
        </View>
        <Text style={styles.subtitle}>Paling banyak diburu hari ini</Text>
      </View>

      {loading ? (
        <View style={{ paddingHorizontal: 16 }}>
          <Skeleton width={width * 0.78} height={210} borderRadius={RADIUS.xl} />
        </View>
      ) : (
        <FlatList
          data={items}
          horizontal
          showsHorizontalScrollIndicator={false}
          keyExtractor={(it) => `${it.concert.id}-${it.rank}`}
          snapToInterval={width * 0.78 + 12}
          decelerationRate="fast"
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 8 }}
          renderItem={({ item }) => {
            const totalQ = item.concert.quotaTotal ?? 100;
            const remQ = Math.max(0, totalQ - (item.concert.quotaSold ?? 0));
            const slot = getSlotBadgeInfo(remQ, totalQ);

            return (
              <TouchableOpacity
                activeOpacity={0.9}
                style={styles.card}
                onPress={() => {
                  triggerHaptic('light');
                  onSelectConcert(item.concert);
                }}
              >
                <View style={styles.posterBox}>
                  <Image source={{ uri: item.concert.img }} style={styles.poster} resizeMode="cover" />
                  <View style={styles.badgeOverlay}>
                    <View style={styles.rankBadge}>
                      <Ionicons name="flame" size={12} color={COLORS.textMain} />
                      <Text style={styles.rankText}>Trending #{item.rank}</Text>
                    </View>
                    <StatusBadge variant={slot.variant} label={slot.label} pulse={slot.pulse} />
                  </View>
                </View>

                <View style={styles.body}>
                  <View style={styles.soldRow}>
                    <Ionicons name="flame" size={13} color="#dc2626" />
                    <Text style={styles.soldText}>{item.soldRecent} tiket terjual hari ini</Text>
                  </View>
                  <Text style={styles.title} numberOfLines={1}>
                    {item.concert.title}
                  </Text>
                  <Text style={styles.meta} numberOfLines={1}>
                    {item.concert.date} • {item.concert.location}
                  </Text>
                  <Text style={styles.price}>Mulai dari {formatIDR(item.concert.price)}</Text>
                </View>
              </TouchableOpacity>
            );
          }}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { marginTop: 12, marginBottom: 10 },
  header: { paddingHorizontal: 16, marginBottom: 10 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  sectionTitle: { fontSize: 18, fontWeight: '900', color: COLORS.textMain },
  subtitle: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
  card: {
    width: width * 0.78,
    backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    overflow: 'hidden',
    marginRight: 12,
    ...SHADOWS.card,
  },
  posterBox: { height: 145, backgroundColor: COLORS.blue950, position: 'relative' },
  poster: { width: '100%', height: '100%' },
  badgeOverlay: {
    position: 'absolute',
    top: 10,
    left: 10,
    right: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rankBadge: {
    backgroundColor: COLORS.yellow400,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  rankText: { fontSize: 11, fontWeight: '900', color: COLORS.textMain },
  body: { padding: 14 },
  soldRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 4 },
  soldText: { fontSize: 11, fontWeight: '800', color: '#dc2626' },
  title: { fontSize: 15, fontWeight: '800', color: COLORS.textMain, marginBottom: 2 },
  meta: { fontSize: 12, color: COLORS.textMuted, marginBottom: 6 },
  price: { fontSize: 14, fontWeight: '900', color: COLORS.blue700 },
});
