import React from 'react';
import { View, Text, Image, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';

export function EventDetailScreen() {
  const route = useRoute();
  const navigation = useNavigation();
  const { id } = (route.params || {}) as any;

  // mock
  const event = { id, title: 'AMMARUL VS JEKA', date: '29 Agustus 2026', price: 250000 };

  return (
    <ScrollView style={styles.container}>
      <Image style={styles.hero} source={{ uri: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?q=80&w=1200&auto=format&fit=crop' }} />
      <View style={styles.body}>
        <Text style={styles.title}>{event.title}</Text>
        <Text style={styles.meta}>{event.date}</Text>
        <Text style={styles.price}>Mulai dari Rp {event.price.toLocaleString()}</Text>

        <TouchableOpacity style={styles.button} onPress={() => navigation.navigate('Ticket' as never, { event } as never)}>
          <Text style={styles.buttonText}>Pilih Tiket</Text>
        </TouchableOpacity>

        <View style={{ marginTop: 16 }}>
          <Text style={styles.sectionTitle}>Deskripsi</Text>
          <Text style={styles.text}>Pertunjukan spektakuler dengan pengisi acara ternama. Dapatkan pengalaman tak terlupakan.</Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0b0d1e' },
  hero: { height: 260, width: '100%' },
  body: { padding: 16 },
  title: { color: '#fff', fontSize: 22, fontWeight: '800' },
  meta: { color: '#9ca3af', marginTop: 6 },
  price: { color: '#f59e0b', marginTop: 8, fontWeight: '800' },
  button: { marginTop: 16, backgroundColor: '#f59e0b', padding: 14, borderRadius: 12, alignItems: 'center' },
  buttonText: { fontWeight: '800', color: '#081130' },
  sectionTitle: { color: '#fff', fontWeight: '700', marginBottom: 8 },
  text: { color: '#cbd5e1', lineHeight: 20 }
});

export default EventDetailScreen;
