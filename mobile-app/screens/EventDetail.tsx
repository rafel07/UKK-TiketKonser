import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types/navigation';
import { COLORS, RADIUS, SHADOWS } from '../src/theme/tokens';
import { StatusBadge } from '../src/components/StatusBadge';
import { triggerHaptic } from '../src/utils/haptics';
import {
  EventRecord,
  TicketCategoryRecord,
  formatEventDate,
  formatEventTime,
  formatRupiah,
  getAuthToken,
  getEventAvailability,
  getEventById,
  getStoredUser,
  resolveMediaUrl,
} from '../services/api';

type Props = NativeStackScreenProps<RootStackParamList, 'EventDetail'>;

export default function EventDetailScreen({ navigation, route }: Props) {
  const { eventId } = route.params;
  const [event, setEvent] = useState<EventRecord | null>(null);
  const [selectedCat, setSelectedCat] = useState<TicketCategoryRecord | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const loadEvent = useCallback(async () => {
    setErrorMsg('');
    try {
      const data = await getEventById(eventId);
      setEvent(data);
      const cats = data.ticketCategories || [];
      setSelectedCat((prev) => {
        if (prev) {
          const matched = cats.find((c) => c.id === prev.id);
          if (matched && matched.available > 0) return matched;
        }
        return cats.find((c) => c.available > 0) || cats[0] || null;
      });
      setQuantity((prevQty) => Math.max(1, prevQty));
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal memuat detail event.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [eventId]);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      loadEvent();
    });
    return unsubscribe;
  }, [navigation, loadEvent]);

  const onRefresh = () => {
    setRefreshing(true);
    loadEvent();
  };

  const availability = event ? getEventAvailability(event) : null;
  const isClosed = Boolean(availability?.isClosed);
  const maxAllowed =
    !isClosed && selectedCat ? Math.min(10, Math.max(0, Number(selectedCat.available))) : 0;

  useEffect(() => {
    if (maxAllowed > 0 && quantity > maxAllowed) {
      setQuantity(maxAllowed);
    }
  }, [maxAllowed, quantity]);

  const adjustQty = (delta: number) => {
    if (maxAllowed <= 0) return;
    triggerHaptic('light');
    setQuantity((prev) => {
      const next = prev + delta;
      if (next < 1) return 1;
      if (next > maxAllowed) return maxAllowed;
      return next;
    });
  };

  const handleContinue = async () => {
    if (!event || !selectedCat || maxAllowed <= 0) return;
    triggerHaptic('light');

    const [token, user] = await Promise.all([getAuthToken(), getStoredUser()]);
    if (!token || !user) {
      if (Platform.OS === 'web') {
        navigation.navigate('Login');
        return;
      }
      Alert.alert(
        'Login Diperlukan',
        'Silakan login menggunakan akun pembeli terlebih dahulu untuk melanjutkan pemesanan.',
        [
          { text: 'Batal', style: 'cancel' },
          { text: 'Masuk', onPress: () => navigation.navigate('Login') },
        ]
      );
      return;
    }

    const role = String(user.role || 'USER').toUpperCase();
    if (role === 'ADMIN' || role === 'SUPERADMIN') {
      Alert.alert('Akses Terbatas', 'Akun Admin / Superadmin tidak dapat melakukan pembelian tiket.');
      return;
    }

    navigation.navigate('Checkout', {
      event,
      category: selectedCat,
      quantity,
    });
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color={COLORS.blue700} />
          <Text style={styles.loadingText}>Memuat detail konser...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (errorMsg || !event) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centerBox}>
          <Ionicons name="alert-circle-outline" size={38} color={COLORS.danger} />
          <Text style={styles.errorText}>{errorMsg || 'Event tidak ditemukan'}</Text>
          <TouchableOpacity style={styles.retryBtn} onPress={() => navigation.goBack()}>
            <Text style={styles.retryText}>Kembali</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const posterUri = resolveMediaUrl(event.image || event.artist?.image);
  const categories = event.ticketCategories || [];
  const totalPrice = selectedCat ? Number(selectedCat.price) * quantity : 0;

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right', 'bottom']}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.blue700} />}
        contentContainerStyle={{ paddingBottom: 110 }}
      >
        <View style={styles.posterBox}>
          {posterUri ? (
            <Image source={{ uri: posterUri }} style={styles.poster} resizeMode="cover" />
          ) : (
            <View style={styles.posterFallback}>
              <Ionicons name="musical-notes" size={44} color={COLORS.yellow400} />
            </View>
          )}
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={20} color="#ffffff" />
          </TouchableOpacity>
          <View style={styles.posterBadge}>
            <StatusBadge
              variant={isClosed ? 'closed' : maxAllowed <= 0 ? 'sold_out' : 'tersedia'}
              label={isClosed ? 'PENJUALAN DITUTUP' : maxAllowed <= 0 ? 'SOLD OUT' : 'PENJUALAN DIBUKA'}
            />
          </View>
        </View>

        <View style={styles.body}>
          <Text style={styles.categoryTag}>
            {[event.category || 'CONCERT', event.genre, event.artist?.name].filter(Boolean).join(' • ').toUpperCase()}
          </Text>
          <Text style={styles.title}>{event.title}</Text>

          <View style={styles.metaCard}>
            <View style={styles.metaRow}>
              <Ionicons name="calendar-outline" size={18} color={COLORS.blue700} />
              <Text style={styles.metaText}>
                {formatEventDate(event.event_date)} • {formatEventTime(event.event_date)}
              </Text>
            </View>
            <View style={styles.metaRow}>
              <Ionicons name="location-outline" size={18} color={COLORS.blue700} />
              <Text style={styles.metaText}>
                {event.city ? `${event.location}, ${event.city}` : event.location}
              </Text>
            </View>
          </View>

          {!!event.description && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Deskripsi Konser</Text>
              <Text style={styles.desc}>{event.description}</Text>
            </View>
          )}

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Pilih Kategori Tiket</Text>
            {categories.length === 0 ? (
              <View style={styles.emptyCat}>
                <Text style={styles.emptyCatText}>Kategori tiket belum tersedia untuk event ini.</Text>
              </View>
            ) : (
              categories.map((cat) => {
                const avail = Math.max(0, Number(cat.available));
                const isSoldOut = avail <= 0 || isClosed;
                const isSelected = selectedCat?.id === cat.id && !isClosed;
                return (
                  <TouchableOpacity
                    key={cat.id}
                    disabled={isSoldOut}
                    activeOpacity={0.85}
                    style={[
                      styles.catCard,
                      isSelected && styles.catCardSelected,
                      isSoldOut && styles.catCardDisabled,
                    ]}
                    onPress={() => {
                      triggerHaptic('light');
                      setSelectedCat(cat);
                      setQuantity(1);
                    }}
                  >
                    <View style={{ flex: 1 }}>
                      <Text style={styles.catName}>{cat.name}</Text>
                      {!!cat.description && <Text style={styles.catDesc}>{cat.description}</Text>}
                      <Text style={styles.catStock}>
                        {isClosed
                          ? 'Penjualan ditutup'
                          : avail <= 0
                            ? 'Stok habis'
                            : `Tersedia ${avail} dari ${cat.quota} tiket`}
                      </Text>
                    </View>
                    <Text style={styles.catPrice}>{formatRupiah(cat.price)}</Text>
                  </TouchableOpacity>
                );
              })
            )}
          </View>

          {selectedCat && maxAllowed > 0 && (
            <View style={styles.qtyCard}>
              <View>
                <Text style={styles.qtyTitle}>Jumlah Tiket</Text>
                <Text style={styles.qtySub}>Maksimal {maxAllowed} tiket per transaksi</Text>
              </View>
              <View style={styles.stepper}>
                <TouchableOpacity style={styles.stepBtn} onPress={() => adjustQty(-1)}>
                  <Ionicons name="remove" size={18} color={COLORS.textMain} />
                </TouchableOpacity>
                <Text style={styles.stepVal}>{quantity}</Text>
                <TouchableOpacity style={styles.stepBtn} onPress={() => adjustQty(1)}>
                  <Ionicons name="add" size={18} color={COLORS.textMain} />
                </TouchableOpacity>
              </View>
            </View>
          )}
        </View>
      </ScrollView>

      <View style={styles.stickyBar}>
        <View>
          <Text style={styles.stickyLabel}>Total Harga</Text>
          <Text style={styles.stickyPrice}>{formatRupiah(totalPrice)}</Text>
        </View>
        <TouchableOpacity
          style={[styles.buyBtn, (!selectedCat || maxAllowed <= 0) && styles.buyBtnDisabled]}
          disabled={!selectedCat || maxAllowed <= 0}
          onPress={handleContinue}
        >
          <Text style={styles.buyBtnText}>
            {isClosed ? 'Penjualan Ditutup' : !selectedCat || maxAllowed <= 0 ? 'Tiket Habis' : 'Lanjut Checkout'}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bgPage },
  centerBox: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 12 },
  loadingText: { fontSize: 13, color: COLORS.textMuted },
  errorText: { fontSize: 14, color: COLORS.danger, textAlign: 'center' },
  retryBtn: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    backgroundColor: COLORS.blue700,
    borderRadius: RADIUS.lg,
  },
  retryText: { color: '#ffffff', fontWeight: '700' },
  posterBox: { height: 240, backgroundColor: COLORS.blue950, position: 'relative' },
  poster: { width: '100%', height: '100%' },
  posterFallback: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  backBtn: {
    position: 'absolute',
    top: 14,
    left: 16,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(15, 37, 87, 0.72)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  posterBadge: {
    position: 'absolute',
    bottom: 14,
    left: 16,
  },
  body: { padding: 18 },
  categoryTag: { fontSize: 11, fontWeight: '800', color: COLORS.blue700, letterSpacing: 0.6, marginBottom: 6 },
  title: { fontSize: 22, fontWeight: '900', color: COLORS.textMain, marginBottom: 14 },
  metaCard: {
    backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.xl,
    padding: 14,
    gap: 10,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    marginBottom: 18,
  },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  metaText: { flex: 1, fontSize: 13, fontWeight: '600', color: COLORS.textMain },
  section: { marginBottom: 18 },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: COLORS.textMain, marginBottom: 10 },
  desc: { fontSize: 13, color: COLORS.textMuted, lineHeight: 20 },
  emptyCat: {
    backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.xl,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  emptyCatText: { fontSize: 13, color: COLORS.textMuted, textAlign: 'center' },
  catCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.xl,
    padding: 16,
    borderWidth: 2,
    borderColor: COLORS.borderLight,
    marginBottom: 10,
    ...SHADOWS.card,
  },
  catCardSelected: { borderColor: COLORS.blue700, backgroundColor: COLORS.blue50 },
  catCardDisabled: { opacity: 0.55 },
  catName: { fontSize: 15, fontWeight: '800', color: COLORS.textMain },
  catDesc: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
  catStock: { fontSize: 11, fontWeight: '700', color: COLORS.blue700, marginTop: 4 },
  catPrice: { fontSize: 15, fontWeight: '900', color: COLORS.blue700 },
  qtyCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.xl,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  qtyTitle: { fontSize: 14, fontWeight: '800', color: COLORS.textMain },
  qtySub: { fontSize: 11, color: COLORS.textMuted, marginTop: 2 },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  stepBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: COLORS.bgPage,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepVal: { fontSize: 16, fontWeight: '900', color: COLORS.textMain, minWidth: 20, textAlign: 'center' },
  stickyBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingVertical: 14,
    backgroundColor: COLORS.bgCard,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
  },
  stickyLabel: { fontSize: 11, color: COLORS.textMuted, fontWeight: '600' },
  stickyPrice: { fontSize: 18, fontWeight: '900', color: COLORS.blue700 },
  buyBtn: {
    minHeight: 46,
    paddingHorizontal: 22,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.blue700,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buyBtnDisabled: { backgroundColor: COLORS.textLight },
  buyBtnText: { fontSize: 14, fontWeight: '800', color: '#ffffff' },
});
