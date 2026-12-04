import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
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
import { PaymentMethodCard, PaymentMethodOption } from '../src/components/PaymentMethodCard';
import { triggerHaptic } from '../src/utils/haptics';
import {
  ApiError,
  createOrder,
  formatEventDate,
  formatRupiah,
  getMe,
  getStoredUser,
} from '../services/api';

type Props = NativeStackScreenProps<RootStackParamList, 'Checkout'>;

const PAYMENT_METHODS: PaymentMethodOption[] = [
  { id: 'QRIS', label: 'QRIS Instan', subtitle: 'GoPay, OVO, DANA, ShopeePay & Mobile Banking', category: 'QRIS', badge: 'INSTAN' },
  { id: 'BCA_VA', label: 'BCA Virtual Account', subtitle: 'Verifikasi otomatis setelah transfer VA', category: 'VA' },
  { id: 'MANDIRI_VA', label: 'Mandiri Virtual Account', subtitle: 'Pembayaran melalui Livin / ATM Mandiri', category: 'VA' },
  { id: 'BNI_VA', label: 'BNI Virtual Account', subtitle: 'Pembayaran melalui BNI Mobile Banking', category: 'VA' },
  { id: 'BRI_VA', label: 'BRI Virtual Account', subtitle: 'Pembayaran melalui BRImo / ATM BRI', category: 'VA' },
  { id: 'GOPAY', label: 'GoPay / E-Wallet', subtitle: 'Pembayaran instan via aplikasi e-wallet', category: 'EWALLET' },
];

export default function CheckoutScreen({ navigation, route }: Props) {
  const { event, category, quantity } = route.params;

  const [buyerName, setBuyerName] = useState('');
  const [buyerEmail, setBuyerEmail] = useState('');
  const [buyerPhone, setBuyerPhone] = useState('');
  const [selectedMethod, setSelectedMethod] = useState('QRIS');
  const [agreedTerms, setAgreedTerms] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    (async () => {
      const localUser = await getStoredUser();
      if (localUser) {
        setBuyerName(localUser.name || '');
        setBuyerEmail(localUser.email || '');
        setBuyerPhone(localUser.phone || '');
      }
      try {
        const fresh = await getMe();
        setBuyerName(fresh.name || '');
        setBuyerEmail(fresh.email || '');
        setBuyerPhone(fresh.phone || '');
      } catch {}
    })();
  }, []);

  const totalAmount = Number(category.price) * quantity;

  const handleCreateOrder = async () => {
    setErrorMsg('');
    if (!buyerName.trim() || !buyerEmail.trim()) {
      const msg = 'Nama lengkap dan email pembeli wajib diisi.';
      setErrorMsg(msg);
      Alert.alert('Data Belum Lengkap', msg);
      return;
    }
    if (!agreedTerms) {
      const msg = 'Centang persetujuan syarat dan ketentuan terlebih dahulu.';
      setErrorMsg(msg);
      Alert.alert('Syarat & Ketentuan', msg);
      return;
    }

    setSubmitting(true);
    try {
      const order = await createOrder({
        items: [{ ticketCategoryId: category.id, quantity }],
        buyerName: buyerName.trim(),
        buyerEmail: buyerEmail.trim(),
        buyerPhone: buyerPhone.trim() || undefined,
        paymentMethod: selectedMethod,
      });

      triggerHaptic('success');
      navigation.replace('Payment', { orderIdOrCode: order.orderCode || order.id });
    } catch (err) {
      triggerHaptic('error');
      if (err instanceof ApiError && err.status === 401) {
        navigation.navigate('Login');
        return;
      }
      const msg = err instanceof Error ? err.message : 'Gagal membuat pesanan.';
      setErrorMsg(msg);
      Alert.alert('Checkout Gagal', msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right', 'bottom']}>
      <View style={styles.topBar}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={20} color={COLORS.textMain} />
        </TouchableOpacity>
        <Text style={styles.topTitle}>Checkout Tiket</Text>
        <View style={{ width: 38 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollBody}>
        {!!errorMsg && (
          <View style={styles.errorBox}>
            <Ionicons name="alert-circle" size={18} color={COLORS.danger} />
            <Text style={styles.errorText}>{errorMsg}</Text>
          </View>
        )}

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Ringkasan Pesanan</Text>
          <Text style={styles.eventTitle}>{event.title}</Text>
          <Text style={styles.eventMeta}>
            {formatEventDate(event.event_date)} • {event.location}
          </Text>

          <View style={styles.divider} />

          <View style={styles.row}>
            <Text style={styles.rowLabel}>Kategori</Text>
            <Text style={styles.rowVal}>{category.name}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>Harga Satuan</Text>
            <Text style={styles.rowVal}>{formatRupiah(category.price)}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>Jumlah Tiket</Text>
            <Text style={styles.rowVal}>{quantity} tiket</Text>
          </View>
          <View style={[styles.row, { marginTop: 8 }]}>
            <Text style={styles.totalLabel}>Total Bayar</Text>
            <Text style={styles.totalVal}>{formatRupiah(totalAmount)}</Text>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Data Pembeli</Text>
          <Text style={styles.inputLabel}>Nama Lengkap</Text>
          <TextInput
            style={styles.input}
            value={buyerName}
            onChangeText={setBuyerName}
            placeholder="Nama sesuai identitas"
            placeholderTextColor={COLORS.textLight}
          />
          <Text style={styles.inputLabel}>Email</Text>
          <TextInput
            style={styles.input}
            value={buyerEmail}
            onChangeText={setBuyerEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            placeholder="email@contoh.com"
            placeholderTextColor={COLORS.textLight}
          />
          <Text style={styles.inputLabel}>Nomor HP / WhatsApp</Text>
          <TextInput
            style={styles.input}
            value={buyerPhone}
            onChangeText={setBuyerPhone}
            keyboardType="phone-pad"
            placeholder="0812xxxxxxxx"
            placeholderTextColor={COLORS.textLight}
          />
        </View>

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
            Saya menyetujui Syarat & Ketentuan pembelian tiket resmi Concertix.
          </Text>
        </TouchableOpacity>
      </ScrollView>

      <View style={styles.stickyBar}>
        <View>
          <Text style={styles.stickyLabel}>Total Pembayaran</Text>
          <Text style={styles.stickyPrice}>{formatRupiah(totalAmount)}</Text>
        </View>
        <TouchableOpacity
          style={[styles.payBtn, submitting && styles.payBtnDisabled]}
          disabled={submitting}
          onPress={handleCreateOrder}
        >
          {submitting ? (
            <ActivityIndicator size="small" color="#ffffff" />
          ) : (
            <Text style={styles.payBtnText}>Buat Pesanan</Text>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bgPage },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: COLORS.bgCard,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.bgPage,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topTitle: { fontSize: 16, fontWeight: '800', color: COLORS.textMain },
  scrollBody: { padding: 16, paddingBottom: 32 },
  card: {
    backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.xl,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    marginBottom: 14,
    ...SHADOWS.card,
  },
  cardTitle: { fontSize: 15, fontWeight: '800', color: COLORS.textMain, marginBottom: 12 },
  eventTitle: { fontSize: 16, fontWeight: '800', color: COLORS.textMain },
  eventMeta: { fontSize: 12, color: COLORS.textMuted, marginTop: 4 },
  divider: { height: 1, backgroundColor: COLORS.borderSubtle, marginVertical: 12 },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  rowLabel: { fontSize: 13, color: COLORS.textMuted },
  rowVal: { fontSize: 13, fontWeight: '700', color: COLORS.textMain },
  totalLabel: { fontSize: 14, fontWeight: '800', color: COLORS.textMain },
  totalVal: { fontSize: 16, fontWeight: '900', color: COLORS.blue700 },
  inputLabel: { fontSize: 12, fontWeight: '700', color: COLORS.textMain, marginBottom: 6, marginTop: 10 },
  input: {
    minHeight: 46,
    backgroundColor: COLORS.bgPage,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    borderRadius: RADIUS.lg,
    paddingHorizontal: 14,
    fontSize: 14,
    color: COLORS.textMain,
  },
  termsRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 4 },
  termsText: { flex: 1, fontSize: 12, color: COLORS.textMuted, lineHeight: 18 },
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
  payBtn: {
    minHeight: 46,
    minWidth: 148,
    paddingHorizontal: 22,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.blue700,
    alignItems: 'center',
    justifyContent: 'center',
  },
  payBtnDisabled: { opacity: 0.7 },
  payBtnText: { fontSize: 14, fontWeight: '800', color: '#ffffff' },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.dangerBg,
    borderWidth: 1,
    borderColor: '#fecaca',
    borderRadius: RADIUS.lg,
    padding: 12,
    marginBottom: 14,
  },
  errorText: { flex: 1, fontSize: 12, fontWeight: '700', color: COLORS.danger },
});
