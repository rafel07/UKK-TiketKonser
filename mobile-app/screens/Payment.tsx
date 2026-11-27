import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import type { RootStackParamList } from '../types/navigation';
import { COLORS, RADIUS, SHADOWS, UI_LABELS, formatIDR } from '../src/theme/tokens';
import { MOTION_DURATION, MOTION_EASING } from '../src/theme/motion';
import { Countdown } from '../src/components/Countdown';
import { StatusBadge } from '../src/components/StatusBadge';
import { issueMobileTicketsForOrder, saveMobileOrder } from '../src/data/mockConcerts';
import { generateQRMatrix } from '../src/utils/qrMatrix';
import { triggerHaptic } from '../src/utils/haptics';

export function PaymentScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<RouteProp<RootStackParamList, 'Payment'>>();
  const [order, setOrder] = useState(route.params.order);
  const [status, setStatus] = useState<'pending' | 'paid' | 'expired' | 'failed'>(
    order.status === 'paid' ? 'paid' : order.status === 'expired' ? 'expired' : 'pending'
  );
  const [checking, setChecking] = useState(false);
  const successScale = useRef(new Animated.Value(0.6)).current;

  const vaNumber = useMemo(() => `88012${order.orderCode.replace(/\D/g, '').padEnd(8, '0')}`, [order.orderCode]);
  const qrisMatrix = useMemo(() => generateQRMatrix(`QRIS_${order.orderCode}_${order.total}`, 21), []);

  // 5-second status polling when pending
  useEffect(() => {
    if (status !== 'pending') return;
    const poll = setInterval(() => {
      if (new Date(order.expiresAt).getTime() <= Date.now()) {
        setStatus('expired');
        saveMobileOrder({ ...order, status: 'expired' });
      }
    }, UI_LABELS.pollIntervalMs);
    return () => clearInterval(poll);
  }, [status, order]);

  useEffect(() => {
    if (status === 'paid') {
      triggerHaptic('success');
      Animated.spring(successScale, {
        toValue: 1,
        friction: 5,
        tension: 80,
        useNativeDriver: true,
      }).start();
    }
  }, [status, successScale]);

  const handleCopy = (label: string, val: string) => {
    triggerHaptic('light');
    if (Platform.OS === 'web' && typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(val);
    }
    Alert.alert('Disalin', `${label} (${val}) disalin ke clipboard.`);
  };

  const handleCheckPayment = async () => {
    if (status === 'expired') return;
    setChecking(true);
    triggerHaptic('light');

    setTimeout(async () => {
      const updated = { ...order, status: 'paid' as const };
      await saveMobileOrder(updated);
      await issueMobileTicketsForOrder(updated);
      setOrder(updated);
      setStatus('paid');
      setChecking(false);
    }, 650);
  };

  if (status === 'paid') {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centerBox}>
          <Animated.View style={[styles.successIcon, { transform: [{ scale: successScale }] }]}>
            <Ionicons name="checkmark-circle" size={68} color={COLORS.success} />
          </Animated.View>
          <StatusBadge variant="paid" label="PEMBAYARAN BERHASIL" />
          <Text style={styles.resultTitle}>Tiket Berhasil Diterbitkan!</Text>
          <Text style={styles.resultDesc}>
            Pesanan {order.orderCode} ({order.quantity}× {order.categoryName}) telah lunas. 1 tiket = 1 QR unik sudah tersedia di menu Tiket Saya.
          </Text>
          <TouchableOpacity
            style={styles.primaryBtn}
            onPress={() => navigation.navigate('MainTabs', { initialTab: 'Tiket' })}
          >
            <Ionicons name="qr-code-outline" size={18} color="#ffffff" />
            <Text style={styles.primaryBtnText}>Lihat Tiket Saya (QR)</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  if (status === 'expired' || status === 'failed') {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centerBox}>
          <Ionicons name="close-circle" size={64} color={COLORS.danger} style={{ marginBottom: 12 }} />
          <StatusBadge variant={status} />
          <Text style={styles.resultTitle}>
            {status === 'expired' ? 'Batas Waktu Pembayaran Habis' : 'Pembayaran Gagal'}
          </Text>
          <Text style={styles.resultDesc}>
            Pesanan {order.orderCode} tidak dapat dilanjutkan dan stok tiket telah dilepas kembali.
          </Text>
          <TouchableOpacity
            style={styles.primaryBtn}
            onPress={() => navigation.navigate('MainTabs', { initialTab: 'Konser' })}
          >
            <Text style={styles.primaryBtnText}>Pilih Konser Lain</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
        <View style={styles.timerCard}>
          <Countdown
            expiresAt={order.expiresAt}
            label="Selesaikan sebelum"
            onExpire={() => {
              triggerHaptic('error');
              setStatus('expired');
              saveMobileOrder({ ...order, status: 'expired' });
            }}
          />
          <Text style={styles.orderCode}>Kode: {order.orderCode}</Text>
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
                        style={{ width: 7, height: 7, backgroundColor: cell ? COLORS.textMain : '#ffffff' }}
                      />
                    ))}
                  </View>
                ))}
              </View>
              <Text style={styles.hint}>Scan QRIS menggunakan GoPay, OVO, Dana, atau Mobile Banking</Text>
            </View>
          ) : (
            <View style={styles.vaBox}>
              <Text style={styles.vaLabel}>Nomor Virtual Account</Text>
              <View style={styles.vaRow}>
                <Text style={styles.vaNumber}>{vaNumber}</Text>
                <TouchableOpacity style={styles.copyBtn} onPress={() => handleCopy('Nomor VA', vaNumber)}>
                  <Ionicons name="copy-outline" size={14} color={COLORS.blue700} />
                  <Text style={styles.copyText}>Salin</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          <View style={styles.totalBox}>
            <View>
              <Text style={styles.vaLabel}>Nominal Transfer</Text>
              <Text style={styles.totalAmount}>{formatIDR(order.total)}</Text>
            </View>
            <TouchableOpacity style={styles.copyBtn} onPress={() => handleCopy('Nominal', String(order.total))}>
              <Ionicons name="copy-outline" size={14} color={COLORS.blue700} />
              <Text style={styles.copyText}>Salin</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={styles.primaryBtn}
            disabled={checking}
            onPress={handleCheckPayment}
          >
            <Ionicons name="refresh" size={18} color="#ffffff" />
            <Text style={styles.primaryBtnText}>
              {checking ? 'Memeriksa Status...' : 'Cek Status Pembayaran'}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bgPage },
  centerBox: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 28 },
  successIcon: { marginBottom: 12 },
  resultTitle: { fontSize: 22, fontWeight: '900', color: COLORS.textMain, textAlign: 'center', marginTop: 12 },
  resultDesc: { fontSize: 14, color: COLORS.textMuted, textAlign: 'center', lineHeight: 22, marginVertical: 12 },
  timerCard: {
    backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.xl,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    marginBottom: 16,
    gap: 8,
  },
  orderCode: { fontSize: 13, fontWeight: '700', color: COLORS.textMuted },
  card: {
    backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.xl,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    ...SHADOWS.sm,
  },
  methodHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  methodName: { fontSize: 15, fontWeight: '800', color: COLORS.textMain },
  qrisBox: { padding: 14, borderRadius: RADIUS.lg, borderWidth: 1, borderColor: COLORS.borderLight, backgroundColor: '#ffffff' },
  hint: { fontSize: 12, color: COLORS.textMuted, textAlign: 'center', marginTop: 8 },
  vaBox: { backgroundColor: COLORS.bgPage, padding: 14, borderRadius: RADIUS.lg, marginBottom: 12 },
  vaLabel: { fontSize: 12, color: COLORS.textMuted, fontWeight: '600' },
  vaRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 },
  vaNumber: { fontSize: 18, fontWeight: '900', color: COLORS.textMain, letterSpacing: 1 },
  totalBox: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.blue50,
    padding: 14,
    borderRadius: RADIUS.lg,
    marginBottom: 16,
  },
  totalAmount: { fontSize: 18, fontWeight: '900', color: COLORS.blue700 },
  copyBtn: {
    minHeight: 38,
    paddingHorizontal: 12,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.bgCard,
    borderWidth: 1,
    borderColor: COLORS.blue200,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  copyText: { fontSize: 12, fontWeight: '700', color: COLORS.blue700 },
  primaryBtn: {
    minHeight: 48,
    width: '100%',
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.blue700,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 6,
  },
  primaryBtnText: { color: COLORS.textWhite, fontWeight: '800', fontSize: 15 },
});
