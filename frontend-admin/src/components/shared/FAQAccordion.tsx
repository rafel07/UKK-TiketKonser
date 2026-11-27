import React, { useState } from 'react';
import { ChevronDown, HelpCircle } from 'lucide-react';
import { COLORS, RADIUS } from '../../theme/tokens';

export interface FAQItem {
  id: string;
  question: string;
  answer: string;
}

export const CONCERTIX_FAQS: FAQItem[] = [
  {
    id: 'refund',
    question: 'Bagaimana kebijakan refund atau pembatalan tiket?',
    answer:
      'Tiket yang sudah dibeli tidak dapat dibatalkan secara sepihak oleh pembeli. Namun, apabila konser dibatalkan atau dijadwal ulang oleh promotor resmi, dana akan dikembalikan 100% melalui metode pembayaran awal atau sesuai kebijakan promotor.',
  },
  {
    id: 'lost-ticket',
    question: 'Bagaimana jika e-ticket atau QR saya hilang?',
    answer:
      'E-ticket kamu tersimpan aman di akun CONCERTIX pada menu "Tiket Saya" dan juga dikirim ke email terdaftar. Kamu cukup login kembali untuk menampilkan atau menyimpan ulang QR Code tanpa biaya tambahan.',
  },
  {
    id: 'payment-deadline',
    question: 'Berapa lama batas waktu pembayaran setelah checkout?',
    answer:
      'Saat checkout, stok tiket kamu akan ditahan selama 15 menit. Selesaikan pembayaran sebelum timer habis agar pesanan tidak otomatis berstatus Expired dan kuota tiket dilepas kembali.',
  },
  {
    id: 'venue-entry',
    question: 'Bagaimana cara masuk ke venue menggunakan E-Ticket QR?',
    answer:
      'Tunjukkan QR Code resmi dari halaman "Tiket Saya" (1 tiket = 1 QR unik) kepada petugas di gate venue untuk di-scan dan ditukar dengan gelang masuk (wristband). Pastikan kecerahan layar cukup saat scan.',
  },
];

export const FAQAccordion: React.FC<{ items?: FAQItem[] }> = ({ items = CONCERTIX_FAQS }) => {
  const [openId, setOpenId] = useState<string | null>(items[0]?.id ?? null);

  return (
    <section className="section-container" id="faq">
      <div className="section-header" style={{ justifyContent: 'center', textAlign: 'center' }}>
        <div>
          <div className="section-pill-tag blue center">
            <HelpCircle size={14} /> PUSAT BANTUAN
          </div>
          <h2 className="section-title">Pertanyaan yang Sering Diajukan (FAQ)</h2>
          <p className="section-subtitle">
            Informasi seputar pembelian tiket, pembayaran, refund, hingga penukaran gelang di venue.
          </p>
        </div>
      </div>

      <div style={{ maxWidth: 840, margin: '0 auto', display: 'grid', gap: 12 }}>
        {items.map((item) => {
          const isOpen = openId === item.id;
          return (
            <div
              key={item.id}
              className="faq-reveal-item"
              style={{
                backgroundColor: COLORS.bgCard,
                border: `1px solid ${isOpen ? COLORS.blue300 : COLORS.borderLight}`,
                borderRadius: RADIUS.xl,
                overflow: 'hidden',
                transition: 'border-color 0.2s ease',
              }}
            >
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenId(isOpen ? null : item.id)}
                style={{
                  width: '100%',
                  minHeight: 56,
                  padding: '16px 20px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                  textAlign: 'left',
                  background: 'transparent',
                  cursor: 'pointer',
                  fontWeight: 700,
                  fontSize: 15,
                  color: COLORS.textMain,
                }}
              >
                <span>{item.question}</span>
                <ChevronDown
                  size={18}
                  color={COLORS.blue700}
                  style={{
                    flexShrink: 0,
                    transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                    transition: 'transform 0.25s cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                />
              </button>
              <div
                style={{
                  display: 'grid',
                  gridTemplateRows: isOpen ? '1fr' : '0fr',
                  transition: 'grid-template-rows 0.3s cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              >
                <div style={{ overflow: 'hidden' }}>
                  <p
                    style={{
                      padding: '0 20px 18px',
                      fontSize: 14,
                      lineHeight: 1.65,
                      color: COLORS.textBody,
                    }}
                  >
                    {item.answer}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
