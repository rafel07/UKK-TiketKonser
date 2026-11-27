import React, { useEffect, useMemo, useRef } from 'react';
import { X, Download, ShieldCheck, Calendar, MapPin, Ticket } from 'lucide-react';
import gsap from 'gsap';
import { COLORS, RADIUS, UI_LABELS } from '../../theme/tokens';
import { MOTION_DURATION, MOTION_EASING, prefersReducedMotion } from '../../theme/motion';
import { generateQRMatrix } from '../../utils/qrMatrix';
import { StatusBadge } from './StatusBadge';
import type { StatusBadgeVariant } from './StatusBadge';

export interface QRTicketData {
  id: string;
  ticketCode: string;
  qrToken: string;
  eventTitle: string;
  eventDate: string;
  venueName: string;
  categoryName: string;
  holderName: string;
  status: 'active' | 'used' | 'cancelled';
}

interface QRModalProps {
  ticket: QRTicketData | null;
  onClose: () => void;
}

export const QRModal: React.FC<QRModalProps> = ({ ticket, onClose }) => {
  const modalRef = useRef<HTMLDivElement | null>(null);
  const scanLineRef = useRef<HTMLDivElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const matrix = useMemo(
    () => (ticket ? generateQRMatrix(ticket.qrToken || ticket.ticketCode) : []),
    [ticket]
  );

  useEffect(() => {
    if (!ticket) return;
    const reduced = prefersReducedMotion();
    const ctx = gsap.context(() => {
      if (modalRef.current) {
        gsap.fromTo(
          modalRef.current,
          reduced ? { opacity: 0 } : { opacity: 0, scale: 0.92, y: 16 },
          {
            opacity: 1,
            scale: 1,
            y: 0,
            duration: reduced ? 0.15 : MOTION_DURATION.base,
            ease: MOTION_EASING.snappy,
          }
        );
      }
      if (!reduced && scanLineRef.current) {
        gsap.fromTo(
          scanLineRef.current,
          { y: 0, opacity: 0.85 },
          {
            y: 196,
            opacity: 0.35,
            duration: 1.6,
            repeat: -1,
            yoyo: true,
            ease: 'power1.inOut',
          }
        );
      }
    });
    return () => ctx.revert();
  }, [ticket]);

  if (!ticket) return null;

  const handleDownloadQR = () => {
    if (!svgRef.current) return;
    const serializer = new XMLSerializer();
    const svgStr = serializer.serializeToString(svgRef.current);
    const blob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `CONCERTIX-QR-${ticket.ticketCode}.svg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const badgeVariant: StatusBadgeVariant =
    ticket.status === 'active' ? 'active' : ticket.status === 'used' ? 'used' : 'cancelled';

  const cellSize = 8;
  const svgDim = matrix.length * cellSize;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`QR Tiket ${ticket.ticketCode}`}
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1200,
        backgroundColor: 'rgba(10, 25, 47, 0.72)',
        backdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
      }}
    >
      <div
        ref={modalRef}
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: 420,
          backgroundColor: COLORS.bgCard,
          borderRadius: RADIUS.xxl,
          overflow: 'hidden',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.35)',
        }}
      >
        {/* Header */}
        <div
          style={{
            background: `linear-gradient(135deg, ${COLORS.blue950} 0%, ${COLORS.blue700} 100%)`,
            color: COLORS.textWhite,
            padding: '20px 24px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            gap: 12,
          }}
        >
          <div>
            <div style={{ fontSize: 11, fontWeight: 800, color: COLORS.yellow400, letterSpacing: '0.08em' }}>
              E-TICKET RESMI CONCERTIX
            </div>
            <h3 style={{ fontSize: 18, fontWeight: 800, marginTop: 4 }}>{ticket.eventTitle}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal QR"
            style={{
              minWidth: 44,
              minHeight: 44,
              borderRadius: RADIUS.full,
              background: 'rgba(255,255,255,0.14)',
              color: '#ffffff',
              display: 'grid',
              placeItems: 'center',
              cursor: 'pointer',
            }}
          >
            <X size={20} />
          </button>
        </div>

        {/* QR Body */}
        <div style={{ padding: 24, textAlign: 'center' }}>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 14 }}>
            <StatusBadge variant={badgeVariant} />
          </div>

          <div
            style={{
              position: 'relative',
              display: 'inline-block',
              padding: 16,
              borderRadius: RADIUS.xl,
              backgroundColor: '#ffffff',
              border: `2px solid ${COLORS.borderLight}`,
              boxShadow: '0 8px 24px rgba(15, 23, 42, 0.08)',
              overflow: 'hidden',
            }}
          >
            <svg
              ref={svgRef}
              width={200}
              height={200}
              viewBox={`0 0 ${svgDim} ${svgDim}`}
              xmlns="http://www.w3.org/2000/svg"
            >
              <rect width={svgDim} height={svgDim} fill="#ffffff" />
              {matrix.map((row, r) =>
                row.map((cell, c) =>
                  cell ? (
                    <rect
                      key={`${r}-${c}`}
                      x={c * cellSize}
                      y={r * cellSize}
                      width={cellSize}
                      height={cellSize}
                      fill="#0f172a"
                      rx={1}
                    />
                  ) : null
                )
              )}
            </svg>
            {ticket.status === 'active' && (
              <div
                ref={scanLineRef}
                style={{
                  position: 'absolute',
                  left: 12,
                  right: 12,
                  top: 16,
                  height: 3,
                  borderRadius: 4,
                  background: `linear-gradient(90deg, transparent, ${COLORS.blue600}, transparent)`,
                  pointerEvents: 'none',
                }}
              />
            )}
          </div>

          <div
            style={{
              marginTop: 14,
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: 15,
              fontWeight: 800,
              color: COLORS.textMain,
              letterSpacing: '0.06em',
            }}
          >
            {ticket.ticketCode}
          </div>
          <div style={{ fontSize: 13, color: COLORS.textMuted, marginTop: 4 }}>
            Pemegang: <strong>{ticket.holderName}</strong>
          </div>

          {/* Info Grid */}
          <div
            style={{
              marginTop: 16,
              padding: 14,
              borderRadius: RADIUS.lg,
              backgroundColor: COLORS.bgPage,
              textAlign: 'left',
              display: 'grid',
              gap: 8,
              fontSize: 13,
              color: COLORS.textBody,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Ticket size={15} color={COLORS.blue700} />
              <span>Kategori: <strong>{ticket.categoryName}</strong></span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Calendar size={15} color={COLORS.blue700} />
              <span>{ticket.eventDate}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <MapPin size={15} color={COLORS.blue700} />
              <span>{ticket.venueName}</span>
            </div>
          </div>

          {/* Mandatory Note */}
          <div
            style={{
              marginTop: 14,
              padding: '10px 12px',
              borderRadius: RADIUS.md,
              backgroundColor: COLORS.blue50,
              color: COLORS.blue800,
              fontSize: 12,
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
            }}
          >
            <ShieldCheck size={16} />
            <span>{UI_LABELS.ticketNote}</span>
          </div>

          <button
            type="button"
            onClick={handleDownloadQR}
            className="btn btn-primary"
            style={{ width: '100%', minHeight: 46, marginTop: 16, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}
          >
            <Download size={18} /> Simpan QR Tiket
          </button>
        </div>
      </div>
    </div>
  );
};
