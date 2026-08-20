import { MapPin, Search, X } from 'lucide-react';
import { useState } from 'react';
import './Regions.css';

const regions = [
  {
    name: 'Jabodetabekpunjur',
    areas: 'Jakarta, Bogor, Depok, Tangerang, Bekasi, Puncak, Cianjur',
  },
  {
    name: 'Gerbangkertosusila',
    areas: 'Gresik, Bangkalan, Mojokerto, Surabaya, Sidoarjo, Lamongan',
  },
  {
    name: 'Cekungan Bandung',
    areas: 'Bandung, Cimahi, Kab. Bandung, Kab. Bandung Barat, sebagian Sumedang',
  },
  {
    name: 'Mebidangro',
    areas: 'Medan, Binjai, Deli Serdang, Karo',
  },
  {
    name: 'Kedungsepur',
    areas: 'Kendal, Demak, Semarang, Salatiga, Kab. Semarang, Purwodadi',
  },
  {
    name: 'Patungraya Agung',
    areas: 'Palembang, Banyuasin, Ogan Ilir, OKI',
  },
  {
    name: 'Sarbagita',
    areas: 'Denpasar, Badung, Gianyar, Tabanan',
  },
  {
    name: 'Mamminasata',
    areas: 'Makassar, Maros, Sungguminasa/Gowa, Takalar',
  },
  {
    name: 'Banjarbakula',
    areas: 'Banjarmasin, Banjarbaru, Kab. Banjar, Barito Kuala, Tanah Laut',
  },
  {
    name: 'Batam',
    areas: 'Wilayah Pulau Batam dan sekitarnya',
  },
];

const provinces = [
  'DI Yogyakarta', 'DKI Jakarta', 'Jawa Tengah', 'Jawa Barat', 'Kalimantan Barat',
  'Nusa Tenggara Barat (NTB)', 'Kalimantan Selatan', 'Kepulauan Riau', 'Papua Barat',
  'Sumatera Barat', 'Aceh (NAD)', 'Bengkulu', 'Gorontalo', 'Lampung', 'Papua Pegunungan',
  'Papua Selatan', 'Sulawesi Selatan', 'Banten', 'Kalimantan Utara', 'Maluku Utara',
  'Nusa Tenggara Timur (NTT)', 'Papua', 'Sumatera Selatan', 'Papua Tengah', 'Sumatera Utara',
  'Bali', 'Jawa Timur', 'Kalimantan Timur', 'Maluku', 'Sulawesi Utara', 'Sulawesi Tengah',
  'Sulawesi Tenggara', 'Riau', 'Jambi', 'Kepulauan Bangka Belitung', 'Sulawesi Barat',
  'Kalimantan Tengah',
];

function RegionList() {
  return (
    <>
      <div className="regions-heading">
        <span className="regions-eyebrow"><MapPin size={16} /> Area layanan</span>
        <h1>Daerah</h1>
        <p>Temukan event dan pengalaman terbaik di kawasan pilihanmu.</p>
      </div>

      <div className="regions-grid">
        {regions.map((region) => (
          <article className="region-card" key={region.name}>
            <div className="region-icon"><MapPin size={20} /></div>
            <div>
              <h2>{region.name}</h2>
              <p>{region.areas}</p>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}

export function Regions() {
  return (
    <section className="regions-page">
      <RegionList />
    </section>
  );
}

export function RegionsModal({ onClose }: { onClose: () => void }) {
  const [searchTerm, setSearchTerm] = useState('');
  const filteredProvinces = provinces.filter((province) =>
    province.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  return (
    <div className="regions-modal-backdrop" onClick={onClose}>
      <section className="regions-modal" role="dialog" aria-modal="true" aria-labelledby="regions-title" onClick={(event) => event.stopPropagation()}>
        <button className="regions-modal-close" onClick={onClose} aria-label="Tutup daftar daerah">
          <X size={20} />
        </button>
        <div className="province-picker">
          <h1 id="regions-title">Cari Nama Provinsi</h1>
          <label className="province-search">
            <Search size={20} />
            <input
              type="search"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Cari Nama Provinsi"
              aria-label="Cari nama provinsi"
            />
          </label>
          <h2>Semua Lokasi di Indonesia</h2>
          <div className="province-list">
            <button className="province-chip selected" type="button">
              <MapPin size={20} /> Semua Lokasi
            </button>
            {filteredProvinces.map((province) => (
              <button className="province-chip" type="button" key={province}>
                {province}
              </button>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}