// Concertix Event Data & State Management Service
// Provides high-fidelity event catalog, ticket categories, and storage sync

export interface TicketCategory {
  id: number;
  name: string;
  price: number;
  quota: number;
  sold: number;
  benefits: string[];
  color?: string;
  isPopular?: boolean;
}

export interface Artist {
  name: string;
  role: string;
  image: string;
}

export interface EventItem {
  id: string;
  title: string;
  slug: string;
  category: string;
  genre: string;
  organizer: string;
  isVerifiedOrganizer: boolean;
  date: string;
  dateFormatted: string;
  dayMonth: { day: string; month: string; year: string };
  time: string;
  gateOpen: string;
  location: string;
  venueName: string;
  city: string;
  priceStart: number;
  posterImage: string;
  bannerImage: string;
  description: string;
  importantInfo: string[];
  terms: string[];
  isFeatured?: boolean;
  isPopular?: boolean;
  isSellingFast?: boolean;
  artists: Artist[];
  ticketCategories: TicketCategory[];
}

export const INITIAL_EVENTS: EventItem[] = [
  {
    id: '1',
    title: 'Coldplay: Music of the Spheres World Tour Jakarta',
    slug: 'coldplay-music-of-the-spheres-jakarta',
    category: 'Concert',
    genre: 'Pop / Rock',
    organizer: 'PK Entertainment & TEM Presents',
    isVerifiedOrganizer: true,
    date: '2026-11-15',
    dateFormatted: '15 November 2026',
    dayMonth: { day: '15', month: 'NOV', year: '2026' },
    time: '20:00 WIB',
    gateOpen: '17:00 WIB',
    location: 'Gelora Bung Karno Stadium, Jakarta',
    venueName: 'Stadion Utama GBK',
    city: 'Jakarta',
    priceStart: 800000,
    posterImage: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?q=80&w=1000&auto=format&fit=crop',
    bannerImage: 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?q=80&w=1600&auto=format&fit=crop',
    description: 'Konser musik paling spektakuler abad ini! Coldplay kembali menyapa penggemar di Indonesia dengan tata panggung futuristik ramah lingkungan, pertunjukan visual kinetik, dan gelang LED Xyloband yang memukau jutaan penonton.',
    importantInfo: [
      'Wajib membawa identitas asli (KTP/Paspor/SIM) saat penukaran gelang & masuk gate.',
      'Anak di bawah usia 14 tahun wajib didampingi orang tua atau wali dewasa.',
      'Dilarang membawa kamera profesional, laser pointer, tongsis, dan senjata tajam.',
      'Pintu gerbang venue dibuka pukul 17.00 WIB, konser dimulai pukul 20.00 WIB.'
    ],
    terms: [
      'Tiket yang sudah dibeli tidak dapat ditukar atau dikembalikan (non-refundable).',
      'E-Ticket resmi dilengkapi QR Code unik dan hanya dapat di-scan 1 kali di pintu masuk.',
      'Promotor berhak menolak pengunjung yang tidak mematuhi protokol keamanan.'
    ],
    isFeatured: true,
    isPopular: true,
    isSellingFast: true,
    artists: [
      { name: 'Coldplay', role: 'Main Headliner', image: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?q=80&w=400&auto=format&fit=crop' },
      { name: 'Rahmania Astrini', role: 'Special Guest', image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=400&auto=format&fit=crop' }
    ],
    ticketCategories: [
      { id: 101, name: 'Ultimate Experience (VIP)', price: 11000000, quota: 40, sold: 38, benefits: ['Akses Tur Panggung Eksklusif', 'Meet & Greet Photo Opp', 'Akses VVIP Lounge & Minuman', 'Exclusive Sustainable Merch', 'Pintu Masuk Khusus VIP'] },
      { id: 102, name: 'Festival (Free Standing)', price: 3500000, quota: 500, sold: 420, benefits: ['Akses Area Lapangan Terdekat', 'Gelang LED Xyloband', 'Akses Food & Beverage Booth'] },
      { id: 103, name: 'CAT 1 (Numbered Seating)', price: 5000000, quota: 250, sold: 210, benefits: ['Kursi Bernomor Tribun Bawah', 'Pemandangan Langsung Panggung', 'Gelang LED Xyloband'] },
      { id: 104, name: 'CAT 2 (Numbered Seating)', price: 4000000, quota: 300, sold: 280, benefits: ['Kursi Bernomor Tribun Tengah', 'Audio Clear Sound Experience'] },
      { id: 105, name: 'CAT 3 (Numbered Seating)', price: 2500000, quota: 400, sold: 360, benefits: ['Kursi Bernomor Tribun Atas', 'Gelang LED Xyloband'] },
      { id: 106, name: 'CAT 4 (Restricted View)', price: 800000, quota: 150, sold: 150, benefits: ['Kursi Bernomor Sisi Samping', 'Harga Paling Terjangkau'] },
    ]
  },
  {
    id: '2',
    title: 'Djakarta Warehouse Project 2026 (DWP Fest)',
    slug: 'djakarta-warehouse-project-2026',
    category: 'EDM',
    genre: 'Electronic / Dance / House',
    organizer: 'Ismaya Live',
    isVerifiedOrganizer: true,
    date: '2026-12-11',
    dateFormatted: '11 - 13 Desember 2026',
    dayMonth: { day: '11', month: 'DES', year: '2026' },
    time: '16:00 WIB - Late',
    gateOpen: '15:30 WIB',
    location: 'JIExpo Kemayoran, Jakarta',
    venueName: 'JIExpo Arena & Outdoor Grounds',
    city: 'Jakarta',
    priceStart: 950000,
    posterImage: 'https://images.unsplash.com/photo-1470229722913-7c092db62220?q=80&w=1000&auto=format&fit=crop',
    bannerImage: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?q=80&w=1600&auto=format&fit=crop',
    description: 'Festival musik elektronik terbesar di Asia Tenggara kembali hadir selama 3 hari berturut-turut! Menampilkan jajaran DJ peringkat top dunia, panggung spektakuler Garuda Land, dan efek laser termutakhir.',
    importantInfo: [
      'Event ini diperuntukkan untuk usia 18 tahun ke atas (18+ only). Wajib verifikasi KTP/ID.',
      'Tiket 3-Day Pass berlaku untuk satu orang yang sama selama 3 hari festival.',
      'Dilarang membawa rokok elektrik atau tembakau tanpa segel resmi.'
    ],
    terms: [
      'Wristband harus dipakai selama berada di area festival.',
      'Kehilangan wristband di luar tanggung jawab penyelenggara.'
    ],
    isFeatured: true,
    isPopular: true,
    isSellingFast: true,
    artists: [
      { name: 'Martin Garrix', role: 'Headliner DJ', image: 'https://images.unsplash.com/photo-1506157786151-b8491531f063?q=80&w=400&auto=format&fit=crop' },
      { name: 'Alesso', role: 'Mainstage Act', image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=400&auto=format&fit=crop' },
      { name: 'Zedd', role: 'Headliner DJ', image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=400&auto=format&fit=crop' }
    ],
    ticketCategories: [
      { id: 201, name: 'VIP Gold 3-Day Pass', price: 3800000, quota: 150, sold: 130, benefits: ['Akses Panggung Garuda VIP Deck', 'Antrean Khusus VIP', 'Exclusive VIP Toilet & Bar', 'Free 3 Welcome Drinks'] },
      { id: 202, name: 'General Admission (GA) 3-Day Pass', price: 2100000, quota: 600, sold: 510, benefits: ['Akses Semua Panggung Utama', 'Akses 3 Hari Penuh', 'Official DWP Wristband'] },
      { id: 203, name: 'GA Early Entry 3-Day Pass', price: 1650000, quota: 300, sold: 290, benefits: ['Wajib Masuk Sebelum Pukul 18.00 WIB', 'Akses Semua Panggung'] },
      { id: 204, name: 'Daily Pass - Day 1 (Friday)', price: 950000, quota: 200, sold: 140, benefits: ['Akses 1 Hari (11 Des 2026)'] },
      { id: 205, name: 'Daily Pass - Day 2 (Saturday)', price: 1050000, quota: 250, sold: 210, benefits: ['Akses 1 Hari (12 Des 2026)'] },
    ]
  },
  {
    id: '3',
    title: 'Ammarul vs Jeka - Combat Showbiz 2026 & Live Showcase',
    slug: 'ammarul-vs-jeka-combat-showbiz',
    category: 'Concert',
    genre: 'Showbiz / Pop Rock',
    organizer: 'Byon Combat & Concertix Entertainment',
    isVerifiedOrganizer: true,
    date: '2026-08-29',
    dateFormatted: '29 Agustus 2026',
    dayMonth: { day: '29', month: 'AGU', year: '2026' },
    time: '19:00 WIB',
    gateOpen: '16:30 WIB',
    location: 'Tennis Indoor Senayan, Jakarta',
    venueName: 'Tennis Indoor Senayan',
    city: 'Jakarta',
    priceStart: 350000,
    posterImage: 'https://images.unsplash.com/photo-1540039155732-68473688fb00?q=80&w=1000&auto=format&fit=crop',
    bannerImage: 'https://images.unsplash.com/photo-1559815039-44d32a9e530f?q=80&w=1600&auto=format&fit=crop',
    description: 'Pertarungan abad ini yang paling ditunggu-tunggu! Ammarul dan Jeka akan bertanding dalam ring Combat Showbiz 2026. Selain pertandingan utama, akan ada pertunjukan musik spektakuler dari musisi papan atas Indonesia!',
    importantInfo: [
      'Pemeriksaan tas ketat di pintu masuk.',
      'Dilarang membawa botol kaca, flare, kembang api, dan benda berbahaya.'
    ],
    terms: [
      'Tiket berlaku untuk 1 orang 1 kali masuk.',
      'Duduk sesuai nomor kursi pada kategori tribun berbayar.'
    ],
    isFeatured: true,
    isPopular: true,
    isSellingFast: false,
    artists: [
      { name: 'Ammarul', role: 'Main Fighter', image: 'https://images.unsplash.com/photo-1549719386-74dfcbf7dbed?q=80&w=400&auto=format&fit=crop' },
      { name: 'Jeka Saragih', role: 'Main Fighter', image: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?q=80&w=400&auto=format&fit=crop' },
      { name: 'Special Rock Guest', role: 'Live Halftime Show', image: 'https://images.unsplash.com/photo-1516280440502-85f580210777?q=80&w=400&auto=format&fit=crop' }
    ],
    ticketCategories: [
      { id: 301, name: 'VIP Ring Side', price: 2500000, quota: 50, sold: 42, benefits: ['Akses Paling Depan Sisi Ring', 'Snack & Free Softdrink', 'Meet & Greet Eksklusif', 'Lanyard & ID Card Official'] },
      { id: 302, name: 'Tribune A (Front View)', price: 750000, quota: 150, sold: 95, benefits: ['Kursi Bernomor Tengah', 'Sudut Pandang Lurus Ring'] },
      { id: 303, name: 'Tribune B (Side View)', price: 500000, quota: 200, sold: 130, benefits: ['Kursi Bernomor Sisi Kanan/Kiri'] },
      { id: 304, name: 'Festival (Standing)', price: 350000, quota: 300, sold: 260, benefits: ['Area Berdiri Dekat Ring', 'Suasana Paling Gemuruh'] },
    ]
  },
  {
    id: '4',
    title: 'BLACKPINK: BORN PINK World Tour Finale',
    slug: 'blackpink-born-pink-finale-jakarta',
    category: 'K-Pop',
    genre: 'K-Pop / Dance Pop',
    organizer: 'YG Entertainment & iME Indonesia',
    isVerifiedOrganizer: true,
    date: '2026-10-24',
    dateFormatted: '24 Oktober 2026',
    dayMonth: { day: '24', month: 'OKT', year: '2026' },
    time: '19:30 WIB',
    gateOpen: '15:00 WIB',
    location: 'Stadion Utama Gelora Bung Karno, Jakarta',
    venueName: 'Gelora Bung Karno Main Stadium',
    city: 'Jakarta',
    priceStart: 1250000,
    posterImage: 'https://images.unsplash.com/photo-1526478806334-5fd488fcaabc?q=80&w=1000&auto=format&fit=crop',
    bannerImage: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?q=80&w=1600&auto=format&fit=crop',
    description: 'Sensasi K-Pop global kembali mengguncang Jakarta! Rasakan penampilan bertenaga dari Jisoo, Jennie, Rosé, dan Lisa dengan panggung megah, kembang api, live band, dan lagu-lagu hits pemecah rekor.',
    importantInfo: [
      'Bawa official lightstick BI-ping-bong untuk sinkronisasi cahaya panggung.',
      'Soundcheck pass hanya tersedia untuk pembeli tiket VIP.'
    ],
    terms: [
      'Identitas pada akun pembelian harus sesuai dengan KTP pembeli tiket.'
    ],
    isFeatured: true,
    isPopular: true,
    isSellingFast: true,
    artists: [
      { name: 'BLACKPINK', role: 'Main Headliner', image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=400&auto=format&fit=crop' }
    ],
    ticketCategories: [
      { id: 401, name: 'VIP Soundcheck Package', price: 4200000, quota: 100, sold: 98, benefits: ['Akses Soundcheck Party', 'Seating Terdepan Sisi Panggung', 'VIP Commemorative Laminate', 'Early Entrance ke Venue'] },
      { id: 402, name: 'Platinum Seating', price: 3400000, quota: 200, sold: 175, benefits: ['Kursi Bernomor Tengah Bawah', 'Pemandangan Panggung Optimal'] },
      { id: 403, name: 'CAT 1 Seating', price: 2900000, quota: 300, sold: 260, benefits: ['Kursi Bernomor Tribun Bawah'] },
      { id: 404, name: 'CAT 2 Seating', price: 2300000, quota: 350, sold: 310, benefits: ['Kursi Bernomor Sayap'] },
      { id: 405, name: 'CAT 4 Seating', price: 1250000, quota: 250, sold: 240, benefits: ['Kursi Bernomor Tribun Atas'] },
    ]
  },
  {
    id: '5',
    title: 'Synchronize Fest 2026: Bhinneka Tunggal Irama',
    slug: 'synchronize-fest-2026',
    category: 'Music Festival',
    genre: 'Indie / Pop / Dangdut / Rock',
    organizer: 'Demajors & Dyandra Promosindo',
    isVerifiedOrganizer: true,
    date: '2026-10-02',
    dateFormatted: '02 - 04 Oktober 2026',
    dayMonth: { day: '02', month: 'OKT', year: '2026' },
    time: '14:00 WIB - 24:00 WIB',
    gateOpen: '13:00 WIB',
    location: 'Gambir Expo Kemayoran, Jakarta',
    venueName: 'Gambir Expo Kemayoran',
    city: 'Jakarta',
    priceStart: 450000,
    posterImage: 'https://images.unsplash.com/photo-1465847899084-d164df4dedc6?q=80&w=1000&auto=format&fit=crop',
    bannerImage: 'https://images.unsplash.com/photo-1429962714451-bb934ecdc4ec?q=80&w=1600&auto=format&fit=crop',
    description: 'Festival musik multi-genre tahunan terbesar karya anak bangsa. Lebih dari 100 musisi lintas dekade tampil di 6 panggung spektakuler, merayakan kekayaan musik tanah air dari pop, indie, folk, dangdut hingga rock legendaris.',
    importantInfo: [
      'Tersedia area ramah anak dan fasilitas disabilitas.',
      'Bawa tumbler pribadi untuk fasilitas air minum gratis di venue.'
    ],
    terms: [
      'Tiket 3-Day Pass berlaku untuk hari Jumat, Sabtu, dan Minggu.'
    ],
    isFeatured: false,
    isPopular: true,
    isSellingFast: false,
    artists: [
      { name: 'Iwan Fals & Band', role: 'Special Showcase', image: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?q=80&w=400&auto=format&fit=crop' },
      { name: 'Sheila On 7', role: 'Headliner', image: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?q=80&w=400&auto=format&fit=crop' },
      { name: 'Tulus', role: 'Headliner', image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=400&auto=format&fit=crop' }
    ],
    ticketCategories: [
      { id: 501, name: 'Presale 3-Day Pass', price: 650000, quota: 400, sold: 380, benefits: ['Akses Penuh 3 Hari', 'Akses Semua 6 Panggung', 'Merchandise Tote Bag'] },
      { id: 502, name: 'Regular 3-Day Pass', price: 850000, quota: 500, sold: 310, benefits: ['Akses Penuh 3 Hari', 'Akses Semua 6 Panggung'] },
      { id: 503, name: 'Daily Pass (Jumat)', price: 450000, quota: 300, sold: 180, benefits: ['Akses Hari Jumat'] },
      { id: 504, name: 'Daily Pass (Sabtu)', price: 500000, quota: 350, sold: 290, benefits: ['Akses Hari Sabtu'] },
      { id: 505, name: 'Daily Pass (Minggu)', price: 500000, quota: 350, sold: 260, benefits: ['Akses Hari Minggu'] },
    ]
  },
  {
    id: '6',
    title: 'LANY Live in Jakarta: A Beautiful Blur World Tour',
    slug: 'lany-a-beautiful-blur-jakarta',
    category: 'Pop Music',
    genre: 'Indie Pop / Synth Pop',
    organizer: 'Live Nation & PK Entertainment',
    isVerifiedOrganizer: true,
    date: '2026-10-09',
    dateFormatted: '09 Oktober 2026',
    dayMonth: { day: '09', month: 'OKT', year: '2026' },
    time: '20:00 WIB',
    gateOpen: '17:30 WIB',
    location: 'Beach City International Stadium, Ancol, Jakarta',
    venueName: 'BCIS Ancol',
    city: 'Jakarta',
    priceStart: 750000,
    posterImage: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?q=80&w=1000&auto=format&fit=crop',
    bannerImage: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?q=80&w=1600&auto=format&fit=crop',
    description: 'Duo pop indie ternama asal Los Angeles, Paul Klein dan Jake Goss kembali menghanyutkan Jakarta dalam lirik romantis dan melodi synth-pop khas mereka. Nikmati lagu-lagu hits seperti "ILYSB", "Malibu Nights", dan album terbaru mereka.',
    importantInfo: [
      'Gunakan shuttle bus Ancol dari pintu gerbang utama.',
      'Tiket festival berdiri dilengkapi nomor antrean (queue number) masuk.'
    ],
    terms: ['Tiket resmi hanya diterbitkan oleh Concertix.'],
    isFeatured: false,
    isPopular: true,
    isSellingFast: true,
    artists: [
      { name: 'LANY', role: 'Main Artist', image: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?q=80&w=400&auto=format&fit=crop' }
    ],
    ticketCategories: [
      { id: 601, name: 'The Star Club VIP Package', price: 3200000, quota: 80, sold: 76, benefits: ['Akses Panggung Festival Depan', 'Group Photo Opp', 'LANY Exclusive Merch Gift', 'VIP Laminate'] },
      { id: 602, name: 'Festival (Standing)', price: 1650000, quota: 400, sold: 340, benefits: ['Area Berdiri Dekat Panggung', 'Queue Number Masuk'] },
      { id: 603, name: 'CAT 1 (Numbered Seating)', price: 1950000, quota: 200, sold: 170, benefits: ['Kursi Bernomor Tribun Bawah'] },
      { id: 604, name: 'CAT 2 (Numbered Seating)', price: 1250000, quota: 250, sold: 200, benefits: ['Kursi Bernomor Tribun Atas'] },
      { id: 605, name: 'CAT 3 (Restricted View)', price: 750000, quota: 100, sold: 92, benefits: ['Kursi Bernomor Samping'] },
    ]
  },
  {
    id: '7',
    title: 'Jakarta International Java Jazz Festival 2026',
    slug: 'java-jazz-festival-2026',
    category: 'Jazz',
    genre: 'Jazz / Neo-Soul / Fusion',
    organizer: 'Java Festival Production',
    isVerifiedOrganizer: true,
    date: '2026-05-29',
    dateFormatted: '29 - 31 Mei 2026',
    dayMonth: { day: '29', month: 'MEI', year: '2026' },
    time: '16:00 WIB - 23:30 WIB',
    gateOpen: '15:00 WIB',
    location: 'JIExpo Kemayoran, Jakarta',
    venueName: 'JIExpo Convention Center',
    city: 'Jakarta',
    priceStart: 650000,
    posterImage: 'https://images.unsplash.com/photo-1511192336575-5a79af67a629?q=80&w=1000&auto=format&fit=crop',
    bannerImage: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?q=80&w=1600&auto=format&fit=crop',
    description: 'Edisi ke-21 dari festival jazz terakbar di dunia. Menyatukan legenda jazz internasional, musisi muda berbakat tanah air, dan pertunjukan kolaboratif eksklusif di belasan ruang hall ber-AC yang nyaman.',
    importantInfo: [
      'Special Show membutuhkan tiket tambahan khusus selain tiket harian.',
      'Berlaku protokol kenyamanan penonton di area hall teater jazz.'
    ],
    terms: ['Dilarang merekam video menggunakan peralatan profesional.'],
    isFeatured: false,
    isPopular: false,
    isSellingFast: false,
    artists: [
      { name: 'Snarky Puppy', role: 'Headliner Jazz', image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=400&auto=format&fit=crop' },
      { name: 'Incognito', role: 'Soul Jazz Legend', image: 'https://images.unsplash.com/photo-1506157786151-b8491531f063?q=80&w=400&auto=format&fit=crop' },
      { name: 'Maliq & D\'Essentials', role: 'Special Showcase', image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=400&auto=format&fit=crop' }
    ],
    ticketCategories: [
      { id: 701, name: '3-Day Pass Daily Admission', price: 1650000, quota: 300, sold: 210, benefits: ['Akses Semua Non-Special Show 3 Hari', 'Official Java Jazz Pin'] },
      { id: 702, name: 'Daily Pass (Jumat)', price: 650000, quota: 250, sold: 160, benefits: ['Akses Hari Jumat'] },
      { id: 703, name: 'Daily Pass (Sabtu)', price: 750000, quota: 300, sold: 230, benefits: ['Akses Hari Sabtu'] },
      { id: 704, name: 'Daily Pass (Minggu)', price: 750000, quota: 300, sold: 190, benefits: ['Akses Hari Minggu'] },
    ]
  },
  {
    id: '8',
    title: 'Rock In Solo: Open Air Heavy Metal Gathering 2026',
    slug: 'rock-in-solo-metal-2026',
    category: 'Rock',
    genre: 'Heavy Metal / Hardcore / Rock',
    organizer: 'Rock In Solo Collective',
    isVerifiedOrganizer: true,
    date: '2026-10-17',
    dateFormatted: '17 Oktober 2026',
    dayMonth: { day: '17', month: 'OKT', year: '2026' },
    time: '13:00 WIB - 23:00 WIB',
    gateOpen: '12:00 WIB',
    location: 'Benteng Vastenburg, Solo',
    venueName: 'Benteng Vastenburg Outdoor Area',
    city: 'Solo',
    priceStart: 300000,
    posterImage: 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?q=80&w=1000&auto=format&fit=crop',
    bannerImage: 'https://images.unsplash.com/photo-1465847899084-d164df4dedc6?q=80&w=1600&auto=format&fit=crop',
    description: 'Pesta akbar musik cadas di kota bersejarah Solo. Puluhan band metal lokal dan internasional akan mengguncang benteng kolonial Vastenburg dengan tata suara monster audio 100.000 watt.',
    importantInfo: [
      'Area moshpit keras - penonton disarankan berhati-hati.',
      'Dilarang membawa rantai dompet tajam atau spike besi runcing.'
    ],
    terms: ['Wajib menaati aturan keselamatan area festival terbuka.'],
    isFeatured: false,
    isPopular: false,
    isSellingFast: false,
    artists: [
      { name: 'Burgerkill', role: 'Headliner Rock', image: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?q=80&w=400&auto=format&fit=crop' },
      { name: 'Deadsquad', role: 'Death Metal Act', image: 'https://images.unsplash.com/photo-1549719386-74dfcbf7dbed?q=80&w=400&auto=format&fit=crop' }
    ],
    ticketCategories: [
      { id: 801, name: 'Early Bird Pass', price: 300000, quota: 200, sold: 200, benefits: ['Akses Penuh Seharian', 'Official Rock In Solo Sticker Pack'] },
      { id: 802, name: 'Presale 1 Ticket', price: 400000, quota: 350, sold: 290, benefits: ['Akses Penuh Seharian'] },
      { id: 803, name: 'Regular On The Spot', price: 550000, quota: 250, sold: 70, benefits: ['Akses Penuh Seharian'] },
    ]
  }
];

export const EVENT_CATEGORIES = [
  { id: 'all', name: 'Semua Kategori', icon: 'Sparkles', count: 8 },
  { id: 'Music Festival', name: 'Music Festival', icon: 'Tent', count: 2, image: 'https://images.unsplash.com/photo-1465847899084-d164df4dedc6?q=80&w=600&auto=format&fit=crop' },
  { id: 'Concert', name: 'Concert', icon: 'Music', count: 2, image: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?q=80&w=600&auto=format&fit=crop' },
  { id: 'K-Pop', name: 'K-Pop', icon: 'Star', count: 1, image: 'https://images.unsplash.com/photo-1526478806334-5fd488fcaabc?q=80&w=600&auto=format&fit=crop' },
  { id: 'Pop Music', name: 'Pop Music', icon: 'Radio', count: 1, image: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?q=80&w=600&auto=format&fit=crop' },
  { id: 'Rock', name: 'Rock', icon: 'Flame', count: 1, image: 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?q=80&w=600&auto=format&fit=crop' },
  { id: 'Jazz', name: 'Jazz', icon: 'Disc', count: 1, image: 'https://images.unsplash.com/photo-1511192336575-5a79af67a629?q=80&w=600&auto=format&fit=crop' },
  { id: 'EDM', name: 'EDM', icon: 'Zap', count: 1, image: 'https://images.unsplash.com/photo-1470229722913-7c092db62220?q=80&w=600&auto=format&fit=crop' },
  { id: 'Other Events', name: 'Other Events', icon: 'Layers', count: 1, image: 'https://images.unsplash.com/photo-1507676184212-d0330a15233c?q=80&w=600&auto=format&fit=crop' },
];

export const CITIES = [
  'Semua Kota',
  'Jakarta',
  'Bandung',
  'Surabaya',
  'Bali',
  'Solo',
  'Yogyakarta',
  'Medan',
];

// Helper formatting function
export const formatIDR = (value: number | string | undefined): string => {
  const numeric = typeof value === 'number' ? value : Number(value ?? 0);
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(numeric);
};

