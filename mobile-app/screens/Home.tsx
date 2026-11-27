import React from 'react';
import { View, Text, FlatList, TouchableOpacity, Image, StyleSheet, ScrollView, Dimensions, SafeAreaView } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { EventItem, RootStackParamList } from '../types/navigation';

const { width } = Dimensions.get('window');

const EVENTS: EventItem[] = [
  { id: '1', title: 'AMMARUL VS JEKA', subtitle: 'Combat Showbiz 2026', date: '29 Agustus', location: 'Senayan', price: 250000, img: 'https://images.unsplash.com/photo-1540039155732-68473688fb00?q=80&w=800&auto=format&fit=crop', ticketCategories: [{ id: '1-vip', name: 'VIP', price: 250000 }] },
  { id: '2', title: 'Coldplay', subtitle: 'Music of the Spheres', date: '15 Nov', location: 'Gelora Bung Karno', price: 850000, img: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?q=80&w=1200&auto=format&fit=crop', ticketCategories: [{ id: '2-tribune', name: 'Tribune A', price: 850000 }] },
  { id: '3', title: 'DJAKARTA WAREHOUSE', subtitle: 'The Biggest EDM Festival', date: '11-13 Des', location: 'JIEXPO Kemayoran', price: 350000, img: 'https://images.unsplash.com/photo-1470229722913-7c092bce6283?q=80&w=800&auto=format&fit=crop', ticketCategories: [{ id: '3-festival', name: 'Festival', price: 350000 }] },
];

export function HomeScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Selamat datang di GerrTiket</Text>
            <Text style={styles.heading}>Temukan Konser Impianmu</Text>
          </View>
          <TouchableOpacity style={styles.iconBtn} onPress={() => navigation.navigate('Orders' as never)}>
            <Ionicons name="card-outline" size={24} color="#1d4ed8" />
          </TouchableOpacity>
        </View>

        {/* Trending Section */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Sedang Tren 🔥</Text>
        </View>
        <FlatList
          data={EVENTS}
          horizontal
          showsHorizontalScrollIndicator={false}
          keyExtractor={(i) => i.id}
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 25 }}
          snapToInterval={width * 0.75 + 16}
          decelerationRate="fast"
          renderItem={({ item }) => (
            <TouchableOpacity activeOpacity={0.9} style={styles.cardTrending} onPress={() => navigation.navigate('EventDetail', { event: item })}>
              <Image style={styles.coverTrending} source={{ uri: item.img }} />
              <View style={styles.trendingGradient} />
              <View style={styles.badge}>
                <Text style={styles.badgeText}>TRENDING</Text>
              </View>
              <View style={styles.infoTrending}>
                <Text style={styles.titleTrending} numberOfLines={1}>{item.title}</Text>
                <Text style={styles.subtitleTrending} numberOfLines={1}>{item.subtitle}</Text>
                <View style={styles.rowTrending}>
                  <View style={styles.rowItem}>
                    <Ionicons name="calendar-outline" size={14} color="#f8fafc" />
                    <Text style={styles.metaTrending}>{item.date}</Text>
                  </View>
                  <View style={styles.rowItem}>
                    <Ionicons name="location-outline" size={14} color="#f8fafc" />
                    <Text style={styles.metaTrending} numberOfLines={1}>{item.location}</Text>
                  </View>
                </View>
              </View>
            </TouchableOpacity>
          )}
        />

        {/* All Events Section */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Semua Event</Text>
          <Text style={styles.link}>3 event tersedia</Text>
        </View>

        <View style={styles.listContainer}>
          {EVENTS.map((item) => (
            <TouchableOpacity activeOpacity={0.8} key={item.id} style={styles.card} onPress={() => navigation.navigate('EventDetail', { event: item })}>
              <Image style={styles.cover} source={{ uri: item.img }} />
              <View style={styles.info}>
                <Text style={styles.title} numberOfLines={1}>{item.title}</Text>
                <Text style={styles.subtitle} numberOfLines={1}>{item.subtitle}</Text>
                <View style={styles.cardRow}>
                  <Ionicons name="calendar" size={14} color="#94a3b8" />
                  <Text style={styles.meta}>{item.date}</Text>
                  <Text style={styles.dot}>•</Text>
                  <Ionicons name="location" size={14} color="#94a3b8" />
                  <Text style={styles.meta} numberOfLines={1}>{item.location}</Text>
                </View>
                <Text style={styles.price}>Rp {item.price.toLocaleString()}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 20, paddingBottom: 15 },
  greeting: { color: '#64748b', fontSize: 14, fontWeight: '600', marginBottom: 4 },
  heading: { color: '#0f172a', fontSize: 24, fontWeight: '900', letterSpacing: -0.5 },
  iconBtn: { backgroundColor: '#eff6ff', padding: 12, borderRadius: 100 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, marginBottom: 16, marginTop: 10 },
  sectionTitle: { color: '#0f172a', fontSize: 20, fontWeight: '800', letterSpacing: -0.5 },
  link: { color: '#2563eb', fontWeight: '700', fontSize: 14 },
  cardTrending: { backgroundColor: '#ffffff', borderRadius: 24, overflow: 'hidden', marginRight: 16, width: width * 0.75, shadowColor: '#2563eb', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.15, shadowRadius: 20, elevation: 8 },
  coverTrending: { width: '100%', height: 320 },
  trendingGradient: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 180, backgroundColor: 'rgba(15,23,42,0.8)' }, // Simulating gradient with dark overlay at bottom
  badge: { position: 'absolute', top: 16, left: 16, backgroundColor: '#2563eb', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
  badgeText: { color: '#ffffff', fontSize: 10, fontWeight: '900', letterSpacing: 1 },
  infoTrending: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: 20 },
  titleTrending: { color: '#ffffff', fontWeight: '900', fontSize: 22, marginBottom: 4, letterSpacing: -0.5 },
  subtitleTrending: { color: '#93c5fd', fontSize: 14, fontWeight: '500', marginBottom: 12 },
  rowTrending: { flexDirection: 'row', alignItems: 'center' },
  rowItem: { flexDirection: 'row', alignItems: 'center', marginRight: 12 },
  metaTrending: { color: '#f8fafc', fontSize: 13, marginLeft: 6, fontWeight: '500' },
  listContainer: { paddingHorizontal: 20 },
  card: { backgroundColor: '#ffffff', borderRadius: 20, overflow: 'hidden', marginBottom: 16, flexDirection: 'row', shadowColor: '#94a3b8', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.15, shadowRadius: 12, elevation: 4, borderWidth: 1, borderColor: '#f1f5f9' },
  cover: { width: 120, height: 130 },
  info: { padding: 16, flex: 1, justifyContent: 'center' },
  title: { color: '#0f172a', fontWeight: '800', fontSize: 16, marginBottom: 2 },
  subtitle: { color: '#64748b', fontSize: 13, marginBottom: 8 },
  cardRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  meta: { color: '#64748b', fontSize: 12, marginLeft: 4, fontWeight: '500' },
  dot: { color: '#cbd5e1', marginHorizontal: 6, fontSize: 12 },
  price: { color: '#2563eb', fontWeight: '900', fontSize: 17 },
});

export default HomeScreen;
