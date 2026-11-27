import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  FlatList,
  Image,
  Modal,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useIsFocused, useNavigation, useRoute } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import type { MainTabKey, RootStackParamList } from '../types/navigation';
import { COLORS, RADIUS, SHADOWS, UI_LABELS, formatIDR } from '../src/theme/tokens';
import { MOTION_DURATION, MOTION_EASING } from '../src/theme/motion';
import { ConcertCard } from '../src/components/ConcertCard';
import { StatusBadge } from '../src/components/StatusBadge';
import { Countdown } from '../src/components/Countdown';
import { QRModal } from '../src/components/QRModal';
import type { MobileQRTicket } from '../src/components/QRModal';
import { EmptyState } from '../src/components/EmptyState';
import { ConcertCardSkeleton } from '../src/components/Skeleton';
import { TrendingCarousel } from '../src/components/TrendingCarousel';
import {
  MOBILE_CONCERTS,
  MOBILE_FAQS,
  getMobileOrders,
  getMobileTickets,
} from '../src/data/mockConcerts';
import type { MobileOrderRecord } from '../src/data/mockConcerts';
import { triggerHaptic } from '../src/utils/haptics';

const { width } = Dimensions.get('window');

const TAB_ITEMS: Array<{ key: MainTabKey; label: string; icon: keyof typeof Ionicons.glyphMap }> = [
  { key: 'Beranda', label: 'Beranda', icon: 'home-outline' },
  { key: 'Konser', label: 'Konser', icon: 'musical-notes-outline' },
  { key: 'Tiket', label: 'Tiket', icon: 'qr-code-outline' },
  { key: 'Pesanan', label: 'Pesanan', icon: 'receipt-outline' },
  { key: 'Profil', label: 'Profil', icon: 'person-outline' },
];

export function MainTabsScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<RouteProp<RootStackParamList, 'MainTabs'>>();
  const isFocused = useIsFocused();

  const [activeTab, setActiveTab] = useState<MainTabKey>(route.params?.initialTab || 'Beranda');
  const [user, setUser] = useState<{ name: string; email: string } | null>(null);
  const [tickets, setTickets] = useState<MobileQRTicket[]>([]);
  const [orders, setOrders] = useState<MobileOrderRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Konser search & bottom-sheet filter
  const [searchText, setSearchText] = useState('');
  const [selectedCity, setSelectedCity] = useState('Semua Kota');
  const [filterSheetOpen, setFilterSheetOpen] = useState(false);

  // FAQ accordion & Tiket filter & QR Modal
  const [openFaqId, setOpenFaqId] = useState<string | null>(MOBILE_FAQS[0].id);
  const [ticketFilter, setTicketFilter] = useState<'all' | 'active' | 'used' | 'cancelled'>('all');
  const [activeQRTicket, setActiveQRTicket] = useState<MobileQRTicket | null>(null);

  const sheetY = useRef(new Animated.Value(300)).current;

  useEffect(() => {
    if (route.params?.initialTab) {
      setActiveTab(route.params.initialTab);
    }
  }, [route.params?.initialTab]);

  const loadData = useCallback(async () => {
    const [rawUser, loadedTickets, loadedOrders] = await Promise.all([
      AsyncStorage.getItem('tixy_user'),
      getMobileTickets(),
      getMobileOrders(),
    ]);
    if (rawUser) {
      try {
        setUser(JSON.parse(rawUser));
      } catch {
        setUser(null);
      }
    } else {
      setUser(null);
    }
    setTickets(loadedTickets);
    setOrders(loadedOrders);
    setLoading(false);
  }, []);

  useEffect(() => {
    if (isFocused) loadData();
  }, [isFocused, loadData]);

  const onRefresh = async () => {
    setRefreshing(true);
    triggerHaptic('light');
    await loadData();
    setRefreshing(false);
  };

  useEffect(() => {
    if (filterSheetOpen) {
      Animated.spring(sheetY, { toValue: 0, friction: 8, useNativeDriver: true }).start();
    } else {
      sheetY.setValue(300);
    }
  }, [filterSheetOpen, sheetY]);

  const filteredConcerts = useMemo(() => {
    return MOBILE_CONCERTS.filter((c) => {
      const matchCity = selectedCity === 'Semua Kota' || c.city === selectedCity;
      const q = searchText.trim().toLowerCase();
      const matchQuery =
        !q ||
        c.title.toLowerCase().includes(q) ||
        c.location.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q);
      return matchCity && matchQuery;
    });
  }, [searchText, selectedCity]);

  const filteredTickets = useMemo(() => {
    if (ticketFilter === 'all') return tickets;
    return tickets.filter((t) => t.status === ticketFilter);
  }, [tickets, ticketFilter]);

  const activeTicketCount = tickets.filter((t) => t.status === 'active').length;

  const handleLogout = async () => {
    await AsyncStorage.multiRemove(['tixy_token', 'tixy_user']);
    setUser(null);
    navigation.replace('Landing');
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Top Brand Header */}
      <View style={styles.topHeader}>
        <View>
          <Text style={styles.brandLogo}>{UI_LABELS.brandName}</Text>
          <Text style={styles.subGreeting}>
            {user ? `Halo, ${user.name.split(' ')[0]}` : 'Platform Tiket Konser Resmi'}
          </Text>
        </View>
        {!user && (
          <TouchableOpacity style={styles.loginPill} onPress={() => navigation.navigate('Login')}>
            <Text style={styles.loginPillText}>Masuk</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* TAB 1: BERANDA */}
      {activeTab === 'Beranda' && (
        <ScrollView
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          contentContainerStyle={styles.scrollContent}
        >
          <TrendingCarousel onSelectConcert={(item) => navigation.navigate('EventDetail', { event: item })} />

          <Text style={styles.sectionTitle}>Konser Unggulan</Text>
          <FlatList
            data={MOBILE_CONCERTS.filter((c) => c.isFeatured)}
            horizontal
            showsHorizontalScrollIndicator={false}
            keyExtractor={(item) => item.id}
            snapToInterval={width * 0.78 + 14}
            decelerationRate="fast"
            contentContainerStyle={{ paddingBottom: 12 }}
            renderItem={({ item }) => (
              <TouchableOpacity
                activeOpacity={0.9}
                style={styles.carouselCard}
                onPress={() => navigation.navigate('EventDetail', { event: item })}
              >
                <Image source={{ uri: item.img }} style={styles.carouselImg} resizeMode="cover" />
                <View style={styles.carouselOverlay} />
                <View style={styles.carouselInfo}>
                  <Text style={styles.carouselTitle} numberOfLines={2}>{item.title}</Text>
                  <Text style={styles.carouselMeta}>{item.date} • {item.city}</Text>
                  <Text style={styles.carouselPrice}>Mulai {formatIDR(item.price)}</Text>
                </View>
              </TouchableOpacity>
            )}
          />

          {/* Cara Beli 4 Langkah */}
          <View style={styles.howItWorksBox}>
            <Text style={styles.howTitle}>Cara Beli Tiket (4 Langkah)</Text>
            {[
              { n: '01', t: 'Pilih Konser & Kategori' },
              { n: '02', t: 'Bayar Aman (15 Menit Hold)' },
              { n: '03', t: 'Dapat E-Ticket QR Unik' },
              { n: '04', t: 'Tukar Gelang di Venue' },
            ].map((s) => (
              <View key={s.n} style={styles.stepRow}>
                <Text style={styles.stepNum}>{s.n}</Text>
                <Text style={styles.stepText}>{s.t}</Text>
              </View>
            ))}
          </View>

          {/* FAQ Accordion */}
          <Text style={[styles.sectionTitle, { marginTop: 18 }]}>Pertanyaan Umum (FAQ)</Text>
          {MOBILE_FAQS.map((faq) => {
            const isOpen = openFaqId === faq.id;
            return (
              <TouchableOpacity
                key={faq.id}
                activeOpacity={0.85}
                style={styles.faqCard}
                onPress={() => setOpenFaqId(isOpen ? null : faq.id)}
              >
                <View style={styles.faqHeader}>
                  <Text style={styles.faqQ}>{faq.question}</Text>
                  <Ionicons
                    name={isOpen ? 'chevron-up' : 'chevron-down'}
                    size={18}
                    color={COLORS.blue700}
                  />
                </View>
                {isOpen && <Text style={styles.faqA}>{faq.answer}</Text>}
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      )}

      {/* TAB 2: KONSER */}
      {activeTab === 'Konser' && (
        <View style={{ flex: 1 }}>
          <View style={styles.searchRow}>
            <View style={styles.searchBox}>
              <Ionicons name="search" size={18} color={COLORS.textMuted} />
              <TextInput
                style={styles.searchInput}
                placeholder="Cari konser, artis, lokasi..."
                value={searchText}
                onChangeText={setSearchText}
              />
            </View>
            <TouchableOpacity style={styles.filterBtn} onPress={() => setFilterSheetOpen(true)}>
              <Ionicons name="options-outline" size={20} color={COLORS.blue700} />
            </TouchableOpacity>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
            contentContainerStyle={styles.scrollContent}
          >
            {loading ? (
              <>
                <ConcertCardSkeleton />
                <ConcertCardSkeleton />
              </>
            ) : filteredConcerts.length === 0 ? (
              <EmptyState
                title="Konser tidak ditemukan"
                description="Coba ubah kata kunci pencarian atau filter kota."
                ctaLabel="Reset Filter"
                onCtaPress={() => {
                  setSearchText('');
                  setSelectedCity('Semua Kota');
                }}
              />
            ) : (
              filteredConcerts.map((ev) => (
                <ConcertCard
                  key={ev.id}
                  event={ev}
                  onPress={(item) => navigation.navigate('EventDetail', { event: item })}
                />
              ))
            )}
          </ScrollView>
        </View>
      )}

      {/* TAB 3: TIKET SAYA */}
      {activeTab === 'Tiket' && (
        <ScrollView
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          contentContainerStyle={styles.scrollContent}
        >
          <View style={styles.filterPills}>
            {(['all', 'active', 'used', 'cancelled'] as const).map((f) => (
              <TouchableOpacity
                key={f}
                style={[styles.pill, ticketFilter === f && styles.pillActive]}
                onPress={() => setTicketFilter(f)}
              >
                <Text style={[styles.pillText, ticketFilter === f && styles.pillTextActive]}>
                  {f === 'all' ? 'Semua' : f === 'active' ? 'Aktif' : f === 'used' ? 'Sudah dipakai' : 'Dibatalkan'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {filteredTickets.length === 0 ? (
            <EmptyState
              title={UI_LABELS.emptyTicketsTitle}
              description={UI_LABELS.emptyTicketsDesc}
              ctaLabel="Cari Konser"
              onCtaPress={() => setActiveTab('Konser')}
            />
          ) : (
            filteredTickets.map((t) => (
              <TouchableOpacity
                key={t.id}
                activeOpacity={0.85}
                style={styles.ticketCard}
                onPress={() => {
                  triggerHaptic('light');
                  setActiveQRTicket(t);
                }}
              >
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
                  <StatusBadge variant={t.status} />
                  <Text style={styles.ticketCode}>{t.ticketCode}</Text>
                </View>
                <Text style={styles.ticketTitle}>{t.eventTitle}</Text>
                <Text style={styles.ticketMeta}>{t.categoryName} • {t.eventDate}</Text>
                <View style={styles.qrCtaRow}>
                  <Ionicons name="qr-code-outline" size={16} color={COLORS.blue700} />
                  <Text style={styles.qrCtaText}>Ketuk untuk tampilkan QR</Text>
                </View>
              </TouchableOpacity>
            ))
          )}
        </ScrollView>
      )}

      {/* TAB 4: PESANAN */}
      {activeTab === 'Pesanan' && (
        <ScrollView
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          contentContainerStyle={styles.scrollContent}
        >
          {orders.length === 0 ? (
            <EmptyState
              title={UI_LABELS.emptyOrdersTitle}
              description={UI_LABELS.emptyOrdersDesc}
              iconName="receipt-outline"
              ctaLabel="Cari Konser"
              onCtaPress={() => setActiveTab('Konser')}
            />
          ) : (
            orders.map((ord) => (
              <TouchableOpacity
                key={ord.id}
                activeOpacity={0.85}
                style={styles.ticketCard}
                onPress={() => navigation.navigate('Payment', { order: ord })}
              >
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
                  <StatusBadge variant={ord.status} />
                  <Text style={styles.ticketCode}>{ord.orderCode}</Text>
                </View>
                <Text style={styles.ticketTitle}>{ord.eventTitle}</Text>
                <Text style={styles.ticketMeta}>
                  {ord.quantity}× {ord.categoryName} • {formatIDR(ord.total)}
                </Text>
                {ord.status === 'pending' && (
                  <View style={{ marginTop: 10 }}>
                    <Countdown compact expiresAt={ord.expiresAt} />
                  </View>
                )}
              </TouchableOpacity>
            ))
          )}
        </ScrollView>
      )}

      {/* TAB 5: PROFIL */}
      {activeTab === 'Profil' && (
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.profileCard}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{user?.name ? user.name.charAt(0).toUpperCase() : 'G'}</Text>
            </View>
            <Text style={styles.profileName}>{user?.name || 'Pengunjung (Guest)'}</Text>
            <Text style={styles.profileEmail}>{user?.email || 'Masuk untuk menyimpan tiket di akunmu'}</Text>
          </View>

          <View style={styles.infoNoteCard}>
            <Ionicons name="cloud-done-outline" size={20} color={COLORS.success} />
            <Text style={styles.infoNoteText}>
              Tiket QR tersimpan otomatis di cache offline perangkat agar tetap dapat dibuka di venue tanpa internet.
            </Text>
          </View>

          {user ? (
            <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
              <Ionicons name="log-out-outline" size={18} color={COLORS.danger} />
              <Text style={styles.logoutText}>Keluar Akun</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity style={styles.loginBtnFull} onPress={() => navigation.navigate('Login')}>
              <Text style={styles.loginBtnFullText}>Masuk / Daftar Akun</Text>
            </TouchableOpacity>
          )}
        </ScrollView>
      )}

      {/* Bottom Tab Navigation */}
      <View style={styles.bottomTabs}>
        {TAB_ITEMS.map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <TouchableOpacity
              key={tab.key}
              style={styles.tabItem}
              activeOpacity={0.75}
              onPress={() => {
                triggerHaptic('light');
                setActiveTab(tab.key);
              }}
            >
              <View style={{ position: 'relative' }}>
                <Ionicons
                  name={tab.icon}
                  size={21}
                  color={isActive ? COLORS.blue700 : COLORS.textMuted}
                />
                {tab.key === 'Tiket' && activeTicketCount > 0 && (
                  <View style={styles.tabBadge}>
                    <Text style={styles.tabBadgeText}>{activeTicketCount}</Text>
                  </View>
                )}
              </View>
              <Text style={[styles.tabLabel, isActive && styles.tabLabelActive]}>{tab.label}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Filter Bottom Sheet Modal */}
      <Modal visible={filterSheetOpen} transparent animationType="fade" onRequestClose={() => setFilterSheetOpen(false)}>
        <TouchableOpacity style={styles.sheetBackdrop} activeOpacity={1} onPress={() => setFilterSheetOpen(false)}>
          <Animated.View style={[styles.sheetContainer, { transform: [{ translateY: sheetY }] }]}>
            <Text style={styles.sheetTitle}>Filter Kota Konser</Text>
            {['Semua Kota', 'Jakarta', 'Solo', 'Surabaya'].map((city) => (
              <TouchableOpacity
                key={city}
                style={[styles.sheetOption, selectedCity === city && styles.sheetOptionActive]}
                onPress={() => {
                  setSelectedCity(city);
                  setFilterSheetOpen(false);
                }}
              >
                <Text style={[styles.sheetOptionText, selectedCity === city && { color: COLORS.blue700 }]}>
                  {city}
                </Text>
                {selectedCity === city && <Ionicons name="checkmark" size={18} color={COLORS.blue700} />}
              </TouchableOpacity>
            ))}
          </Animated.View>
        </TouchableOpacity>
      </Modal>

      {/* Tiket QR Modal */}
      <QRModal ticket={activeQRTicket} onClose={() => setActiveQRTicket(null)} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bgPage },
  topHeader: {
    backgroundColor: COLORS.bgCard,
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  brandLogo: { fontSize: 18, fontWeight: '900', color: COLORS.blue700, letterSpacing: 1 },
  subGreeting: { fontSize: 12, color: COLORS.textMuted, fontWeight: '600' },
  loginPill: {
    minHeight: 38,
    paddingHorizontal: 16,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.blue700,
    justifyContent: 'center',
  },
  loginPillText: { color: '#ffffff', fontWeight: '700', fontSize: 13 },
  scrollContent: { padding: 20, paddingBottom: 32 },
  sectionTitle: { fontSize: 18, fontWeight: '800', color: COLORS.textMain, marginBottom: 12 },
  carouselCard: {
    width: width * 0.78,
    height: 220,
    borderRadius: RADIUS.xl,
    overflow: 'hidden',
    marginRight: 14,
    backgroundColor: COLORS.blue950,
    position: 'relative',
  },
  carouselImg: { width: '100%', height: '100%' },
  carouselOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(10, 25, 47, 0.55)' },
  carouselInfo: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: 16 },
  carouselTitle: { color: '#ffffff', fontSize: 17, fontWeight: '800', marginBottom: 4 },
  carouselMeta: { color: '#cbd5e1', fontSize: 12, marginBottom: 6 },
  carouselPrice: { color: COLORS.yellow400, fontSize: 14, fontWeight: '800' },
  howItWorksBox: {
    marginTop: 14,
    backgroundColor: COLORS.blue950,
    borderRadius: RADIUS.xl,
    padding: 18,
    gap: 10,
  },
  howTitle: { color: '#ffffff', fontSize: 16, fontWeight: '800', marginBottom: 4 },
  stepRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  stepNum: { color: COLORS.yellow400, fontSize: 16, fontWeight: '900', width: 26 },
  stepText: { color: '#e2e8f0', fontSize: 13, fontWeight: '600' },
  faqCard: {
    backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.lg,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    marginBottom: 10,
  },
  faqHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 },
  faqQ: { flex: 1, fontSize: 14, fontWeight: '700', color: COLORS.textMain },
  faqA: { fontSize: 13, color: COLORS.textMuted, lineHeight: 20, marginTop: 8 },
  searchRow: { flexDirection: 'row', gap: 10, paddingHorizontal: 20, paddingTop: 14 },
  searchBox: {
    flex: 1,
    minHeight: 44,
    backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  searchInput: { flex: 1, fontSize: 14, color: COLORS.textMain },
  filterBtn: {
    minWidth: 44,
    minHeight: 44,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.blue50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterPills: { flexDirection: 'row', gap: 8, marginBottom: 14, flexWrap: 'wrap' },
  pill: {
    minHeight: 36,
    paddingHorizontal: 14,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.bgCard,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    justifyContent: 'center',
  },
  pillActive: { backgroundColor: COLORS.blue700, borderColor: COLORS.blue700 },
  pillText: { fontSize: 12, fontWeight: '700', color: COLORS.textBody },
  pillTextActive: { color: '#ffffff' },
  ticketCard: {
    backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.xl,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    marginBottom: 12,
    ...SHADOWS.sm,
  },
  ticketCode: { fontSize: 12, fontWeight: '800', color: COLORS.blue700 },
  ticketTitle: { fontSize: 16, fontWeight: '800', color: COLORS.textMain, marginBottom: 4 },
  ticketMeta: { fontSize: 13, color: COLORS.textMuted },
  qrCtaRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 10 },
  qrCtaText: { fontSize: 13, fontWeight: '700', color: COLORS.blue700 },
  profileCard: {
    backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.xl,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    marginBottom: 16,
  },
  avatar: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: COLORS.yellow400,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  avatarText: { fontSize: 26, fontWeight: '900', color: COLORS.textMain },
  profileName: { fontSize: 18, fontWeight: '800', color: COLORS.textMain },
  profileEmail: { fontSize: 13, color: COLORS.textMuted, marginTop: 2, textAlign: 'center' },
  infoNoteCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.successBg,
    padding: 14,
    borderRadius: RADIUS.lg,
    marginBottom: 16,
  },
  infoNoteText: { flex: 1, fontSize: 12, color: '#065f46', fontWeight: '600', lineHeight: 18 },
  logoutBtn: {
    minHeight: 48,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: '#fecaca',
    backgroundColor: COLORS.dangerBg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  logoutText: { color: COLORS.danger, fontWeight: '800', fontSize: 15 },
  loginBtnFull: {
    minHeight: 48,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.blue700,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loginBtnFullText: { color: '#ffffff', fontWeight: '800', fontSize: 15 },
  bottomTabs: {
    flexDirection: 'row',
    backgroundColor: COLORS.bgCard,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
    paddingVertical: 6,
  },
  tabItem: {
    flex: 1,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  tabLabel: { fontSize: 11, fontWeight: '600', color: COLORS.textMuted },
  tabLabelActive: { color: COLORS.blue700, fontWeight: '800' },
  tabBadge: {
    position: 'absolute',
    top: -4,
    right: -10,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: COLORS.danger,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  tabBadgeText: { color: '#ffffff', fontSize: 10, fontWeight: '800' },
  sheetBackdrop: { flex: 1, backgroundColor: 'rgba(10, 25, 47, 0.55)', justifyContent: 'flex-end' },
  sheetContainer: {
    backgroundColor: COLORS.bgCard,
    borderTopLeftRadius: RADIUS.xxl,
    borderTopRightRadius: RADIUS.xxl,
    padding: 24,
  },
  sheetTitle: { fontSize: 17, fontWeight: '800', color: COLORS.textMain, marginBottom: 14 },
  sheetOption: {
    minHeight: 48,
    paddingHorizontal: 14,
    borderRadius: RADIUS.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  sheetOptionActive: { backgroundColor: COLORS.blue50 },
  sheetOptionText: { fontSize: 15, fontWeight: '700', color: COLORS.textMain },
});
