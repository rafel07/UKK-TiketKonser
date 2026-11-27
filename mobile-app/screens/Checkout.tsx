import React, { useEffect, useState } from 'react';
import {
  Alert,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import type { RootStackParamList } from '../types/navigation';
import { COLORS, RADIUS, SHADOWS, UI_LABELS, formatIDR } from '../src/theme/tokens';
import { Countdown } from '../src/components/Countdown';
import { PaymentMethodCard } from '../src/components/PaymentMethodCard';
import { PAYMENT_METHODS, saveMobileOrder } from '../src/data/mockConcerts';
import type { MobileOrderRecord } from '../src/data/mockConcerts';
import { triggerHaptic } from '../src/utils/haptics';

export function CheckoutScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<RouteProp<RootStackParamList, 'Checkout'>>();
  const { event, category, quantity } = route.params;

  const [buyerName, setBuyerName] = useState('');
  const [buyerEmail, setBuyerEmail] = useState('');
  const [buyerPhone, setBuyerPhone] = useState('');
  const [selectedMethod, setSelectedMethod] = useState('QRIS');
  const [agreedTerms, setAgreedTerms] = useState(false);
  const [isExpired, setIsExpired] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem('tixy_user').then((raw) => {
      if (!raw) return;
      try {
        const u = JSON.parse(raw);
        if (u.name) setBuyerName(u.name);
        if (u.email) setBuyerEmail(u.email);
      } catch {}
    });
  }, []);

  const subtotal = category.price * quantity;
  const adminFee = Math.round(subtotal * 0.05);
  const total = subtotal + adminFee;

  const handlePayNow = async () => {
    if (isExpired) {
      triggerHaptic('error');
      Alert.alert('Waktu Habis', 'Batas waktu penahanan stok telah berakhir. Silakan ulangi pemesanan.');
      return;
    }
    if (!buyerName.trim() || !buyerEmail.trim() || !buyerPhone.trim()) {
      triggerHaptic('error');
      Alert.alert('Data Belum Lengkap', 'Harap isi nama lengkap, email, dan nomor HP pembeli.');
      return;
    }
    if (!agreedTerms) {
      triggerHaptic('error');
      Alert.alert('Syarat & Ketentuan', 'Centang persetujuan syarat & ketentuan sebelum membayar.');
      return;
    }

    setSubmitting(true);
    triggerHaptic('light');

    const now = Date.now();
    const order: MobileOrderRecord = {
      id: `ORD-${now}`,
      orderCode: `CTX-${String(now).slice(-6)}`,
      eventId: event.id,
      eventTitle: event.title,
      eventDate: `${event.date} • ${event.time}`,
      venueName: event.location,
      categoryName: category.name,
      quantity,
      unitPrice: category.price,
      adminFee,
      total,
      paymentMethod: selectedMethod,
      status: 'pending',
      buyerName: buyerName.trim(),
      buyerEmail: buyerEmail.trim(),
      buyerPhone: buyerPhone.trim(),
      expiresAt: new Date(now + UI_LABELS.checkoutHoldMinutes * 60 * 1000).toISOString(),
      createdAt: new Date(now).toISOString(),
    };

    await saveMobileOrder(order);
    setSubmitting(false);
    navigation.replace('Payment', { order });
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 20, paddingBottom: 110 }}>
        <View style={{ marginBottom: 16 }}>
          <Countdown
            initialSeconds={UI_LABELS.checkoutHoldMinutes * 60}
            label="Stok ditahan selama"
            onExpire={() => setIsExpired(true)}
          />
        </View>

        {/* Ringkasan Pesanan */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Ringkasan Pesanan</Text>
          <Text style={styles.eventName}>{event.title}</Text>
          <Text style={styles.meta}>
            {category.name} × {quantity} tiket ({formatIDR(category.price)}/tiket)
          </Text>
          <View style={styles.divider} />
          <View style={styles.row}>
            <Text style={styles.rowLabel}>Subtotal</Text>
            <Text style={styles.rowVal}>{formatIDR(subtotal)}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>Biaya Admin (5%)</Text>
            <Text style={styles.rowVal}>{formatIDR(adminFee)}</Text>
          </View>
          <View style={[styles.row, { marginTop: 6 }]}>
            <Text style={styles.totalLabel}>Total Bayar</Text>
            <Text style={styles.totalVal}>{formatIDR(total)}</Text>
          </View>
        </View>

        {/* Data Pembeli */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Data Pembeli</Text>
          <Text style={styles.inputLabel}>Nama Lengkap</Text>
          <TextInput
            style={styles.input}
            value={buyerName}
            onChangeText={setBuyerName}
            placeholder="Nama sesuai KTP"
          />
          <Text style={styles.inputLabel}>Email</Text>
          <TextInput
            style={styles.input}
            value={buyerEmail}
            onChangeText={setBuyerEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            placeholder="email@contoh.com"
          />
          <Text style={styles.inputLabel}>Nomor HP / WhatsApp</Text>
          <TextInput
            style={styles.input}
            value={buyerPhone}
            onChangeText={setBuyerPhone}
            keyboardType="phone-pad"
            placeholder="0812xxxxxxxx"
          />
        </View>

        {/* Metode Pembayaran */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Pilih Metode Pembayaran</Text>
          {PAYMENT_METHODS.map((m) => (
            <PaymentMethodCard
              key={m.id}
              option={m}
              selected={selectedMethod === m.id}
              onSelect={setSelectedMethod}
            />
          ))}
        </View>

        {/* Syarat & Ketentuan */}
        <TouchableOpacity
          style={styles.termsRow}
          activeOpacity={0.8}
          onPress={() => {
            triggerHaptic('light');
            setAgreedTerms((v) => !v);
          }}
        >
          <Ionicons
            name={agreedTerms ? 'checkbox' : 'square-outline'}
            size={22}
            color={agreedTerms ? COLORS.blue700 : COLORS.textMuted}
          />
          <Text style={styles.termsText}>
            Saya menyetujui Syarat & Ketentuan pembelian tiket resmi CONCERTIX serta kebijakan non-refund sepihak.
          </Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Sticky Bottom Bar */}
      <View style={styles.stickyBar}>
        <View>
          <Text style={styles.stickyLabel}>Total Pembayaran</Text>
          <Text style={styles.stickyPrice}>{formatIDR(total)}</Text>
        </View>
        <TouchableOpacity
          style={[styles.payBtn, (isExpired || submitting) && styles.payBtnDisabled]}
          disabled={isExpired || submitting}
          onPress={handlePayNow}
        >
          <Text style={styles.payBtnText}>{isExpired ? 'Expired' : submitting ? 'Memproses...' : 'Bayar Sekarang'}</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bgPage },
  card: {
    backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.xl,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    marginBottom: 16,
    ...SHADOWS.sm,
  },
  cardTitle: { fontSize: 16, fontWeight: '800', color: COLORS.textMain, marginBottom: 10 },
  eventName: { fontSize: 15, fontWeight: '800', color: COLORS.blue700, marginBottom: 2 },
  meta: { fontSize: 13, color: COLORS.textMuted },
  divider: { height: 1, backgroundColor: COLORS.borderSubtle, marginVertical: 12 },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  rowLabel: { fontSize: 13, color: COLORS.textMuted },
  rowVal: { fontSize: 13, fontWeight: '700', color: COLORS.textMain },
  totalLabel: { fontSize: 15, fontWeight: '800', color: COLORS.textMain },
  totalVal: { fontSize: 17, fontWeight: '900', color: COLORS.blue700 },
  inputLabel: { fontSize: 12, fontWeight: '700', color: COLORS.textBody, marginBottom: 4, marginTop: 8 },
  input: {
    minHeight: 46,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    backgroundColor: COLORS.bgPage,
    paddingHorizontal: 12,
    fontSize: 14,
    color: COLORS.textMain,
  },
  termsRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, paddingHorizontal: 4 },
  termsText: { flex: 1, fontSize: 13, color: COLORS.textBody, lineHeight: 19 },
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
  },
  stickyLabel: { fontSize: 12, color: COLORS.textMuted, fontWeight: '600' },
  stickyPrice: { fontSize: 18, fontWeight: '900', color: COLORS.blue700 },
  payBtn: {
    minHeight: 46,
    paddingHorizontal: 22,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.blue700,
    justifyContent: 'center',
    alignItems: 'center',
  },
  payBtnDisabled: { backgroundColor: COLORS.bgCardMuted },
  payBtnText: { color: COLORS.textWhite, fontWeight: '800', fontSize: 15 },
});
