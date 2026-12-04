import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Image,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types/navigation';
import { COLORS, RADIUS, SHADOWS } from '../src/theme/tokens';
import { ConcertCard } from '../src/components/ConcertCard';
import { ConcertCardSkeleton } from '../src/components/Skeleton';
import { EmptyState } from '../src/components/EmptyState';
import {
  ArtistRecord,
  EventRecord,
  getApiBaseUrl,
  getArtists,
  getEvents,
  resolveMediaUrl,
} from '../services/api';

type Props = NativeStackScreenProps<RootStackParamList, 'Landing'>;

export default function LandingScreen({ navigation }: Props) {
  const [events, setEvents] = useState<EventRecord[]>([]);
  const [artists, setArtists] = useState<ArtistRecord[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const [selectedArtistId, setSelectedArtistId] = useState<number | null>(null);
  const [showAllEvents, setShowAllEvents] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const loadData = useCallback(async () => {
    setErrorMsg('');
    try {
      const [evData, artData] = await Promise.all([getEvents(), getArtists()]);
      setEvents(evData);
      setArtists(artData);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : `Gagal terhubung ke server (${getApiBaseUrl()}).`
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      loadData();
    });
    return unsubscribe;
  }, [navigation, loadData]);

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  const categories = useMemo(() => {
    const set = new Set<string>();
    events.forEach((ev) => {
      if (ev.category?.trim()) set.add(ev.category.trim());
    });
    return ['Semua', ...Array.from(set)];
  }, [events]);

  const filteredEvents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return events.filter((ev) => {
      if (selectedArtistId && ev.artist_id !== selectedArtistId) {
        return false;
      }
      if (
        selectedCategory !== 'Semua' &&
        (ev.category || '').toLowerCase() !== selectedCategory.toLowerCase() &&
        !(ev.genre || '').toLowerCase().includes(selectedCategory.toLowerCase())
      ) {
        return false;
      }
      if (!q) return true;
      return (
        ev.title.toLowerCase().includes(q) ||
        ev.location.toLowerCase().includes(q) ||
        (ev.city || '').toLowerCase().includes(q) ||
        (ev.artist?.name || '').toLowerCase().includes(q) ||
        (ev.genre || '').toLowerCase().includes(q)
      );
    });
  }, [events, searchQuery, selectedCategory, selectedArtistId]);

  const visibleEvents = showAllEvents ? filteredEvents : filteredEvents.slice(0, 6);
  const hasActiveFilters = Boolean(searchQuery.trim() || selectedCategory !== 'Semua' || selectedArtistId);

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('Semua');
    setSelectedArtistId(null);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right', 'bottom']}>
      <View style={styles.header}>
        <View style={styles.brandRow}>
          <View style={styles.logoBadge}>
            <Ionicons name="ticket" size={18} color={COLORS.blue900} />
          </View>
          <View style={styles.brandTextWrap}>
            <Text style={styles.brandText} numberOfLines={1}>
              CONCERTIX
            </Text>
            <Text style={styles.brandSub} numberOfLines={1}>
              Tiket Konser Resmi
            </Text>
          </View>
        </View>
        <View style={styles.headerActions}>
          <TouchableOpacity
            style={styles.btnLoginSm}
            activeOpacity={0.85}
            onPress={() => navigation.navigate('Login')}
          >
            <Text style={styles.btnLoginSmText}>Masuk</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.btnRegSm}
            activeOpacity={0.85}
            onPress={() => navigation.navigate('Register')}
          >
            <Text style={styles.btnRegSmText}>Daftar</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.blue700} />}
        contentContainerStyle={styles.scrollBody}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.heroCard}>
          <View style={styles.heroPill}>
            <View style={styles.heroDot} />
            <Text style={styles.heroPillText}>PLATFORM TIKET KONSER RESMI</Text>
          </View>

          <Text style={styles.heroTitle}>
            Nikmati Konser Favoritmu Dengan <Text style={styles.heroAccent}>Akses Instan</Text>
          </Text>
          <Text style={styles.heroDesc}>
            Pesan tiket konser resmi dari musisi terbaik Indonesia dengan E-Ticket QR terenkripsi dan stok real-time.
          </Text>

          <View style={styles.heroStatsRow}>
            <View style={styles.heroStatPill}>
              <Text style={styles.heroStatVal}>{events.length}</Text>
              <Text style={styles.heroStatLbl}>Event Aktif</Text>
            </View>
            <View style={styles.heroStatPill}>
              <Text style={styles.heroStatVal}>{artists.length}</Text>
              <Text style={styles.heroStatLbl}>Artis Lineup</Text>
            </View>
            <View style={styles.heroStatPill}>
              <Text style={styles.heroStatVal}>100%</Text>
              <Text style={styles.heroStatLbl}>QR Resmi</Text>
            </View>
          </View>

          <View style={styles.heroCtaRow}>
            <TouchableOpacity
              style={styles.primaryCta}
              activeOpacity={0.9}
              onPress={() => navigation.navigate('Register')}
            >
              <Text style={styles.primaryCtaText}>Daftar & Beli Tiket</Text>
              <Ionicons name="arrow-forward" size={16} color={COLORS.blue950} />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.secondaryCta}
              activeOpacity={0.85}
              onPress={() => navigation.navigate('Login')}
            >
              <Text style={styles.secondaryCtaText}>Masuk</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.trustGrid}>
            <View style={styles.trustItem}>
              <Ionicons name="shield-checkmark" size={15} color={COLORS.yellow400} />
              <Text style={styles.trustText}>QR Resmi Anti Palsu</Text>
            </View>
            <View style={styles.trustItem}>
              <Ionicons name="flash" size={15} color={COLORS.yellow400} />
              <Text style={styles.trustText}>Stok Real-Time</Text>
            </View>
          </View>
        </View>

        {!!errorMsg && (
          <View style={styles.errorCard}>
            <View style={styles.errorHeader}>
              <Ionicons name="cloud-offline-outline" size={20} color={COLORS.danger} />
              <Text style={styles.errorTitle}>Koneksi Backend Belum Tersinkron</Text>
            </View>
            <Text style={styles.errorDesc}>{errorMsg}</Text>
            <TouchableOpacity
              style={styles.retryBtn}
              activeOpacity={0.85}
              onPress={() => {
                setLoading(true);
                loadData();
              }}
            >
              <Ionicons name="refresh" size={15} color="#ffffff" />
              <Text style={styles.retryBtnText}>Coba Hubungkan Ulang</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.searchWrap}>
          <Ionicons name="search" size={18} color={COLORS.textMuted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Cari konser, artis, kota, atau venue..."
            placeholderTextColor={COLORS.textLight}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {!!searchQuery && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={18} color={COLORS.textMuted} />
            </TouchableOpacity>
          )}
        </View>

        {categories.length > 1 && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterChips}
          >
            {categories.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <TouchableOpacity
                  key={cat}
                  style={[styles.chip, active && styles.chipActive]}
                  activeOpacity={0.85}
                  onPress={() => setSelectedCategory(cat)}
                >
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>{cat}</Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        )}

        {artists.length > 0 && (
          <View style={styles.artistsSection}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Lineup Artis</Text>
              {selectedArtistId ? (
                <TouchableOpacity onPress={() => setSelectedArtistId(null)}>
                  <Text style={styles.resetLink}>Reset Artis</Text>
                </TouchableOpacity>
              ) : (
                <Text style={styles.sectionCount}>{artists.length} Artis</Text>
              )}
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.artistList}
            >
              {artists.map((artist) => {
                const avatar = resolveMediaUrl(artist.image);
                const isActive = selectedArtistId === artist.id;
                return (
                  <TouchableOpacity
                    key={artist.id}
                    style={[styles.artistCard, isActive && styles.artistCardActive]}
                    activeOpacity={0.85}
                    onPress={() => setSelectedArtistId(isActive ? null : artist.id)}
                  >
                    {avatar ? (
                      <Image source={{ uri: avatar }} style={styles.artistImg} resizeMode="cover" />
                    ) : (
                      <View style={styles.artistFallback}>
                        <Ionicons name="musical-note" size={24} color={COLORS.blue700} />
                      </View>
                    )}
                    <Text style={styles.artistName} numberOfLines={1}>
                      {artist.name}
                    </Text>
                    <Text style={styles.artistGenre} numberOfLines={1}>
                      {artist.genre || 'Live Performer'}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        )}

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Jadwal Konser Tersedia</Text>
          <View style={styles.sectionRight}>
            {hasActiveFilters && (
              <TouchableOpacity onPress={resetFilters}>
                <Text style={styles.resetLink}>Reset</Text>
              </TouchableOpacity>
            )}
            <Text style={styles.sectionCount}>{filteredEvents.length} Event</Text>
          </View>
        </View>

        {loading ? (
          <View>
            <ConcertCardSkeleton />
            <ConcertCardSkeleton />
          </View>
        ) : filteredEvents.length === 0 ? (
          <EmptyState
            title={hasActiveFilters ? 'Event tidak ditemukan' : 'Belum ada konser tersedia'}
            description={
              hasActiveFilters
                ? 'Ubah kata kunci pencarian atau reset filter untuk melihat jadwal konser lainnya.'
                : 'Jadwal konser terbaru akan otomatis tampil di sini setelah ditambahkan oleh admin.'
            }
            ctaLabel={hasActiveFilters ? 'Reset Filter' : 'Muat Ulang'}
            onCtaPress={hasActiveFilters ? resetFilters : onRefresh}
            iconName={hasActiveFilters ? 'search-outline' : 'calendar-outline'}
          />
        ) : (
          <View>
            {visibleEvents.map((ev) => (
              <ConcertCard
                key={ev.id}
                event={ev}
                onPress={() => navigation.navigate('EventDetail', { eventId: ev.id })}
              />
            ))}

            {filteredEvents.length > 6 && (
              <TouchableOpacity
                style={styles.showMoreBtn}
                activeOpacity={0.85}
                onPress={() => setShowAllEvents((v) => !v)}
              >
                <Text style={styles.showMoreText}>
                  {showAllEvents
                    ? 'Tampilkan Lebih Sedikit'
                    : `Lihat Semua (${filteredEvents.length} Konser)`}
                </Text>
                <Ionicons
                  name={showAllEvents ? 'chevron-up' : 'chevron-down'}
                  size={16}
                  color={COLORS.blue700}
                />
              </TouchableOpacity>
            )}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bgPage },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: COLORS.bgCard,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1, minWidth: 0 },
  brandTextWrap: { flexShrink: 1, minWidth: 0 },
  logoBadge: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: COLORS.yellow400,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  brandText: { fontSize: 15, fontWeight: '900', color: COLORS.blue900, letterSpacing: 0.6 },
  brandSub: { fontSize: 10, fontWeight: '600', color: COLORS.textMuted },
  headerActions: { flexDirection: 'row', gap: 8, flexShrink: 0 },
  btnLoginSm: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    backgroundColor: COLORS.bgCard,
  },
  btnLoginSmText: { fontSize: 12, fontWeight: '700', color: COLORS.textMain },
  btnRegSm: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.blue700,
  },
  btnRegSmText: { fontSize: 12, fontWeight: '700', color: '#ffffff' },
  scrollBody: { padding: 16, paddingBottom: 32 },
  heroCard: {
    backgroundColor: COLORS.blue900,
    borderRadius: RADIUS.xxl,
    padding: 20,
    marginBottom: 16,
    ...SHADOWS.card,
  },
  heroPill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.12)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.full,
    gap: 6,
    marginBottom: 12,
  },
  heroDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: COLORS.yellow400 },
  heroPillText: { fontSize: 10, fontWeight: '800', color: COLORS.yellow400, letterSpacing: 0.7 },
  heroTitle: { fontSize: 23, fontWeight: '900', color: '#ffffff', lineHeight: 30, marginBottom: 8 },
  heroAccent: { color: COLORS.yellow400 },
  heroDesc: { fontSize: 13, color: '#cbd5e1', lineHeight: 19, marginBottom: 14 },
  heroStatsRow: { flexDirection: 'row', gap: 8, marginBottom: 14 },
  heroStatPill: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: RADIUS.lg,
    paddingVertical: 9,
    paddingHorizontal: 10,
  },
  heroStatVal: { fontSize: 15, fontWeight: '900', color: COLORS.yellow400 },
  heroStatLbl: { fontSize: 10, fontWeight: '600', color: '#e2e8f0', marginTop: 2 },
  heroCtaRow: { flexDirection: 'row', gap: 10, marginBottom: 14 },
  primaryCta: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.yellow400,
    paddingVertical: 13,
    paddingHorizontal: 12,
    borderRadius: RADIUS.lg,
  },
  primaryCtaText: { fontSize: 13, fontWeight: '800', color: COLORS.blue950 },
  secondaryCta: {
    paddingHorizontal: 18,
    paddingVertical: 13,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.32)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  secondaryCtaText: { fontSize: 13, fontWeight: '700', color: '#ffffff' },
  trustGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.12)',
    paddingTop: 12,
  },
  trustItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  trustText: { fontSize: 12, fontWeight: '600', color: '#e2e8f0' },
  errorCard: {
    backgroundColor: COLORS.dangerBg,
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    borderColor: '#fecaca',
    padding: 16,
    marginBottom: 16,
  },
  errorHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 },
  errorTitle: { fontSize: 14, fontWeight: '800', color: COLORS.danger },
  errorDesc: { fontSize: 12, color: '#991b1b', lineHeight: 18, marginBottom: 12 },
  retryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    backgroundColor: COLORS.danger,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: RADIUS.lg,
  },
  retryBtnText: { fontSize: 12, fontWeight: '700', color: '#ffffff' },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.bgCard,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    borderRadius: RADIUS.xl,
    paddingHorizontal: 14,
    minHeight: 46,
    marginBottom: 12,
  },
  searchInput: { flex: 1, fontSize: 14, color: COLORS.textMain, paddingVertical: 8 },
  filterChips: { gap: 8, paddingBottom: 14 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.bgCard,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  chipActive: { backgroundColor: COLORS.blue700, borderColor: COLORS.blue700 },
  chipText: { fontSize: 12, fontWeight: '700', color: COLORS.textMuted },
  chipTextActive: { color: '#ffffff' },
  artistsSection: { marginBottom: 18 },
  artistList: { gap: 10, paddingRight: 10 },
  artistCard: {
    width: 108,
    backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.xl,
    padding: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  artistCardActive: {
    borderColor: COLORS.blue700,
    borderWidth: 2,
    backgroundColor: COLORS.blue50,
  },
  artistImg: { width: 60, height: 60, borderRadius: 30, marginBottom: 8 },
  artistFallback: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: COLORS.blue50,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  artistName: { fontSize: 12, fontWeight: '800', color: COLORS.textMain },
  artistGenre: { fontSize: 11, color: COLORS.textMuted, marginTop: 2 },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionRight: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  sectionTitle: { fontSize: 17, fontWeight: '800', color: COLORS.textMain },
  sectionCount: { fontSize: 12, fontWeight: '700', color: COLORS.blue700 },
  resetLink: { fontSize: 12, fontWeight: '700', color: COLORS.danger },
  showMoreBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.blue50,
    borderWidth: 1,
    borderColor: COLORS.blue200,
    borderRadius: RADIUS.xl,
    paddingVertical: 13,
    marginTop: 4,
  },
  showMoreText: { fontSize: 13, fontWeight: '800', color: COLORS.blue700 },
});
