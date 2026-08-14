import React from 'react';
import { View, Text, FlatList, TouchableOpacity, Image, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';

const EVENTS = [
  { id: '1', title: 'AMMARUL VS JEKA', date: '29 Agustus', location: 'Senayan', price: 250000 },
  { id: '2', title: 'Coldplay', date: '15 Nov', location: 'GBK', price: 850000 },
  { id: '3', title: 'DJAKARTA WAREHOUSE', date: '11-13 Des', location: 'JIEXPO', price: 350000 },
];

export function HomeScreen() {
  const navigation = useNavigation();

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Jelajahi Konser</Text>
      <FlatList
        data={EVENTS}
        keyExtractor={(i) => i.id}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.card} onPress={() => navigation.navigate('EventDetail' as never, { id: item.id } as never)}>
            <Image style={styles.cover} source={{ uri: 'https://images.unsplash.com/photo-1540039155732-68473688fb00?q=80&w=800&auto=format&fit=crop' }} />
            <View style={styles.info}>
              <Text style={styles.title}>{item.title}</Text>
              <Text style={styles.meta}>{item.date} • {item.location}</Text>
              <Text style={styles.price}>Rp {item.price.toLocaleString()}</Text>
            </View>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#0b0d1e' },
  heading: { color: '#fff', fontSize: 24, fontWeight: '800', marginBottom: 12 },
  card: { backgroundColor: '#0f1724', borderRadius: 12, overflow: 'hidden', marginBottom: 12, flexDirection: 'row' },
  cover: { width: 120, height: 100 },
  info: { padding: 12, flex: 1 },
  title: { color: '#fff', fontWeight: '700', fontSize: 16 },
  meta: { color: '#9ca3af', marginTop: 4 },
  price: { color: '#f59e0b', marginTop: 8, fontWeight: '800' },
});

export default HomeScreen;
