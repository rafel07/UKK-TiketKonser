import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';

export function OrdersScreen() {
  const [orders, setOrders] = useState<any[]>([]);

  useEffect(() => {
    try {
      const raw = (global as any).localStorage?.getItem('gerrtiket_orders');
      setOrders(raw ? JSON.parse(raw) : []);
    } catch { setOrders([]); }
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Riwayat Pesanan</Text>
      {orders.length === 0 ? (
        <Text style={{ color:'#9ca3af' }}>Belum ada pesanan</Text>
      ) : (
        <FlatList data={orders} keyExtractor={i=>i.id} renderItem={({item}) => (
          <View style={styles.card}>
            <Text style={styles.title}>{item.eventTitle}</Text>
            <Text style={styles.meta}>{new Date(item.createdAt).toLocaleString()}</Text>
            <Text style={styles.price}>Rp {item.total.toLocaleString()}</Text>
          </View>
        )} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex:1, padding:16, backgroundColor:'#0b0d1e' },
  heading: { color:'#fff', fontSize:20, fontWeight:'800', marginBottom:12 },
  card: { backgroundColor:'#0f1724', padding:12, borderRadius:10, marginBottom:10 },
  title: { color:'#fff', fontWeight:'700' },
  meta: { color:'#9ca3af', marginTop:6 },
  price: { color:'#f59e0b', fontWeight:'800', marginTop:8 }
});

export default OrdersScreen;
