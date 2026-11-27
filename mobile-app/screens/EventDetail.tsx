import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Image,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useIsFocused, useNavigation, useRoute } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import type { RootStackParamList } from '../types/navigation';
import { COLORS, RADIUS, SHADOWS, UI_LABELS, formatIDR } from '../src/theme/tokens';
import { StatusBadge, getSlotBadgeInfo } from '../src/components/StatusBadge';
import { AuthGateSheet } from '../src/components/AuthGateSheet';
import { MOBILE_CONCERTS } from '../src/data/mockConcerts';
import {
  clearMobilePurchaseIntent,
  loadMobilePurchaseIntent,
  saveMobilePurchaseIntent,
} from '../src/utils/purchaseIntent';
import { triggerHaptic } from '../src/utils/haptics';

export function EventDetailScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<RouteProp<RootStackParamList, 'EventDetail'>>();
  const isFocused = useIsFocused();

  const event = useMemo(() => {
    if (route.params?.event) return route.params.event;
    const paramId = route.params?.id;
    return MOBILE_CONCERTS.find((c) => c.id === paramId) || MOBILE_CONCERTS[0];
  }, [route.params]);

  const [selectedCatId, setSelectedCatId] = useState<string>(event.ticketCategories[0]?.id || '');
  const [quantity, setQuantity] = useState<number>(1);
  const [authSheetVisible, setAuthSheetVisible] = useState(false);
  const [roleBlocked, setRoleBlocked] = useState(false);
  const [highlightedCatId, setHighlightedCatId] = useState<string | null>(null);

  const selectedCategory = useMemo(
    () => event.ticketCategories.find((c) => c.id === selectedCatId) || event.ticketCategories[0],
    [event.ticketCategories, selectedCatId]
  );

  const available = selectedCategory
    ? Math.max(0, (selectedCategory.quota ?? 100) - (selectedCategory.sold ?? 0))
    : 0;
  const maxAllowed = Math.min(available, UI_LABELS.maxTicketsPerOrder);
  const totalPrice = (selectedCategory?.price || 0) * quantity;

  // Restore saved purchase intent after login/register
  useEffect(() => {
    if (!isFocused) return;
    let active = true;

    const checkIntent = async () => {
      const [token, rawUser, intent] = await Promise.all([
        AsyncStorage.getItem('tixy_token'),
        AsyncStorage.getItem('tixy_user'),
        loadMobilePurchaseIntent(),
      ]);

      if (!active || !token || !intent || intent.concertId !== event.id) return;

      let role = 'USER';
      if (rawUser) {
        try {
          role = String(JSON.parse(rawUser).role || 'USER').toUpperCase();
        } catch {}
      }
      if (role !== 'USER' && role !== 'CUSTOMER') {
        await clearMobilePurchaseIntent();
        setRoleBlocked(true);
        setAuthSheetVisible(true);
        return;
      }

      const cat = event.ticketCategories.find((c) => c.id === intent.categoryId);
      const rem = cat ? Math.max(0, (cat.quota ?? 100) - (cat.sold ?? 0)) : 0;
      if (!cat || rem < intent.qty || rem <= 0) {
        await clearMobilePurchaseIntent();
        Alert.alert(
          'Kuota Tidak Mencukupi',
          'Maaf, kuota kategori yang kamu pilih sebelumnya sudah habis. Silakan pilih kategori lain.'
        );
        return;
      }

      setSelectedCatId(cat.id);
      setQuantity(intent.qty);
      setHighlightedCatId(cat.id);
      triggerHaptic('success');

      setTimeout(async () => {
        if (!active) return;
        await clearMobilePurchaseIntent();
        navigation.navigate('Checkout', {
          event,
          category: { id: cat.id, name: cat.name, price: cat.price },
          quantity: intent.qty,
        });
      }, 650);
    };

    checkIntent();
    return () => {
      active = false;
    };
  }, [isFocused, event, navigation]);

  const adjustQty = (delta: number) => {
    triggerHaptic('light');
    setQuantity((prev) => {
      const next = prev + delta;
      if (next < 1) return 1;
      if (next > maxAllowed) return Math.max(1, maxAllowed);
      return next;
    });
  };

  const handleBuyNow = async () => {
    if (!selectedCategory || available <= 0) return;
    triggerHaptic('light');

    const [token, rawUser] = await Promise.all([
      AsyncStorage.getItem('tixy_token'),
      AsyncStorage.getItem('tixy_user'),
    ]);

    if (!token) {
      await saveMobilePurchaseIntent({
        concertId: event.id,
        categoryId: selectedCategory.id,
        qty: quantity,
      });
      setRoleBlocked(false);
      navigation.navigate('Login');
      return;
    }

    if (rawUser) {
      try {
        const role = String(JSON.parse(rawUser).role || 'USER').toUpperCase();
        if (role !== 'USER' && role !== 'CUSTOMER') {
          setRoleBlocked(true);
          setAuthSheetVisible(true);
          return;
        }
      } catch {}
    }

    await clearMobilePurchaseIntent();
    navigation.navigate('Checkout', {
      event,
      category: { id: selectedCategory.id, name: selectedCategory.name, price: selectedCategory.price },
      quantity,
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 110 }}>
        {/* Poster */}
        <View style={styles.posterBox}>
          <Image source={{ uri: event.img }} style={styles.poster} resizeMode="cover" />
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()} accessibilityLabel="Kembali">
            <Ionicons name="arrow-back" size={22} color="#ffffff" />
          </TouchableOpacity>
        </View>

        <View style={styles.body}>
          <Text style={styles.categoryTag}>{(event.category || 'CONCERT').toUpperCase()}</Text>
          <Text style={styles.title}>{event.title}</Text>
          <Text style={styles.subtitle}>{event.subtitle}</Text>

          <View style={styles.metaCard}>
            <View style={styles.metaRow}>
              <Ionicons name="calendar-outline" size={18} color={COLORS.blue700} />
              <Text style={styles.metaText}>{event.date} • {event.time || '19:00 WIB'}</Text>
            </View>
            <View style={styles.metaRow}>
              <Ionicons name="location-outline" size={18} color={COLORS.blue700} />
              <Text style={styles.metaText}>{event.location}</Text>
            </View>
          </View>

          {event.description && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Deskripsi Konser</Text>
              <Text style={styles.desc}>{event.description}</Text>
            </View>
          )}

          {/* Denah Venue */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Denah Venue</Text>
            <View style={styles.denahBox}>
              <Ionicons name="map-outline" size={22} color={COLORS.blue700} />
              <View style={{ flex: 1 }}>
                <Text style={{ fontWeight: '700', color: COLORS.textMain }}>{event.location}</Text>
                <Text style={{ fontSize: 12, color: COLORS.textMuted }}>
                  Panggung Utama • Gate VIP & Festival • Area Penukaran Gelang
                </Text>
              </View>
            </View>
          </View>

          {/* Kategori Tiket */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Pilih Kategori Tiket (Maks {UI_LABELS.maxTicketsPerOrder})</Text>
            {event.ticketCategories.map((cat) => {
              const catQuota = cat.quota ?? 100;
              const catSold = cat.sold ?? 0;
              const rem = Math.max(0, catQuota - catSold);
              const badge = getSlotBadgeInfo(rem, catQuota);
              const isSelected = selectedCategory?.id === cat.id;
              const isSoldOut = rem <= 0;
              const isHighlighted = highlightedCatId === cat.id;

              return (
                <TouchableOpacity
                  key={cat.id}
                  disabled={isSoldOut}
                  activeOpacity={0.85}
                  onPress={() => {
                    triggerHaptic('light');
                    setSelectedCatId(cat.id);
                    setQuantity(1);
                  }}
                  style={[
                    styles.catCard,
                    isSelected && styles.catSelected,
                    isHighlighted && styles.catHighlighted,
                    isSoldOut && styles.catDisabled,
                  ]}
                >
                  <View style={styles.catTop}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.catName}>{cat.name}</Text>
                      <Text style={styles.catPrice}>{formatIDR(cat.price)}</Text>
                    </View>
                    <StatusBadge variant={badge.variant} label={badge.label} pulse={badge.pulse} />
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Pemilih Jumlah */}
          {available > 0 && (
            <View style={styles.qtyCard}>
              <View>
                <Text style={styles.qtyLabel}>Jumlah Tiket</Text>
                <Text style={styles.qtyHint}>Maksimal {maxAllowed} tiket</Text>
              </View>
              <View style={styles.stepper}>
                <TouchableOpacity
                  style={styles.stepBtn}
                  onPress={() => adjustQty(-1)}
                  disabled={quantity <= 1}
                  accessibilityLabel="Kurangi jumlah"
                >
                  <Ionicons name="remove" size={20} color={COLORS.textMain} />
                </TouchableOpacity>
                <Text style={styles.qtyValue}>{quantity}</Text>
                <TouchableOpacity
                  style={styles.stepBtn}
                  onPress={() => adjustQty(1)}
                  disabled={quantity >= maxAllowed}
                  accessibilityLabel="Tambah jumlah"
                >
                  <Ionicons name="add" size={20} color={COLORS.textMain} />
                </TouchableOpacity>
              </View>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Sticky Bottom Bar (selalu tampil untuk guest, tidak disembunyikan) */}
      <View style={styles.stickyBar}>
        <View>
          <Text style={styles.stickyLabel}>Total ({quantity} tiket)</Text>
          <Text style={styles.stickyPrice}>{formatIDR(totalPrice)}</Text>
        </View>
        <TouchableOpacity
          style={[styles.buyBtn, available <= 0 && styles.buyBtnDisabled]}
          disabled={available <= 0}
          activeOpacity={0.85}
          onPress={handleBuyNow}
        >
          <Text style={styles.buyBtnText}>{available <= 0 ? 'Sold Out' : 'Beli Sekarang'}</Text>
        </TouchableOpacity>
      </View>

      {/* Auth Gate Bottom Sheet */}
      <AuthGateSheet
        visible={authSheetVisible}
        roleBlocked={roleBlocked}
        onClose={() => setAuthSheetVisible(false)}
        onLoginPress={() => {
          setAuthSheetVisible(false);
          navigation.navigate('Login');
        }}
        onRegisterPress={() => {
          setAuthSheetVisible(false);
          navigation.navigate('Register');
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bgPage },
  posterBox: { height: 260, backgroundColor: COLORS.blue950, position: 'relative' },
  poster: { width: '100%', height: '100%' },
  backBtn: {
    position: 'absolute',
    top: 16,
    left: 16,
    minWidth: 44,
    minHeight: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(15, 23, 42, 0.65)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: { padding: 20 },
  categoryTag: { fontSize: 11, fontWeight: '800', color: COLORS.blue700, letterSpacing: 0.8, marginBottom: 4 },
  title: { fontSize: 22, fontWeight: '900', color: COLORS.textMain, marginBottom: 4 },
  subtitle: { fontSize: 14, color: COLORS.textMuted, marginBottom: 14 },
  metaCard: {
    backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.lg,
    padding: 14,
    gap: 8,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    marginBottom: 18,
  },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  metaText: { fontSize: 14, fontWeight: '600', color: COLORS.textBody, flexShrink: 1 },
  section: { marginBottom: 20 },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: COLORS.textMain, marginBottom: 10 },
  desc: { fontSize: 14, color: COLORS.textBody, lineHeight: 22 },
  denahBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    backgroundColor: COLORS.blue50,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.blue200,
  },
  catCard: {
    backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.lg,
    padding: 14,
    borderWidth: 2,
    borderColor: COLORS.borderLight,
    marginBottom: 10,
  },
  catSelected: { borderColor: COLORS.blue700, backgroundColor: COLORS.blue50 },
  catHighlighted: { borderColor: COLORS.yellow500, backgroundColor: COLORS.yellow50 },
  catDisabled: { opacity: 0.5 },
  catTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  catName: { fontSize: 15, fontWeight: '800', color: COLORS.textMain },
  catPrice: { fontSize: 15, fontWeight: '800', color: COLORS.blue700, marginTop: 2 },
  qtyCard: {
    backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.lg,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  qtyLabel: { fontSize: 15, fontWeight: '800', color: COLORS.textMain },
  qtyHint: { fontSize: 12, color: COLORS.textMuted },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  stepBtn: {
    minWidth: 44,
    minHeight: 44,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.bgCardMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyValue: { fontSize: 18, fontWeight: '900', color: COLORS.textMain, minWidth: 24, textAlign: 'center' },
  stickyBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: COLORS.bgCard,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
    paddingHorizontal: 20,
    paddingVertical: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    ...SHADOWS.md,
  },
  stickyLabel: { fontSize: 12, color: COLORS.textMuted, fontWeight: '600' },
  stickyPrice: { fontSize: 18, fontWeight: '900', color: COLORS.blue700 },
  buyBtn: {
    minHeight: 46,
    paddingHorizontal: 24,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.blue700,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buyBtnDisabled: { backgroundColor: COLORS.bgCardMuted },
  buyBtnText: { color: COLORS.textWhite, fontWeight: '800', fontSize: 15 },
});
