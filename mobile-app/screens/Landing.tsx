import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  Image,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import type { RootStackParamList } from '../types/navigation';
import { COLORS, RADIUS, SHADOWS, UI_LABELS, formatIDR } from '../src/theme/tokens';
import { MOTION_DURATION, MOTION_EASING, getReduceMotionEnabled } from '../src/theme/motion';
import { ConcertCard } from '../src/components/ConcertCard';
import { EmptyState } from '../src/components/EmptyState';
import { TrendingCarousel } from '../src/components/TrendingCarousel';
import { MOBILE_CONCERTS, MOBILE_FAQS } from '../src/data/mockConcerts';
import { triggerHaptic } from '../src/utils/haptics';

const { width } = Dimensions.get('window');

export function LandingScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [activeSlide, setActiveSlide] = useState(0);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [selectedCity, setSelectedCity] = useState('Semua Kota');
  const [selectedCategory, setSelectedCategory] = useState('Semua Kategori');
  const [openFaqId, setOpenFaqId] = useState<string | null>(MOBILE_FAQS[0]?.id || null);

  const heroFade = useRef(new Animated.Value(0)).current;

  // Featured Hero Slides
  const heroSlides = useMemo(() => {
    return [
      {
        id: '2',
        title: 'Djakarta Warehouse Project 2026 (DWP Fest)',
        category: 'EDM • ELECTRONIC / DANCE / HOUSE',
        description:
          'Festival musik elektronik terbesar di Asia Tenggara kembali hadir selama 3 hari berturut-turut! Menampilkan jajaran DJ peringkat top dunia, panggung spektakuler Garuda Land, dan efek laser termutakhir.',
        dateFormatted: '11 - 13 Desember 2026',
        time: '16:00 WIB - Late',
        location: 'JIExpo Kemayoran, Jakarta',
        priceStart: 950000,
        bannerImage:
          'https://images.unsplash.com/photo-1470229722913-7c092bce6283?q=80&w=1200&auto=format&fit=crop',
      },
      {
        id: '1',
        title: 'Coldplay: Music of the Spheres World Tour',
        category: 'BRITPOP • ALTERNATIVE ROCK',
        description:
          'Konser spektakuler penuh warna dengan gelang LED interaktif, tata panggung ramah lingkungan, dan lagu-lagu hits legendaris.',
        dateFormatted: '15 November 2026',
        time: '19:30 WIB',
        location: 'Gelora Bung Karno, Jakarta',
        priceStart: 850000,
        bannerImage:
          'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?q=80&w=1200&auto=format&fit=crop',
      },
    ];
  }, []);

  const currentSlide = heroSlides[activeSlide] || heroSlides[0];

  useEffect(() => {
    getReduceMotionEnabled().then((reduced) => {
      if (reduced) {
        heroFade.setValue(1);
        return;
      }
      Animated.timing(heroFade, {
        toValue: 1,
        duration: MOTION_DURATION.base,
        easing: MOTION_EASING.standard,
        useNativeDriver: true,
      }).start();
    });
  }, [activeSlide, heroFade]);

  const filteredConcerts = useMemo(() => {
    return MOBILE_CONCERTS.filter((c) => {
      const matchCity = selectedCity === 'Semua Kota' || c.city === selectedCity;
      const matchCat =
        selectedCategory === 'Semua Kategori' ||
        (c.category && c.category.toLowerCase().includes(selectedCategory.toLowerCase()));
      const q = searchKeyword.trim().toLowerCase();
      const matchSearch =
        !q ||
        c.title.toLowerCase().includes(q) ||
        c.location.toLowerCase().includes(q) ||
        (c.category || '').toLowerCase().includes(q);
      return matchCity && matchCat && matchSearch;
    });
  }, [searchKeyword, selectedCity, selectedCategory]);

  return (
    <SafeAreaView style={styles.container}>
      {/* ─── Top Presale Announcement Bar (Identical to Web) ─── */}
      <View style={styles.topAnnouncement}>
        <View style={styles.announcementRow}>
          <View style={styles.presaleBadge}>
            <Ionicons name="star" size={12} color="#0f172a" />
            <Text style={styles.presaleBadgeText}>PRESALE AKTIF</Text>
          </View>
          <Text style={styles.announcementText} numberOfLines={1}>
            Tiket <Text style={styles.boldText}>Coldplay</Text> & <Text style={styles.boldText}>DWP Fest 2026</Text> tersedia! Kode: <Text style={styles.voucherCode}>CONCERTIXFIRST</Text>
          </Text>
        </View>
      </View>

      {/* ─── Main Navbar (Identical to Web) ─── */}
      <View style={styles.navbar}>
        <View style={styles.navLeft}>
          <View style={styles.brandContainer}>
            <View style={styles.brandIconSquare}>
              <Ionicons name="musical-notes" size={16} color="#ffffff" />
            </View>
            <Text style={styles.brandText}>CONCERTIX</Text>
          </View>

          {/* Quick Nav Links on wide screens */}
          {width > 680 && (
            <View style={styles.navLinksRow}>
              <TouchableOpacity onPress={() => navigation.navigate('Landing')}>
                <Text style={[styles.navLink, styles.navLinkActive]}>Home</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => navigation.navigate('MainTabs', { initialTab: 'Konser' })}>
                <Text style={styles.navLink}>Explore Events</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => navigation.navigate('MainTabs', { initialTab: 'Konser' })}>
                <Text style={styles.navLink}>Categories</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        <View style={styles.navRight}>
          <TouchableOpacity
            style={styles.btnOutlineSm}
            onPress={() => {
              triggerHaptic('light');
              navigation.navigate('Login');
            }}
          >
            <Text style={styles.btnOutlineSmText}>Masuk</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.btnPrimarySm}
            onPress={() => {
              triggerHaptic('light');
              navigation.navigate('Register');
            }}
          >
            <Text style={styles.btnPrimarySmText}>Daftar</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* ─── Hero Showcase Section (Identical to Web Hero in screenshot) ─── */}
        <Animated.View style={[styles.heroSection, { opacity: heroFade }]}>
          <Image
            source={{ uri: currentSlide.bannerImage }}
            style={styles.heroBgImg}
            resizeMode="cover"
          />
          <View style={styles.heroOverlayGradient} />

          <View style={styles.heroContent}>
            {/* Badge Row */}
            <View style={styles.heroBadgeRow}>
              <View style={styles.heroBadgeYellow}>
                <Ionicons name="star" size={12} color="#0f172a" />
                <Text style={styles.heroBadgeYellowText}>FEATURED CONCERT</Text>
              </View>
              <View style={styles.heroBadgeBlue}>
                <Text style={styles.heroBadgeBlueText}>{currentSlide.category}</Text>
              </View>
            </View>

            {/* Title & Desc */}
            <Text style={styles.heroSlideTitle}>{currentSlide.title}</Text>
            <Text style={styles.heroSlideDesc}>{currentSlide.description}</Text>

            {/* Event Info Chips */}
            <View style={styles.infoChipsRow}>
              <View style={styles.infoChip}>
                <Ionicons name="calendar-outline" size={18} color={COLORS.yellow400} />
                <View>
                  <Text style={styles.chipLabel}>TANGGAL KONSER</Text>
                  <Text style={styles.chipValue}>{currentSlide.dateFormatted}</Text>
                </View>
              </View>

              <View style={styles.infoChip}>
                <Ionicons name="time-outline" size={18} color={COLORS.yellow400} />
                <View>
                  <Text style={styles.chipLabel}>WAKTU PERTUNJUKAN</Text>
                  <Text style={styles.chipValue}>{currentSlide.time}</Text>
                </View>
              </View>

              <View style={styles.infoChip}>
                <Ionicons name="location-outline" size={18} color={COLORS.yellow400} />
                <View>
                  <Text style={styles.chipLabel}>LOKASI VENUE</Text>
                  <Text style={styles.chipValue}>{currentSlide.location}</Text>
                </View>
              </View>
            </View>

            {/* Hero CTA Group */}
            <View style={styles.heroCtaGroup}>
              <TouchableOpacity
                style={styles.heroBuyBtn}
                activeOpacity={0.88}
                onPress={() => {
                  triggerHaptic('light');
                  const targetEvent =
                    MOBILE_CONCERTS.find((m) => m.id === currentSlide.id) || MOBILE_CONCERTS[0];
                  navigation.navigate('EventDetail', { event: targetEvent });
                }}
              >
                <Ionicons name="pricetag" size={18} color="#0f172a" />
                <Text style={styles.heroBuyBtnText}>
                  Beli Tiket Mulai {formatIDR(currentSlide.priceStart)}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.heroExploreBtn}
                activeOpacity={0.85}
                onPress={() => {
                  triggerHaptic('light');
                  navigation.navigate('MainTabs', { initialTab: 'Konser' });
                }}
              >
                <Text style={styles.heroExploreBtnText}>Explore Semua Event</Text>
                <Ionicons name="arrow-forward" size={16} color="#ffffff" />
              </TouchableOpacity>
            </View>

            {/* Slide Indicators & Navigation */}
            <View style={styles.sliderControlRow}>
              <View style={styles.sliderDots}>
                {heroSlides.map((_, dotIdx) => (
                  <TouchableOpacity
                    key={dotIdx}
                    onPress={() => setActiveSlide(dotIdx)}
                    style={[styles.dot, dotIdx === activeSlide && styles.dotActive]}
                  />
                ))}
              </View>

              <View style={styles.sliderArrows}>
                <TouchableOpacity
                  style={styles.arrowBtn}
                  onPress={() =>
                    setActiveSlide((prev) => (prev === 0 ? heroSlides.length - 1 : prev - 1))
                  }
                >
                  <Ionicons name="chevron-back" size={18} color="#ffffff" />
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.arrowBtn}
                  onPress={() => setActiveSlide((prev) => (prev + 1) % heroSlides.length)}
                >
                  <Ionicons name="chevron-forward" size={18} color="#ffffff" />
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Animated.View>

        {/* ─── Floating Multi-Filter Search Card (Identical to Web) ─── */}
        <View style={styles.floatingSearchContainer}>
          <View style={styles.floatingSearchCard}>
            <View style={styles.searchFieldBox}>
              <View style={styles.fieldHeader}>
                <Ionicons name="search" size={14} color={COLORS.blue700} />
                <Text style={styles.fieldLabel}>CARI KONSER ATAU ARTIS</Text>
              </View>
              <TextInput
                style={styles.fieldInput}
                placeholder="Coldplay, DWP, Sheila On 7..."
                placeholderTextColor={COLORS.textLight}
                value={searchKeyword}
                onChangeText={setSearchKeyword}
              />
            </View>

            <View style={styles.fieldDivider} />

            <View style={styles.searchFieldBox}>
              <View style={styles.fieldHeader}>
                <Ionicons name="location" size={14} color={COLORS.blue700} />
                <Text style={styles.fieldLabel}>PILIH KOTA</Text>
              </View>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.cityPillRow}>
                {['Semua Kota', 'Jakarta', 'Solo', 'Surabaya'].map((city) => {
                  const isSel = selectedCity === city;
                  return (
                    <TouchableOpacity
                      key={city}
                      style={[styles.miniCityChip, isSel && styles.miniCityChipActive]}
                      onPress={() => setSelectedCity(city)}
                    >
                      <Text style={[styles.miniCityText, isSel && styles.miniCityTextActive]}>{city}</Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>

            <TouchableOpacity
              style={styles.searchSubmitBtn}
              activeOpacity={0.85}
              onPress={() => {
                triggerHaptic('light');
                navigation.navigate('MainTabs', { initialTab: 'Konser' });
              }}
            >
              <Ionicons name="search" size={16} color="#ffffff" />
              <Text style={styles.searchSubmitBtnText}>Cari Tiket</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* ─── Trending Concerts Section ─── */}
        <View style={{ marginTop: 10 }}>
          <TrendingCarousel
            onSelectConcert={(item) => navigation.navigate('EventDetail', { event: item })}
          />
        </View>

        {/* ─── All Concerts Section ─── */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.sectionTitle}>Konser & Festival Pilihan</Text>
              <Text style={styles.sectionSubtitle}>Bermitra langsung dengan promotor resmi terdaftar</Text>
            </View>
            <TouchableOpacity onPress={() => navigation.navigate('MainTabs', { initialTab: 'Konser' })}>
              <Text style={styles.viewAllText}>Semua Event →</Text>
            </TouchableOpacity>
          </View>

          {filteredConcerts.length === 0 ? (
            <EmptyState
              title="Konser tidak ditemukan"
              description="Coba ubah kata kunci pencarian atau kota pilihanmu."
              ctaLabel="Reset Pencarian"
              onCtaPress={() => {
                setSearchKeyword('');
                setSelectedCity('Semua Kota');
              }}
            />
          ) : (
            filteredConcerts.map((ev) => (
              <ConcertCard
                key={ev.id}
                event={ev}
                onPress={(item) => navigation.navigate('EventDetail', { event: item })}
              />
            ))
          )}
        </View>

        {/* ─── 4 Steps Cara Beli ─── */}
        <View style={styles.section}>
          <View style={styles.howBanner}>
            <View style={styles.howBadge}>
              <Ionicons name="star" size={12} color={COLORS.yellow400} />
              <Text style={styles.howBadgeText}>PANDUAN MUDAH</Text>
            </View>
            <Text style={styles.howHeading}>Cara Membeli Tiket di Concertix</Text>
            <Text style={styles.howSubheading}>Hanya butuh 2 menit untuk mengamankan tiket konsermu.</Text>

            <View style={styles.stepGrid}>
              {[
                { n: '01', t: 'Pilih Konser & Tiket', d: 'Tentukan kategori VIP, Festival, atau Tribune.' },
                { n: '02', t: 'Isi Data Pembeli', d: 'Lengkapi nama, email, dan nomor HP resmi.' },
                { n: '03', t: 'Bayar via Midtrans', d: 'Pilih QRIS cepat atau Virtual Account bank.' },
                { n: '04', t: 'Terima E-Ticket QR', d: '1 tiket = 1 QR siap di-scan di venue konser.' },
              ].map((s) => (
                <View key={s.n} style={styles.stepBox}>
                  <Text style={styles.stepNumber}>{s.n}</Text>
                  <Text style={styles.stepTitle}>{s.t}</Text>
                  <Text style={styles.stepDesc}>{s.d}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        {/* ─── FAQ Accordion ─── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Pertanyaan yang Sering Diajukan (FAQ)</Text>
          {MOBILE_FAQS.map((faq) => {
            const isOpen = openFaqId === faq.id;
            return (
              <TouchableOpacity
                key={faq.id}
                activeOpacity={0.85}
                style={styles.faqCard}
                onPress={() => {
                  triggerHaptic('light');
                  setOpenFaqId(isOpen ? null : faq.id);
                }}
              >
                <View style={styles.faqHeader}>
                  <Text style={styles.faqQ}>{faq.question}</Text>
                  <Ionicons
                    name={isOpen ? 'chevron-up' : 'chevron-down'}
                    size={18}
                    color={COLORS.blue700}
                  />
                </View>
                {isOpen && <Text style={styles.faqA}>{faq.answer}</Text>}
              </TouchableOpacity>
            );
          })}
        </View>

        {/* ─── Professional Footer ─── */}
        <View style={styles.footer}>
          <Text style={styles.footerBrand}>CONCERTIX INDONESIA</Text>
          <Text style={styles.footerDesc}>
            Platform ticketing konser musik dan festival resmi #1 di Indonesia.
            Pengalaman pembelian tiket yang aman, terpercaya, dan bebas calo.
          </Text>
          <View style={styles.footerContactRow}>
            <Ionicons name="mail-outline" size={14} color={COLORS.yellow400} />
            <Text style={styles.footerContactText}>support@concertix.co.id</Text>
            <Text style={{ color: '#64748b' }}>•</Text>
            <Ionicons name="logo-whatsapp" size={14} color={COLORS.yellow400} />
            <Text style={styles.footerContactText}>+62 21 8062 9000</Text>
          </View>
          <View style={styles.footerLegalLinks}>
            <Text style={styles.legalLinkText}>Syarat & Ketentuan</Text>
            <Text style={{ color: '#475569' }}>•</Text>
            <Text style={styles.legalLinkText}>Kebijakan Privasi</Text>
          </View>
          <Text style={styles.copyrightText}>
            © {new Date().getFullYear()} CONCERTIX Indonesia. Seluruh Hak Cipta Dilindungi.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bgPage },

  // Top Presale Announcement Bar
  topAnnouncement: {
    backgroundColor: '#0a192f',
    paddingVertical: 7,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.08)',
  },
  announcementRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  presaleBadge: {
    backgroundColor: COLORS.yellow400,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.full,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  presaleBadgeText: { fontSize: 10, fontWeight: '900', color: '#0f172a', letterSpacing: 0.5 },
  announcementText: { fontSize: 12, color: '#cbd5e1' },
  boldText: { color: '#ffffff', fontWeight: '800' },
  voucherCode: { color: COLORS.yellow400, fontWeight: '800' },

  // Navbar
  navbar: {
    backgroundColor: '#ffffff',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    ...SHADOWS.sm,
  },
  navLeft: { flexDirection: 'row', alignItems: 'center', gap: 20 },
  brandContainer: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  brandIconSquare: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: COLORS.blue700,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandText: { fontSize: 20, fontWeight: '900', color: COLORS.blue700, letterSpacing: 1 },
  navLinksRow: { flexDirection: 'row', gap: 16 },
  navLink: { fontSize: 14, fontWeight: '600', color: COLORS.textBody },
  navLinkActive: { color: COLORS.blue700, fontWeight: '800' },
  navRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  btnOutlineSm: {
    minHeight: 38,
    paddingHorizontal: 14,
    borderRadius: RADIUS.md,
    borderWidth: 1.5,
    borderColor: COLORS.borderLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  btnOutlineSmText: { fontSize: 13, fontWeight: '700', color: COLORS.textMain },
  btnPrimarySm: {
    minHeight: 38,
    paddingHorizontal: 16,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.blue700,
    justifyContent: 'center',
    alignItems: 'center',
  },
  btnPrimarySmText: { fontSize: 13, fontWeight: '800', color: '#ffffff' },

  scrollContent: { paddingBottom: 24 },

  // Hero Section
  heroSection: {
    position: 'relative',
    minHeight: 520,
    backgroundColor: '#0a192f',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  heroBgImg: { width: '100%', height: '100%', position: 'absolute', inset: 0 },
  heroOverlayGradient: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(10, 25, 47, 0.82)',
  },
  heroContent: {
    paddingHorizontal: 20,
    paddingVertical: 32,
    justifyContent: 'center',
  },
  heroBadgeRow: { flexDirection: 'row', gap: 8, marginBottom: 12, flexWrap: 'wrap' },
  heroBadgeYellow: {
    backgroundColor: COLORS.yellow400,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  heroBadgeYellowText: { fontSize: 11, fontWeight: '900', color: '#0f172a' },
  heroBadgeBlue: {
    backgroundColor: 'rgba(37, 99, 235, 0.35)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: 'rgba(147, 197, 253, 0.4)',
  },
  heroBadgeBlueText: { fontSize: 11, fontWeight: '800', color: '#bfdbfe' },
  heroSlideTitle: {
    fontSize: 26,
    fontWeight: '900',
    color: '#ffffff',
    lineHeight: 34,
    marginBottom: 8,
    letterSpacing: -0.5,
  },
  heroSlideDesc: {
    fontSize: 13,
    color: '#cbd5e1',
    lineHeight: 20,
    marginBottom: 20,
    maxWidth: 680,
  },
  infoChipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 22,
  },
  infoChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
  },
  chipLabel: { fontSize: 9, fontWeight: '800', color: COLORS.yellow300, letterSpacing: 0.5 },
  chipValue: { fontSize: 12, fontWeight: '700', color: '#ffffff' },
  heroCtaGroup: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 22,
  },
  heroBuyBtn: {
    minHeight: 46,
    backgroundColor: COLORS.yellow400,
    borderRadius: RADIUS.lg,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  heroBuyBtnText: { fontSize: 14, fontWeight: '900', color: '#0f172a' },
  heroExploreBtn: {
    minHeight: 46,
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    borderRadius: RADIUS.lg,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  heroExploreBtnText: { fontSize: 13, fontWeight: '700', color: '#ffffff' },

  sliderControlRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  sliderDots: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: 'rgba(255, 255, 255, 0.35)' },
  dotActive: { width: 26, backgroundColor: COLORS.yellow400 },
  sliderArrows: { flexDirection: 'row', gap: 6 },
  arrowBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Floating Search Card
  floatingSearchContainer: {
    paddingHorizontal: 16,
    marginTop: -22,
    zIndex: 10,
  },
  floatingSearchCard: {
    backgroundColor: '#ffffff',
    borderRadius: RADIUS.xl,
    padding: 16,
    gap: 12,
    ...SHADOWS.card,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  searchFieldBox: { gap: 4 },
  fieldHeader: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  fieldLabel: { fontSize: 10, fontWeight: '800', color: COLORS.textMuted, letterSpacing: 0.5 },
  fieldInput: {
    minHeight: 40,
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textMain,
    paddingHorizontal: 8,
  },
  fieldDivider: { height: 1, backgroundColor: COLORS.borderSubtle },
  cityPillRow: { gap: 6, paddingTop: 4 },
  miniCityChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.bgCardMuted,
  },
  miniCityChipActive: { backgroundColor: COLORS.blue700 },
  miniCityText: { fontSize: 11, fontWeight: '700', color: COLORS.textBody },
  miniCityTextActive: { color: '#ffffff' },
  searchSubmitBtn: {
    minHeight: 44,
    backgroundColor: COLORS.blue700,
    borderRadius: RADIUS.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 4,
  },
  searchSubmitBtnText: { color: '#ffffff', fontWeight: '800', fontSize: 14 },

  // Sections
  section: { paddingHorizontal: 16, marginTop: 24 },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginBottom: 14,
  },
  sectionTitle: { fontSize: 19, fontWeight: '900', color: COLORS.textMain },
  sectionSubtitle: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
  viewAllText: { fontSize: 13, fontWeight: '700', color: COLORS.blue700 },

  // How Banner
  howBanner: {
    backgroundColor: '#0a192f',
    borderRadius: RADIUS.xxl,
    padding: 20,
    gap: 8,
  },
  howBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(250, 204, 21, 0.15)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.full,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  howBadgeText: { fontSize: 10, fontWeight: '900', color: COLORS.yellow400 },
  howHeading: { fontSize: 19, fontWeight: '900', color: '#ffffff' },
  howSubheading: { fontSize: 12, color: '#94a3b8', marginBottom: 10 },
  stepGrid: { gap: 10 },
  stepBox: {
    backgroundColor: 'rgba(255, 255, 255, 0.07)',
    borderRadius: RADIUS.lg,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  stepNumber: { fontSize: 16, fontWeight: '900', color: COLORS.yellow400, marginBottom: 2 },
  stepTitle: { fontSize: 13, fontWeight: '800', color: '#ffffff' },
  stepDesc: { fontSize: 11, color: '#cbd5e1', marginTop: 2 },

  // FAQ
  faqCard: {
    backgroundColor: '#ffffff',
    borderRadius: RADIUS.lg,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    marginBottom: 8,
  },
  faqHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 },
  faqQ: { flex: 1, fontSize: 13, fontWeight: '700', color: COLORS.textMain },
  faqA: { fontSize: 12, color: COLORS.textMuted, lineHeight: 18, marginTop: 6 },

  // Footer
  footer: {
    backgroundColor: '#0a192f',
    padding: 24,
    marginTop: 20,
    alignItems: 'center',
    gap: 8,
  },
  footerBrand: { fontSize: 16, fontWeight: '900', color: '#ffffff', letterSpacing: 1 },
  footerDesc: { fontSize: 11, color: '#cbd5e1', textAlign: 'center', lineHeight: 17, maxWidth: 500 },
  footerContactRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 },
  footerContactText: { fontSize: 11, color: COLORS.yellow400, fontWeight: '700' },
  footerLegalLinks: { flexDirection: 'row', gap: 10, marginTop: 6 },
  legalLinkText: { fontSize: 11, color: '#94a3b8' },
  copyrightText: { fontSize: 10, color: '#64748b', marginTop: 6 },
});
