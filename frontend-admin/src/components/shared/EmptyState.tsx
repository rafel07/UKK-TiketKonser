import React from 'react';
import { Link } from 'react-router-dom';
import { Ticket } from 'lucide-react';
import { COLORS, RADIUS } from '../../theme/tokens';

interface EmptyStateProps {
  title?: string;
  description?: string;
  ctaLabel?: string;
  ctaTo?: string;
  onCtaClick?: () => void;
  icon?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title = 'Belum ada tiket, yuk cari konser',
  description = 'Tiket konser yang kamu beli akan muncul di sini lengkap dengan QR Code resmi.',
  ctaLabel = 'Cari Konser',
  ctaTo = '/events',
  onCtaClick,
  icon,
}) => {
  return (
    <div
      style={{
        background: COLORS.bgCard,
        border: `1px dashed ${COLORS.borderLight}`,
        borderRadius: RADIUS.xl,
        padding: '3rem 1.5rem',
        textAlign: 'center',
        maxWidth: 520,
        margin: '1.5rem auto',
      }}
    >
      <div
        style={{
          width: 64,
          height: 64,
          borderRadius: '50%',
          background: COLORS.blue50,
          color: COLORS.blue700,
          display: 'grid',
          placeItems: 'center',
          margin: '0 auto 1rem',
        }}
      >
        {icon || <Ticket size={28} />}
      </div>
      <h3 style={{ fontSize: 18, fontWeight: 800, color: COLORS.textMain, marginBottom: 8 }}>{title}</h3>
      <p style={{ fontSize: 14, color: COLORS.textMuted, lineHeight: 1.6, marginBottom: 20 }}>{description}</p>
      {onCtaClick ? (
        <button type="button" onClick={onCtaClick} className="btn btn-primary" style={{ minHeight: 44 }}>
          {ctaLabel}
        </button>
      ) : (
        <Link to={ctaTo} className="btn btn-primary" style={{ minHeight: 44, display: 'inline-flex', alignItems: 'center' }}>
          {ctaLabel}
        </Link>
      )}
    </div>
  );
};
