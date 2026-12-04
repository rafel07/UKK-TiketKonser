import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Platform,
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
import { Countdown } from '../src/components/Countdown';
import { StatusBadge } from '../src/components/StatusBadge';
import { generateQRMatrix } from '../src/utils/qrMatrix';
import { triggerHaptic } from '../src/utils/haptics';
import {
  OrderRecord,
  cancelOrder,
  formatRupiah,
  getOrderById,
  payOrder,
} from '../services/api';

type Props = NativeStackScreenProps<RootStackParamList, 'Payment'>;

export default function PaymentScreen({ navigation, route }: Props) {
  const { orderIdOrCode } = route.params;
  const [order, setOrder] = useState<OrderRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [expiredLocal, setExpiredLocal] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const loadOrder = useCallback(async () => {
    setErrorMsg('');
    try {
      const data = await getOrderById(orderIdOrCode);
      setOrder(data);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Pesanan tidak ditemukan.';
      setErrorMsg(msg);
      Alert.alert('Gagal Memuat', msg);
    } finally {
      setLoading(false);
    }
  }, [orderIdOrCode]);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      loadOrder();
    });
    return unsubscribe;
  }, [navigation, loadOrder]);

  const qrisMatrix = useMemo(() => {
    if (!order) return [];
    return generateQRMatrix(`CONCERTIX-PAY-${order.orderCode}`, 25);
  }, [order]);

  const vaNumber = useMemo(() => {
    if (!order) return '880800000000';
    const digits = order.orderCode.replace(/\D/g, '').slice(-8).padStart(8, '0');
    return `8808${digits}`;
  }, [order]);

  const handleConfirmPay = async () => {
    if (!order) return;
    setProcessing(true);
    setErrorMsg('');
    try {
      const updated = await payOrder(order.id, order.paymentMethod);
      setOrder(updated);
      triggerHaptic('success');
    } catch (err) {
      triggerHaptic('error');
      const msg = err instanceof Error ? err.message : 'Tidak dapat memproses pembayaran.';
      setErrorMsg(msg);
      Alert.alert('Pembayaran Gagal', msg);
    } finally {
      setProcessing(false);
    }
  };

  const performCancel = async () => {
    if (!order) return;
    setProcessing(true);
    setErrorMsg('');
    try {
      const updated = await cancelOrder(order.id);
      setOrder(updated);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal membatalkan pesanan.';
      setErrorMsg(msg);
      Alert.alert('Gagal', msg);
    } finally {
      setProcessing(false);
    }
  };

  const handleCancelOrder = () => {
    if (!order) return;
    if (Platform.OS === 'web') {
      void performCancel();
      return;
    }
    Alert.alert(
      'Batalkan Pesanan',
      'Apakah Anda yakin ingin membatalkan pesanan ini? Kuota tiket akan dikembalikan.',
      [
        { text: 'Tidak', style: 'cancel' },
        {
          text: 'Ya, Batalkan',
          style: 'destructive',
          onPress: performCancel,
        },
      ]
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color={COLORS.blue700} />
          <Text style={styles.loadingText}>Memuat tagihan pembayaran...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!order) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centerBox}>
          <Ionicons name="alert-circle-outline" size={44} color={COLORS.danger} />
          <Text style={styles.resultDesc}>{errorMsg || 'Pesanan tidak ditemukan.'}</Text>
          <TouchableOpacity style={styles.primaryBtn} onPress={() => navigation.goBack()}>
            <Text style={styles.primaryBtnText}>Kembali</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const upperStatus = String(order.status || 'PENDING').toUpperCase();

  if (upperStatus === 'PAID' || upperStatus === 'COMPLETED') {
    return (
      <SafeAreaView style={styles.container} edges={['top', 'left', 'right', 'bottom']}>
        <View style={styles.centerBox}>
          <Ionicons name="checkmark-circle" size={84} color={COLORS.success} />
          <Text style={styles.resultTitle}>Pembayaran Berhasil!</Text>
          <Text style={styles.resultDesc}>
            Pesanan {order.orderCode} sudah lunas dan {order.tickets?.length || 1} E-Ticket QR resmi telah diterbitkan.
          </Text>
          <TouchableOpacity
            style={styles.primaryBtn}
            onPress={() =>
              navigation.reset({
                index: 0,
                routes: [{ name: 'MainTabs', params: { initialTab: 'Tiket' } }],
              })
            }
          >
            <Ionicons name="qr-code" size={18} color="#ffffff" />
            <Text style={styles.primaryBtnText}>Lihat Tiket Saya</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  if (
    upperStatus === 'CANCELLED' ||
    upperStatus === 'EXPIRED' ||
    upperStatus === 'FAILED' ||
    upperStatus === 'REFUNDED' ||
    expiredLocal
  ) {
    return (
      <SafeAreaView style={styles.container} edges={['top', 'left', 'right', 'bottom']}>
        <View style={styles.centerBox}>
          <Ionicons name="close-circle" size={84} color={COLORS.danger} />
          <Text style={styles.resultTitle}>
            {upperStatus === 'CANCELLED'
              ? 'Pesanan Dibatalkan'
              : upperStatus === 'REFUNDED'
                ? 'Pesanan Direfund'
                : 'Batas Pembayaran Habis'}
          </Text>
          <Text style={styles.resultDesc}>
            Pesanan {order.orderCode} sudah tidak aktif. Silakan buat pemesanan baru dari halaman Events.
          </Text>
          <TouchableOpacity
            style={styles.primaryBtn}
            onPress={() =>
              navigation.reset({
                index: 0,
                routes: [{ name: 'MainTabs', params: { initialTab: 'Events' } }],
              })
            }
          >
            <Text style={styles.primaryBtnText}>Cari Konser Lain</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const firstItem = order.orderItems?.[0];

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right', 'bottom']}>
      <View style={styles.topBar}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={20} color={COLORS.textMain} />
        </TouchableOpacity>
        <Text style={styles.topTitle}>Pembayaran</Text>
        <View style={{ width: 38 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollBody}>
        {!!errorMsg && (
          <View style={styles.errorBox}>
            <Ionicons name="alert-circle" size={18} color={COLORS.danger} />
            <Text style={styles.errorText}>{errorMsg}</Text>
          </View>
        )}

        <View style={styles.timerCard}>
          <Countdown
            expiresAt={order.expiredAt || undefined}
            label="Batas bayar"
            onExpire={() => {
              triggerHaptic('error');
              setExpiredLocal(true);
            }}
          />
          <Text style={styles.orderCode}>Kode Pesanan: {order.orderCode}</Text>
          {firstItem?.ticketCategory?.event?.title ? (
            <Text style={styles.eventSubtitle}>
              {firstItem.ticketCategory.event.title} • {firstItem.ticketCategory.name} ({firstItem.quantity}x)
            </Text>
          ) : null}
        </View>

        <View style={styles.card}>
          <View style={styles.methodHeader}>
            <StatusBadge variant="pending" />
            <Text style={styles.methodName}>{order.paymentMethod}</Text>
          </View>

          {order.paymentMethod === 'QRIS' ? (
            <View style={{ alignItems: 'center', marginVertical: 12 }}>
              <View style={styles.qrisBox}>
                {qrisMatrix.map((row, r) => (
                  <View key={r} style={{ flexDirection: 'row' }}>
                    {row.map((cell, c) => (
                      <View
                        key={`${r}-${c}`}
                        style={{
                          width: 7,
                          height: 7,
                          backgroundColor: cell ? COLORS.textMain : '#ffffff',
                        }}
                      />
                    ))}
                  </View>
                ))}
              </View>
              <Text style={styles.hint}>Scan QRIS melalui aplikasi e-wallet atau mobile banking Anda</Text>
            </View>
          ) : (
            <View style={styles.vaBox}>
              <Text style={styles.vaLabel}>Nomor Virtual Account ({order.paymentMethod})</Text>
              <Text selectable style={styles.vaNumber}>
                {vaNumber}
              </Text>
            </View>
          )}

          <View style={styles.totalBox}>
            <Text style={styles.vaLabel}>Total Transfer</Text>
            <Text selectable style={styles.totalAmount}>
              {formatRupiah(order.totalAmount)}
            </Text>
          </View>

          <TouchableOpacity
            style={[styles.primaryBtn, processing && styles.btnDisabled]}
            disabled={processing}
            onPress={handleConfirmPay}
          >
            {processing ? (
              <ActivityIndicator size="small" color="#ffffff" />
            ) : (
              <>
                <Ionicons name="checkmark-done-circle" size={18} color="#ffffff" />
                <Text style={styles.primaryBtnText}>Konfirmasi Pembayaran</Text>
              </>
            )}
          </TouchableOpacity>

          <TouchableOpacity style={styles.cancelBtn} disabled={processing} onPress={handleCancelOrder}>
            <Text style={styles.cancelBtnText}>Batalkan Pesanan</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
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
  scrollBody: { padding: 18, paddingBottom: 36 },
  centerBox: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 28 },
  loadingText: { marginTop: 12, fontSize: 13, color: COLORS.textMuted },
  resultTitle: { fontSize: 22, fontWeight: '900', color: COLORS.textMain, textAlign: 'center', marginTop: 14 },
  resultDesc: {
    fontSize: 14,
    color: COLORS.textMuted,
    textAlign: 'center',
    lineHeight: 21,
    marginVertical: 14,
  },
  timerCard: {
    backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.xl,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    marginBottom: 14,
    gap: 8,
  },
  orderCode: { fontSize: 13, fontWeight: '800', color: COLORS.textMain },
  eventSubtitle: { fontSize: 12, color: COLORS.textMuted },
  card: {
    backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.xl,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    ...SHADOWS.card,
  },
  methodHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  methodName: { fontSize: 15, fontWeight: '800', color: COLORS.blue700 },
  qrisBox: {
    padding: 14,
    backgroundColor: '#ffffff',
    borderRadius: RADIUS.xl,
    borderWidth: 2,
    borderColor: COLORS.blue100,
    marginBottom: 10,
  },
  hint: { fontSize: 12, color: COLORS.textMuted, textAlign: 'center' },
  vaBox: {
    backgroundColor: COLORS.bgPage,
    borderRadius: RADIUS.lg,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  vaLabel: { fontSize: 11, fontWeight: '700', color: COLORS.textMuted, marginBottom: 4 },
  vaNumber: { fontSize: 20, fontWeight: '900', color: COLORS.textMain, letterSpacing: 1 },
  totalBox: {
    backgroundColor: COLORS.blue50,
    borderRadius: RADIUS.lg,
    padding: 14,
    marginTop: 8,
    marginBottom: 16,
  },
  totalAmount: { fontSize: 22, fontWeight: '900', color: COLORS.blue700 },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    minHeight: 48,
    paddingHorizontal: 22,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.blue700,
  },
  btnDisabled: { opacity: 0.7 },
  primaryBtnText: { color: '#ffffff', fontSize: 14, fontWeight: '800' },
  cancelBtn: {
    minHeight: 44,
    marginTop: 10,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.danger,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelBtnText: { color: COLORS.danger, fontSize: 13, fontWeight: '700' },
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
