import React, { useState } from 'react';
import { View, Text, TouchableOpacity, FlatList, StyleSheet } from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';

const TICKETS = [
  { id: '1', name: 'VIP', price: 250000 },
  { id: '2', name: 'Tribune A', price: 850000 },
  { id: '3', name: 'Festival', price: 350000 },
];

export function TicketScreen() {
  const route = useRoute();
  const navigation = useNavigation();
  const { event } = (route.params || {}) as any;
  const [selected, setSelected] = useState<string | null>(null);

  const buy = () => {
    const order = { id: `ord_${Date.now()}`, eventTitle: event?.title || 'Event', ticketName: (TICKETS.find(t=>t.id===selected) || TICKETS[0]).name, total: (TICKETS.find(t=>t.id===selected) || TICKETS[0]).price, createdAt: new Date().toISOString() };
    const raw = localStorage?.getItem?.('gerrtiket_orders') || null;
    const arr = raw ? JSON.parse(raw) : [];
    arr.unshift(order);
    try { localStorage.setItem('gerrtiket_orders', JSON.stringify(arr)); } catch {}
    navigation.navigate('Orders' as never);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Pilih Kelas Tiket</Text>
      <FlatList
        data={TICKETS}
        keyExtractor={i => i.id}
        renderItem={({ item }) => (
          <TouchableOpacity style={[styles.row, selected===item.id && styles.selected]} onPress={() => setSelected(item.id)}>
            <View>
              <Text style={styles.title}>{item.name}</Text>
              <Text style={styles.price}>Rp {item.price.toLocaleString()}</Text>
            </View>
            <Text style={styles.cta}>Pilih</Text>
          </TouchableOpacity>
        )}
      />

      <TouchableOpacity style={[styles.buyBtn, { opacity: selected ? 1 : 0.6 }]} disabled={!selected} onPress={buy}>
        <Text style={styles.buyText}>Pesan Sekarang</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex:1, padding:16, backgroundColor:'#0b0d1e' },
  heading: { color:'#fff', fontSize:20, fontWeight:'800', marginBottom:12 },
  row: { backgroundColor:'#0f1724', padding:14, borderRadius:12, marginBottom:10, flexDirection:'row', justifyContent:'space-between', alignItems:'center' },
  selected: { borderColor:'#f59e0b', borderWidth:2 },
  title: { color:'#fff', fontWeight:'700' },
  price: { color:'#9ca3af', marginTop:6 },
  cta: { color:'#f59e0b', fontWeight:'800' },
  buyBtn: { backgroundColor:'#f59e0b', padding:14, borderRadius:12, alignItems:'center', marginTop:12 },
  buyText: { fontWeight:'800', color:'#081130' }
});

export default TicketScreen;
