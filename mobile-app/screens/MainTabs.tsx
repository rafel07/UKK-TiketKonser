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
import { MainTabKey, RootStackParamList } from '../types/navigation';
import { COLORS, RADIUS, SHADOWS } from '../src/theme/tokens';
import { ConcertCard } from '../src/components/ConcertCard';
import { ConcertCardSkeleton } from '../src/components/Skeleton';
import { EmptyState } from '../src/components/EmptyState';
import { QRModal } from '../src/components/QRModal';
import { StatusBadge } from '../src/components/StatusBadge';
import {
  ApiError,
  ArtistRecord,
  EventRecord,
  OrderRecord,
  TicketRecord,
  UserProfile,
  clearAuthSession,
  formatEventDate,
  formatRupiah,
  getApiBaseUrl,
  getArtists,
  getAuthToken,
  getEvents,
  getMe,
  getMyOrders,
  getMyTickets,
  getStoredUser,
  resolveMediaUrl,
} from '../services/api';

type Props = NativeStackScreenProps<RootStackParamList, 'MainTabs'>;

export default function MainTabsScreen({ navigation, route }: Props) {
  const [activeTab, setActiveTab] = useState<MainTabKey>(route.params?.initialTab || 'Home');
  const [selectedArtistId, setSelectedArtistId] = useState<number | null>(route.params?.artistId || null);
  const [selectedCategory, setSelectedCategory] = useState<string>('Semua');
  const [ticketFilter, setTicketFilter] = useState<'all' | 'valid' | 'used'>('all');
  const [user, setUser] = useState<UserProfile | null>(null);
  const [artists, setArtists] = useState<ArtistRecord[]>([]);
  const [events, setEvents] = useState<EventRecord[]>([]);
  const [tickets, setTickets] = useState<TicketRecord[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [qrTicket, setQrTicket] = useState<TicketRecord | null>(null);

  useEffect(() => {
    if (route.params?.initialTab) {
      setActiveTab(route.params.initialTab);
    }
    if (route.params?.artistId !== undefined) {
      setSelectedArtistId(route.params.artistId || null);
    }
  }, [route.params]);

  const loadAll = useCallback(async () => {
    setErrorMsg('');
    try {
      const [token, storedUser] = await Promise.all([getAuthToken(), getStoredUser()]);
      setUser(storedUser);

      const [artistRows, eventRows] = await Promise.all([getArtists(), getEvents()]);
      setArtists(artistRows);
      setEvents(eventRows);

      if (token) {
        try {
          const freshUser = await getMe();
          setUser(freshUser);
          const [ticketRows, orderRows] = await Promise.all([
            getMyTickets(),
            getMyOrders(),
          ]);
          setTickets(ticketRows);
          setOrders(orderRows);
        } catch (authErr) {
          if (authErr instanceof ApiError && authErr.status === 401) {
            await clearAuthSession();
            navigation.reset({ index: 0, routes: [{ name: 'Landing' }] });
            return;
          }
          setErrorMsg(
            authErr instanceof Error ? authErr.message : 'Gagal memuat data akun.'
          );
        }
      } else {
        setTickets([]);
        setOrders([]);
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : `Tidak dapat terhubung ke server (${getApiBaseUrl()}).`
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [navigation]);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      loadAll();
    });
    return unsubscribe;
  }, [navigation, loadAll]);

  const onRefresh = () => {
    setRefreshing(true);
    loadAll();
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
  }, [events, searchQuery, selectedArtistId, selectedCategory]);

  const validTicketsCount = useMemo(
    () => tickets.filter((t) => t.status === 'VALID').length,
    [tickets]
  );

  const usedTicketsCount = useMemo(
    () => tickets.filter((t) => t.status === 'USED').length,
    [tickets]
  );

  const filteredTickets = useMemo(() => {
    if (ticketFilter === 'valid') return tickets.filter((t) => t.status === 'VALID');
    if (ticketFilter === 'used') return tickets.filter((t) => t.status === 'USED');
    return tickets;
  }, [tickets, ticketFilter]);

  const initials = useMemo(() => {
    if (!user?.name) return 'U';
    return user.name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join('');
  }, [user]);

  const renderOrderBadge = (status: string) => {
    const upper = status.toUpperCase();
    if (upper === 'PAID' || upper === 'COMPLETED') return <StatusBadge variant="paid" />;
    if (upper === 'PENDING') return <StatusBadge variant="pending" />;
    if (upper === 'EXPIRED' || upper === 'CANCELLED' || upper === 'FAILED' || upper === 'REFUNDED') {
      return <StatusBadge variant="expired" label={upper === 'EXPIRED' ? 'KADALUARSA' : upper === 'CANCELLED' ? 'DIBATALKAN' : upper} />;
    }
    return <StatusBadge variant="pending" label={upper} />;
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right', 'bottom']}>
      <View style={styles.topHeader}>
        <View style={styles.brandRow}>
          <View style={styles.logoBadge}>
            <Ionicons name="ticket" size={18} color={COLORS.blue900} />
          </View>
          <View style={styles.brandTextWrap}>
            <Text style={styles.brandText} numberOfLines={1}>
              CONCERTIX
            </Text>
            <Text style={styles.brandSub} numberOfLines={1}>
              Hai, {user?.name || 'Pengunjung'}
            </Text>
          </View>
        </View>
        <TouchableOpacity
          style={styles.profileBtn}
          activeOpacity={0.85}
          onPress={() => navigation.navigate('Profile')}
        >
          <Text style={styles.profileInitials}>{initials}</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.blue700} />}
        contentContainerStyle={styles.scrollBody}
        keyboardShouldPersistTaps="handled"
      >
        {!!errorMsg && !loading && (
          <View style={styles.errorCard}>
            <View style={styles.errorHeader}>
              <Ionicons name="cloud-offline-outline" size={20} color={COLORS.danger} />
              <Text style={styles.errorTitle}>Sinkronisasi Backend Bermasalah</Text>
            </View>
            <Text style={styles.errorDesc}>{errorMsg}</Text>
            <TouchableOpacity
              style={styles.retryBtn}
              activeOpacity={0.85}
              onPress={() => {
                setLoading(true);
                loadAll();
              }}
            >
              <Ionicons name="refresh" size={15} color="#ffffff" />
              <Text style={styles.retryBtnText}>Muat Ulang</Text>
            </TouchableOpacity>
          </View>
        )}

        {loading ? (
          <View>
            <ConcertCardSkeleton />
            <ConcertCardSkeleton />
          </View>
        ) : null}

        {!loading && activeTab === 'Home' && (
          <View>
            <View style={styles.homeBanner}>
              <Text style={styles.homeBannerTag}>LIVE EXPERIENCE</Text>
              <Text style={styles.homeBannerTitle}>Temukan Konser Favoritmu</Text>
              <Text style={styles.homeBannerSub}>
                Semua tiket terhubung real-time dengan kuota resmi dan E-Ticket QR terverifikasi.
              </Text>
              <View style={styles.bannerStats}>
                <View style={styles.statPill}>
                  <Text style={styles.statNumber}>{events.length}</Text>
                  <Text style={styles.statLabel}>Event Aktif</Text>
                </View>
                <View style={styles.statPill}>
                  <Text style={styles.statNumber}>{artists.length}</Text>
                  <Text style={styles.statLabel}>Artis Lineup</Text>
                </View>
                <View style={styles.statPill}>
                  <Text style={styles.statNumber}>{validTicketsCount}</Text>
                  <Text style={styles.statLabel}>Tiket Aktif</Text>
                </View>
              </View>
            </View>

            <View style={styles.searchWrap}>
              <Ionicons name="search" size={18} color={COLORS.textMuted} />
              <TextInput
                style={styles.searchInput}
                placeholder="Cari konser, artis, atau kota..."
                placeholderTextColor={COLORS.textLight}
                value={searchQuery}
                onChangeText={setSearchQuery}
                returnKeyType="search"
                onSubmitEditing={() => setActiveTab('Events')}
              />
              {!!searchQuery && (
                <TouchableOpacity onPress={() => setSearchQuery('')}>
                  <Ionicons name="close-circle" size={18} color={COLORS.textMuted} />
                </TouchableOpacity>
              )}
              <TouchableOpacity
                style={styles.searchGoBtn}
                onPress={() => setActiveTab('Events')}
              >
                <Text style={styles.searchGoText}>Cari</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Lineup Artis</Text>
              {selectedArtistId ? (
                <TouchableOpacity onPress={() => setSelectedArtistId(null)}>
                  <Text style={styles.resetFilter}>Reset Filter</Text>
                </TouchableOpacity>
              ) : (
                <Text style={styles.countLabel}>{artists.length} Artis</Text>
              )}
            </View>

            {artists.length === 0 ? (
              <View style={styles.miniEmpty}>
                <Text style={styles.miniEmptyText}>Belum ada artis terdaftar dari admin.</Text>
              </View>
            ) : (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.artistScroll}
              >
                {artists.map((artist) => {
                  const avatar = resolveMediaUrl(artist.image);
                  const isActive = selectedArtistId === artist.id;
                  return (
                    <TouchableOpacity
                      key={artist.id}
                      style={[styles.artistCard, isActive && styles.artistCardActive]}
                      activeOpacity={0.85}
                      onPress={() => {
                        setSelectedArtistId(isActive ? null : artist.id);
                        setActiveTab('Events');
                      }}
                    >
                      {avatar ? (
                        <Image source={{ uri: avatar }} style={styles.artistAvatar} resizeMode="cover" />
                      ) : (
                        <View style={styles.artistAvatarFallback}>
                          <Ionicons name="musical-note" size={24} color={COLORS.blue700} />
                        </View>
                      )}
                      <Text style={styles.artistName} numberOfLines={1}>
                        {artist.name}
                      </Text>
                      <Text style={styles.artistGenre} numberOfLines={1}>
                        {artist.genre || 'Live Music'}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            )}

            <View style={[styles.sectionHeader, { marginTop: 18 }]}>
              <Text style={styles.sectionTitle}>Konser Terbaru</Text>
              <TouchableOpacity onPress={() => setActiveTab('Events')}>
                <Text style={styles.linkMore}>Lihat Semua</Text>
              </TouchableOpacity>
            </View>

            {events.length === 0 ? (
              <EmptyState
                title="Belum ada jadwal konser"
                description="Admin belum menambahkan jadwal konser terbaru. Tarik layar ke bawah untuk menyegarkan."
                ctaLabel="Muat Ulang"
                onCtaPress={onRefresh}
                iconName="musical-notes-outline"
              />
            ) : (
              events.slice(0, 5).map((ev) => (
                <ConcertCard
                  key={ev.id}
                  event={ev}
                  onPress={() => navigation.navigate('EventDetail', { eventId: ev.id })}
                />
              ))
            )}
          </View>
        )}

        {!loading && activeTab === 'Events' && (
          <View>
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
                      onPress={() => setSelectedCategory(cat)}
                    >
                      <Text style={[styles.chipText, active && styles.chipTextActive]}>{cat}</Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            )}

            {artists.length > 0 && (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.filterChips}
              >
                <TouchableOpacity
                  style={[styles.chip, !selectedArtistId && styles.chipActive]}
                  onPress={() => setSelectedArtistId(null)}
                >
                  <Text style={[styles.chipText, !selectedArtistId && styles.chipTextActive]}>Semua Artis</Text>
                </TouchableOpacity>
                {artists.map((artist) => {
                  const active = selectedArtistId === artist.id;
                  return (
                    <TouchableOpacity
                      key={artist.id}
                      style={[styles.chip, active && styles.chipActive]}
                      onPress={() => setSelectedArtistId(active ? null : artist.id)}
                    >
                      <Text style={[styles.chipText, active && styles.chipTextActive]}>{artist.name}</Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            )}

            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Daftar Events</Text>
              <Text style={styles.countLabel}>{filteredEvents.length} Ditemukan</Text>
            </View>

            {filteredEvents.length === 0 ? (
              <EmptyState
                title="Event tidak ditemukan"
                description="Ubah kata kunci pencarian atau reset filter untuk melihat jadwal konser lainnya."
                ctaLabel="Reset Filter"
                onCtaPress={() => {
                  setSearchQuery('');
                  setSelectedCategory('Semua');
                  setSelectedArtistId(null);
                }}
                iconName="search-outline"
              />
            ) : (
              filteredEvents.map((ev) => (
                <ConcertCard
                  key={ev.id}
                  event={ev}
                  onPress={() => navigation.navigate('EventDetail', { eventId: ev.id })}
                />
              ))
            )}
          </View>
        )}

        {!loading && activeTab === 'Tiket' && (
          <View>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Tiket Saya ({tickets.length})</Text>
              <Text style={styles.countLabel}>{validTicketsCount} Valid</Text>
            </View>

            {tickets.length > 0 && (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.filterChips}
              >
                <TouchableOpacity
                  style={[styles.chip, ticketFilter === 'all' && styles.chipActive]}
                  onPress={() => setTicketFilter('all')}
                >
                  <Text style={[styles.chipText, ticketFilter === 'all' && styles.chipTextActive]}>
                    Semua ({tickets.length})
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.chip, ticketFilter === 'valid' && styles.chipActive]}
                  onPress={() => setTicketFilter('valid')}
                >
                  <Text style={[styles.chipText, ticketFilter === 'valid' && styles.chipTextActive]}>
                    Aktif ({validTicketsCount})
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.chip, ticketFilter === 'used' && styles.chipActive]}
                  onPress={() => setTicketFilter('used')}
                >
                  <Text style={[styles.chipText, ticketFilter === 'used' && styles.chipTextActive]}>
                    Terpakai ({usedTicketsCount})
                  </Text>
                </TouchableOpacity>
              </ScrollView>
            )}

            {filteredTickets.length === 0 ? (
              <EmptyState
                title={tickets.length === 0 ? 'Belum ada E-Ticket' : 'Tidak ada tiket pada kategori ini'}
                description={
                  tickets.length === 0
                    ? 'Setelah pembayaran pesanan terkonfirmasi, E-Ticket resmi Anda beserta QR Code akan tampil di sini.'
                    : 'Pilih filter status tiket lain untuk melihat tiket Anda.'
                }
                ctaLabel={tickets.length === 0 ? 'Cari Konser' : 'Tampilkan Semua'}
                onCtaPress={() => (tickets.length === 0 ? setActiveTab('Events') : setTicketFilter('all'))}
                iconName="ticket-outline"
              />
            ) : (
              filteredTickets.map((t) => (
                <TouchableOpacity
                  key={t.id}
                  style={styles.ticketCard}
                  activeOpacity={0.9}
                  onPress={() =>
                    setQrTicket({
                      ...t,
                      holder_name: t.holder_name || user?.name || '-',
                    })
                  }
                >
                  <View style={styles.ticketTop}>
                    <StatusBadge
                      variant={t.status === 'VALID' ? 'active' : t.status === 'USED' ? 'used' : 'expired'}
                    />
                    <Text style={styles.ticketCode}>{t.ticket_code}</Text>
                  </View>

                  <Text style={styles.ticketTitle}>{t.event_title}</Text>
                  <Text style={styles.ticketCategory}>
                    {t.category_name} • {t.holder_name || user?.name || '-'}
                  </Text>
                  <Text style={styles.ticketMeta}>
                    {formatEventDate(t.event_date)} • {t.venue_name}
                  </Text>

                  <View style={styles.ticketBottom}>
                    <Text style={styles.ticketPrice}>{formatRupiah(t.price)}</Text>
                    <View style={styles.qrBtn}>
                      <Ionicons name="qr-code-outline" size={16} color="#ffffff" />
                      <Text style={styles.qrBtnText}>Buka QR</Text>
                    </View>
                  </View>
                </TouchableOpacity>
              ))
            )}
          </View>
        )}

        {!loading && activeTab === 'Pesanan' && (
          <View>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Riwayat Pesanan</Text>
              <Text style={styles.countLabel}>{orders.length} Pesanan</Text>
            </View>

            {orders.length === 0 ? (
              <EmptyState
                title="Belum ada pesanan"
                description="Semua transaksi pemesanan tiket konser Anda akan tercatat secara otomatis di sini."
                ctaLabel="Jelajahi Konser"
                onCtaPress={() => setActiveTab('Events')}
                iconName="receipt-outline"
              />
            ) : (
              orders.map((ord) => {
                const items = ord.items || ord.orderItems || [];
                const firstItem = items[0];
                const totalQty = items.reduce((sum, it) => sum + Number(it.quantity || 0), 0) || 1;
                const catSummary = items
                  .map((it) => `${it.category_name || it.ticketCategory?.name || 'Tiket'} (${it.quantity}x)`)
                  .join(', ');
                const isPending = String(ord.status).toUpperCase() === 'PENDING';
                return (
                  <View key={ord.id} style={styles.orderCard}>
                    <View style={styles.orderHeader}>
                      <Text style={styles.orderCode}>{ord.orderCode}</Text>
                      {renderOrderBadge(ord.status)}
                    </View>

                    <Text style={styles.orderEvent}>
                      {firstItem?.event_title || firstItem?.ticketCategory?.event?.title || 'Tiket Konser Concertix'}
                    </Text>
                    <Text style={styles.orderMeta}>
                      {catSummary || `${totalQty} tiket`} • {ord.paymentMethod}
                    </Text>

                    <View style={styles.orderFooter}>
                      <View>
                        <Text style={styles.orderTotalLabel}>Total Pembayaran</Text>
                        <Text style={styles.orderTotal}>{formatRupiah(ord.totalAmount)}</Text>
                      </View>
                      <View style={styles.orderActions}>
                        {isPending ? (
                          <TouchableOpacity
                            style={styles.payNowBtn}
                            onPress={() => navigation.navigate('Payment', { orderIdOrCode: ord.orderCode })}
                          >
                            <Text style={styles.payNowText}>Bayar</Text>
                          </TouchableOpacity>
                        ) : null}
                        <TouchableOpacity
                          style={styles.detailOrderBtn}
                          onPress={() => navigation.navigate('OrderDetail', { orderIdOrCode: ord.orderCode })}
                        >
                          <Text style={styles.detailOrderText}>Detail</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  </View>
                );
              })
            )}
          </View>
        )}
      </ScrollView>

      <View style={styles.bottomBar}>
        <TouchableOpacity
          style={styles.tabBtn}
          activeOpacity={0.8}
          onPress={() => setActiveTab('Home')}
        >
          <Ionicons
            name={activeTab === 'Home' ? 'home' : 'home-outline'}
            size={20}
            color={activeTab === 'Home' ? COLORS.blue700 : COLORS.textMuted}
          />
          <Text style={[styles.tabLabel, activeTab === 'Home' && styles.tabLabelActive]} numberOfLines={1}>
            Home
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.tabBtn}
          activeOpacity={0.8}
          onPress={() => setActiveTab('Events')}
        >
          <Ionicons
            name={activeTab === 'Events' ? 'calendar' : 'calendar-outline'}
            size={20}
            color={activeTab === 'Events' ? COLORS.blue700 : COLORS.textMuted}
          />
          <Text style={[styles.tabLabel, activeTab === 'Events' && styles.tabLabelActive]} numberOfLines={1}>
            Events
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.tabBtn}
          activeOpacity={0.8}
          onPress={() => setActiveTab('Tiket')}
        >
          <View style={styles.tabIconWrap}>
            <Ionicons
              name={activeTab === 'Tiket' ? 'ticket' : 'ticket-outline'}
              size={20}
              color={activeTab === 'Tiket' ? COLORS.blue700 : COLORS.textMuted}
            />
            {tickets.length > 0 && (
              <View style={styles.tabBadge}>
                <Text style={styles.tabBadgeText}>{tickets.length > 99 ? '99+' : tickets.length}</Text>
              </View>
            )}
          </View>
          <Text style={[styles.tabLabel, activeTab === 'Tiket' && styles.tabLabelActive]} numberOfLines={1}>
            Tiket Saya
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.tabBtn}
          activeOpacity={0.8}
          onPress={() => setActiveTab('Pesanan')}
        >
          <Ionicons
            name={activeTab === 'Pesanan' ? 'receipt' : 'receipt-outline'}
            size={20}
            color={activeTab === 'Pesanan' ? COLORS.blue700 : COLORS.textMuted}
          />
          <Text style={[styles.tabLabel, activeTab === 'Pesanan' && styles.tabLabelActive]} numberOfLines={1}>
            Pesanan
          </Text>
        </TouchableOpacity>
      </View>

      <QRModal visible={!!qrTicket} ticket={qrTicket} onClose={() => setQrTicket(null)} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bgPage },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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
  brandText: { fontSize: 15, fontWeight: '900', color: COLORS.blue900, letterSpacing: 0.5 },
  brandSub: { fontSize: 11, fontWeight: '600', color: COLORS.textMuted },
  profileBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.blue700,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  profileInitials: { fontSize: 13, fontWeight: '800', color: '#ffffff' },
  scrollBody: { padding: 16, paddingBottom: 24 },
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
  homeBanner: {
    backgroundColor: COLORS.blue900,
    borderRadius: RADIUS.xxl,
    padding: 20,
    marginBottom: 14,
    ...SHADOWS.card,
  },
  homeBannerTag: { fontSize: 10, fontWeight: '800', color: COLORS.yellow400, letterSpacing: 1 },
  homeBannerTitle: { fontSize: 21, fontWeight: '900', color: '#ffffff', marginTop: 6 },
  homeBannerSub: { fontSize: 12, color: '#cbd5e1', lineHeight: 18, marginTop: 6, marginBottom: 14 },
  bannerStats: { flexDirection: 'row', gap: 8 },
  statPill: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: RADIUS.lg,
    paddingVertical: 10,
    paddingHorizontal: 10,
  },
  statNumber: { fontSize: 16, fontWeight: '900', color: COLORS.yellow400 },
  statLabel: { fontSize: 10, fontWeight: '600', color: '#e2e8f0', marginTop: 2 },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: { fontSize: 17, fontWeight: '800', color: COLORS.textMain },
  linkMore: { fontSize: 12, fontWeight: '700', color: COLORS.blue700 },
  resetFilter: { fontSize: 12, fontWeight: '700', color: COLORS.danger },
  countLabel: { fontSize: 12, fontWeight: '700', color: COLORS.blue700 },
  miniEmpty: {
    backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.xl,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  miniEmptyText: { fontSize: 13, color: COLORS.textMuted, textAlign: 'center' },
  artistScroll: { gap: 12, paddingRight: 8 },
  artistCard: {
    width: 112,
    backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.xl,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  artistCardActive: { borderColor: COLORS.blue700, backgroundColor: COLORS.blue50 },
  artistAvatar: { width: 62, height: 62, borderRadius: 31, marginBottom: 8 },
  artistAvatarFallback: {
    width: 62,
    height: 62,
    borderRadius: 31,
    backgroundColor: COLORS.blue50,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  artistName: { fontSize: 13, fontWeight: '800', color: COLORS.textMain },
  artistGenre: { fontSize: 11, color: COLORS.textMuted, marginTop: 2 },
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
    marginBottom: 14,
  },
  searchInput: { flex: 1, fontSize: 14, color: COLORS.textMain, paddingVertical: 8 },
  searchGoBtn: {
    backgroundColor: COLORS.blue700,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADIUS.md,
  },
  searchGoText: { fontSize: 12, fontWeight: '700', color: '#ffffff' },
  filterChips: { gap: 8, paddingBottom: 12 },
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
  ticketCard: {
    backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.xl,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    marginBottom: 14,
    ...SHADOWS.card,
  },
  ticketTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  ticketCode: { fontSize: 12, fontWeight: '800', color: COLORS.textMuted },
  ticketTitle: { fontSize: 17, fontWeight: '800', color: COLORS.textMain, marginBottom: 4 },
  ticketCategory: { fontSize: 13, fontWeight: '700', color: COLORS.blue700, marginBottom: 4 },
  ticketMeta: { fontSize: 12, color: COLORS.textMuted, marginBottom: 14 },
  ticketBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: COLORS.borderSubtle,
    paddingTop: 12,
  },
  ticketPrice: { fontSize: 15, fontWeight: '800', color: COLORS.textMain },
  qrBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.blue700,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: RADIUS.lg,
  },
  qrBtnText: { fontSize: 12, fontWeight: '700', color: '#ffffff' },
  orderCard: {
    backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.xl,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    marginBottom: 12,
    ...SHADOWS.card,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  orderCode: { fontSize: 13, fontWeight: '800', color: COLORS.blue700 },
  orderEvent: { fontSize: 16, fontWeight: '800', color: COLORS.textMain, marginBottom: 4 },
  orderMeta: { fontSize: 12, color: COLORS.textMuted, marginBottom: 12 },
  orderFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: COLORS.borderSubtle,
    paddingTop: 12,
  },
  orderTotalLabel: { fontSize: 11, color: COLORS.textMuted },
  orderTotal: { fontSize: 15, fontWeight: '800', color: COLORS.textMain },
  orderActions: { flexDirection: 'row', gap: 8 },
  payNowBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.blue700,
  },
  payNowText: { fontSize: 12, fontWeight: '700', color: '#ffffff' },
  detailOrderBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.bgPage,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  detailOrderText: { fontSize: 12, fontWeight: '700', color: COLORS.textMain },
  bottomBar: {
    flexDirection: 'row',
    backgroundColor: COLORS.bgCard,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
    paddingHorizontal: 6,
    paddingVertical: 8,
  },
  tabBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    paddingVertical: 4,
  },
  tabIconWrap: {
    position: 'relative',
  },
  tabBadge: {
    position: 'absolute',
    top: -5,
    right: -12,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: COLORS.yellow400,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  tabBadgeText: {
    fontSize: 9,
    fontWeight: '900',
    color: COLORS.blue950,
  },
  tabLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.textMuted,
    textAlign: 'center',
  },
  tabLabelActive: {
    color: COLORS.blue700,
    fontWeight: '800',
  },
});
