import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useIsFocused } from '@react-navigation/native';

export function OrdersScreen() {
  const [orders, setOrders] = useState<any[]>([]);
  const isFocused = useIsFocused();

  useEffect(() => {
    AsyncStorage.getItem('gerrtiket_orders')
      .then((raw) => setOrders(raw ? JSON.parse(raw) : []))
      .catch(() => setOrders([]));
  }, [isFocused]);

  return (
    <View style={styles.container}>
      {orders.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyText}>Belum ada pesanan</Text>
        </View>
      ) : (
        <FlatList 
          data={orders} 
          keyExtractor={i=>i.id} 
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 20 }}
          renderItem={({item}) => (
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <Text style={styles.title}>{item.eventTitle}</Text>
                <Text style={styles.status}>Berhasil</Text>
              </View>
              <Text style={styles.ticketType}>Tiket: {item.ticketName}</Text>
              <Text style={styles.meta}>{new Date(item.createdAt).toLocaleString()}</Text>
              <View style={styles.divider} />
              <View style={styles.cardFooter}>
                <Text style={styles.totalLabel}>Total Pembayaran</Text>
                <Text style={styles.price}>Rp {item.total.toLocaleString()}</Text>
              </View>
            </View>
          )} 
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#f8fafc' },
  emptyState: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyText: { color: '#94a3b8', fontSize: 16 },
  card: { backgroundColor: '#ffffff', padding: 18, borderRadius: 16, marginBottom: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 2 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  title: { color: '#1e293b', fontWeight: '800', fontSize: 16, flex: 1 },
  status: { color: '#10b981', fontSize: 12, fontWeight: '700', backgroundColor: '#d1fae5', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8, overflow: 'hidden' },
  ticketType: { color: '#475569', fontSize: 14, marginBottom: 4 },
  meta: { color: '#94a3b8', fontSize: 12 },
  divider: { height: 1, backgroundColor: '#f1f5f9', marginVertical: 12 },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  totalLabel: { color: '#64748b', fontSize: 13 },
  price: { color: '#2563eb', fontWeight: '800', fontSize: 16 }
});

export default OrdersScreen;
