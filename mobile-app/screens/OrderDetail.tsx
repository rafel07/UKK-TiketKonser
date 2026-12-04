import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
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
import { QRModal } from '../src/components/QRModal';
import {
  OrderRecord,
  TicketRecord,
  formatEventDate,
  formatRupiah,
  getOrderById,
} from '../services/api';

type Props = NativeStackScreenProps<RootStackParamList, 'OrderDetail'>;

export default function OrderDetailScreen({ navigation, route }: Props) {
  const { orderIdOrCode } = route.params;
  const [order, setOrder] = useState<OrderRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [qrTicket, setQrTicket] = useState<TicketRecord | null>(null);

  const loadOrder = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getOrderById(orderIdOrCode);
      setOrder(data);
    } catch {
      setOrder(null);
    } finally {
      setLoading(false);
    }
  }, [orderIdOrCode]);

  useEffect(() => {
    loadOrder();
  }, [loadOrder]);

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color={COLORS.blue700} />
        </View>
      </SafeAreaView>
    );
  }

  if (!order) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centerBox}>
          <Text style={styles.emptyText}>Detail pesanan tidak ditemukan.</Text>
          <TouchableOpacity style={styles.primaryBtn} onPress={() => navigation.goBack()}>
            <Text style={styles.primaryBtnText}>Kembali</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const upperStatus = String(order.status).toUpperCase();
  const isPaid = upperStatus === 'PAID' || upperStatus === 'COMPLETED';
  const items = order.orderItems || order.items || [];
  const firstEvent = items[0]?.ticketCategory?.event;

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right', 'bottom']}>
      <View style={styles.topBar}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={20} color={COLORS.textMain} />
        </TouchableOpacity>
        <Text style={styles.topTitle}>Detail Pesanan</Text>
        <View style={{ width: 38 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollBody}>
        <View style={styles.card}>
          <View style={styles.rowBetween}>
            <Text style={styles.orderCode}>{order.orderCode}</Text>
            <StatusBadge
              variant={isPaid ? 'paid' : upperStatus === 'PENDING' ? 'pending' : 'expired'}
            />
          </View>
          {firstEvent ? (
            <View style={{ marginTop: 10 }}>
              <Text style={styles.eventTitle}>{firstEvent.title}</Text>
              <Text style={styles.eventMeta}>
                {formatEventDate(firstEvent.eventDate)} • {firstEvent.location}
              </Text>
            </View>
          ) : null}

          <View style={styles.divider} />

          {items.map((item, idx) => (
            <View key={item.id || idx} style={styles.rowBetween}>
              <Text style={styles.itemText}>
                {item.ticketCategory?.name || item.category_name || 'Tiket'} x{item.quantity}
              </Text>
              <Text style={styles.itemPrice}>{formatRupiah(item.subtotal)}</Text>
            </View>
          ))}

          <View style={styles.divider} />

          <View style={styles.rowBetween}>
            <Text style={styles.totalLabel}>Total ({order.paymentMethod})</Text>
            <Text style={styles.totalVal}>{formatRupiah(order.totalAmount)}</Text>
          </View>
        </View>

        {order.buyer ? (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Data Pembeli</Text>
            <Text style={styles.buyerLine}>{order.buyer.name}</Text>
            <Text style={styles.buyerSub}>{order.buyer.email}</Text>
            {!!order.buyer.phone && <Text style={styles.buyerSub}>{order.buyer.phone}</Text>}
          </View>
        ) : null}

        {upperStatus === 'PENDING' ? (
          <TouchableOpacity
            style={styles.primaryBtn}
            onPress={() => navigation.navigate('Payment', { orderIdOrCode: order.orderCode })}
          >
            <Text style={styles.primaryBtnText}>Lanjutkan Pembayaran</Text>
          </TouchableOpacity>
        ) : null}

        {order.tickets && order.tickets.length > 0 ? (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>E-Ticket Terbit ({order.tickets.length})</Text>
            {order.tickets.map((t) => {
              const holderName = t.holder_name || order.buyer?.name || '-';
              return (
                <TouchableOpacity
                  key={t.id}
                  style={styles.ticketRow}
                  onPress={() =>
                    setQrTicket({
                      ...t,
                      holder_name: holderName,
                      event_id: firstEvent?.id || 0,
                      event_title: firstEvent?.title || 'Konser Concertix',
                      venue_name: firstEvent?.location || '-',
                      city: firstEvent?.city || null,
                      event_date: firstEvent?.eventDate || '',
                      poster_image: firstEvent?.image || null,
                      artist_name: firstEvent?.artistName || null,
                      order_code: order.orderCode,
                    })
                  }
                >
                  <View style={{ flex: 1 }}>
                    <Text style={styles.ticketCode}>{t.ticket_code}</Text>
                    <Text style={styles.ticketCat}>
                      {t.category_name} • {holderName}
                    </Text>
                  </View>
                  <Ionicons name="qr-code" size={22} color={COLORS.blue700} />
                </TouchableOpacity>
              );
            })}
          </View>
        ) : null}
      </ScrollView>

      <QRModal visible={!!qrTicket} ticket={qrTicket} onClose={() => setQrTicket(null)} />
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
  centerBox: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, gap: 12 },
  emptyText: { fontSize: 14, color: COLORS.textMuted },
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
  cardTitle: { fontSize: 15, fontWeight: '800', color: COLORS.textMain, marginBottom: 10 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  orderCode: { fontSize: 14, fontWeight: '800', color: COLORS.blue700 },
  eventTitle: { fontSize: 17, fontWeight: '800', color: COLORS.textMain },
  eventMeta: { fontSize: 12, color: COLORS.textMuted, marginTop: 3 },
  divider: { height: 1, backgroundColor: COLORS.borderSubtle, marginVertical: 12 },
  itemText: { fontSize: 13, fontWeight: '600', color: COLORS.textMain },
  itemPrice: { fontSize: 13, fontWeight: '700', color: COLORS.textMain },
  totalLabel: { fontSize: 14, fontWeight: '800', color: COLORS.textMain },
  totalVal: { fontSize: 16, fontWeight: '900', color: COLORS.blue700 },
  buyerLine: { fontSize: 14, fontWeight: '800', color: COLORS.textMain },
  buyerSub: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
  primaryBtn: {
    minHeight: 48,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.blue700,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
    paddingHorizontal: 20,
  },
  primaryBtnText: { fontSize: 14, fontWeight: '800', color: '#ffffff' },
  ticketRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderSubtle,
  },
  ticketCode: { fontSize: 13, fontWeight: '800', color: COLORS.textMain },
  ticketCat: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
});
