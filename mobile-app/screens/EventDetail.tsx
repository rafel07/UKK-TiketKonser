import React from 'react';
import { View, Text, Image, ScrollView, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');

export function EventDetailScreen() {
  const route = useRoute();
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const { event: selectedEvent } = (route.params || {}) as any;

  // mock
  const event = selectedEvent || { title: 'Event tidak ditemukan', subtitle: '', date: '-', time: '-', location: '-', price: 0, img: '' };

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.heroContainer}>
          <Image style={styles.hero} source={{ uri: event.img }} />
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <Ionicons name="chevron-back" size={24} color="#0f172a" />
          </TouchableOpacity>
        </View>
        
        <View style={styles.body}>
          <View style={styles.headerBox}>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>FESTIVAL</Text>
            </View>
            <Text style={styles.title}>{event.title}</Text>
            <Text style={styles.subtitle}>{event.subtitle}</Text>
            
            <View style={styles.divider} />
            
            <View style={styles.metaGrid}>
              <View style={styles.metaItem}>
                <View style={styles.iconCircle}>
                  <Ionicons name="calendar" size={20} color="#2563eb" />
                </View>
                <View>
                  <Text style={styles.metaLabel}>Tanggal</Text>
                  <Text style={styles.metaText}>{event.date}</Text>
                </View>
              </View>
              <View style={styles.metaItem}>
                <View style={styles.iconCircle}>
                  <Ionicons name="time" size={20} color="#2563eb" />
                </View>
                <View>
                  <Text style={styles.metaLabel}>Waktu</Text>
                  <Text style={styles.metaText}>{event.time}</Text>
                </View>
              </View>
              <View style={styles.metaItemFull}>
                <View style={styles.iconCircle}>
                  <Ionicons name="location" size={20} color="#2563eb" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.metaLabel}>Lokasi</Text>
                  <Text style={styles.metaText}>{event.location}</Text>
                </View>
              </View>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Tentang Event</Text>
            <Text style={styles.text}>Bersiaplah untuk menyaksikan pertunjukan spektakuler dengan pengisi acara ternama. Dapatkan pengalaman tak terlupakan di konser yang paling dinantikan tahun ini. Pertunjukan akan dilengkapi dengan tata cahaya panggung kelas dunia dan sistem audio terbaik. Jangan sampai kehabisan tiket!</Text>
          </View>
        </View>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: Math.max(20, insets.bottom) }]}>
        <View>
          <Text style={styles.priceLabel}>Harga Mulai Dari</Text>
          <Text style={styles.price}>Rp {event.price.toLocaleString()}</Text>
        </View>
        <TouchableOpacity disabled={!selectedEvent} activeOpacity={0.8} style={[styles.button, !selectedEvent && styles.disabledButton]} onPress={() => (navigation as any).navigate('Ticket', { event })}>
          <Text style={styles.buttonText}>Beli Tiket</Text>
          <Ionicons name="arrow-forward" size={18} color="#ffffff" style={{ marginLeft: 6 }} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  heroContainer: { position: 'relative' },
  hero: { height: 350, width: '100%' },
  backBtn: { position: 'absolute', top: 50, left: 20, backgroundColor: '#ffffff', padding: 8, borderRadius: 100, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 4 },
  body: { padding: 20, paddingBottom: 120 },
  headerBox: { backgroundColor: '#ffffff', borderRadius: 24, padding: 24, marginTop: -60, shadowColor: '#2563eb', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.08, shadowRadius: 24, elevation: 8 },
  badge: { backgroundColor: '#eff6ff', alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, marginBottom: 16 },
  badgeText: { color: '#2563eb', fontSize: 12, fontWeight: '800', letterSpacing: 1 },
  title: { color: '#0f172a', fontSize: 26, fontWeight: '900', marginBottom: 4, letterSpacing: -0.5 },
  subtitle: { color: '#64748b', fontSize: 15, fontWeight: '500' },
  divider: { height: 1, backgroundColor: '#f1f5f9', marginVertical: 20 },
  metaGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 16 },
  metaItem: { flexDirection: 'row', alignItems: 'center', width: '45%' },
  metaItemFull: { flexDirection: 'row', alignItems: 'center', width: '100%', marginTop: 8 },
  iconCircle: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#eff6ff', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  metaLabel: { color: '#94a3b8', fontSize: 12, marginBottom: 2 },
  metaText: { color: '#1e293b', fontSize: 14, fontWeight: '700' },
  section: { marginTop: 32 },
  sectionTitle: { color: '#0f172a', fontSize: 20, fontWeight: '800', marginBottom: 16, letterSpacing: -0.5 },
  text: { color: '#475569', lineHeight: 26, fontSize: 15 },
  footer: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: '#ffffff', padding: 20, paddingBottom: 30, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: -8 }, shadowOpacity: 0.05, shadowRadius: 16, elevation: 16 },
  priceLabel: { color: '#64748b', fontSize: 13, fontWeight: '500', marginBottom: 4 },
  price: { color: '#2563eb', fontSize: 22, fontWeight: '900' },
  button: { backgroundColor: '#2563eb', flexDirection: 'row', paddingVertical: 16, paddingHorizontal: 28, borderRadius: 16, alignItems: 'center', shadowColor: '#2563eb', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 12, elevation: 8 },
  buttonText: { fontWeight: '800', color: '#ffffff', fontSize: 16 },
  disabledButton: { opacity: 0.5 }
});

export default EventDetailScreen;
