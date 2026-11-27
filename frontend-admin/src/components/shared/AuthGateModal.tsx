import React, { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, ShieldAlert, X } from 'lucide-react';
import gsap from 'gsap';
import { COLORS, RADIUS } from '../../theme/tokens';
import { MOTION_DURATION, MOTION_EASING, prefersReducedMotion } from '../../theme/motion';
import { isSafeInternalPath } from '../../utils/purchaseIntent';

interface AuthGateModalProps {
  open: boolean;
  returnTo: string;
  roleBlocked?: boolean;
  onClose: () => void;
}

export const AuthGateModal: React.FC<AuthGateModalProps> = ({
  open,
  returnTo,
  roleBlocked = false,
  onClose,
}) => {
  const navigate = useNavigate();
  const cardRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open || !cardRef.current) return;
    const reduced = prefersReducedMotion();
    const ctx = gsap.context(() => {
      gsap.fromTo(
        cardRef.current,
        reduced ? { opacity: 0 } : { opacity: 0, scale: 0.92, y: 14 },
        {
          opacity: 1,
          scale: 1,
          y: 0,
          duration: reduced ? 0.15 : MOTION_DURATION.base,
          ease: MOTION_EASING.snappy,
        }
      );
    });
    return () => ctx.revert();
  }, [open]);

  if (!open) return null;

  const safeRedirect = encodeURIComponent(isSafeInternalPath(returnTo));

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Masuk untuk melanjutkan pembelian"
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1300,
        backgroundColor: 'rgba(10, 25, 47, 0.72)',
        backdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
      }}
    >
      <div
        ref={cardRef}
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: 420,
          backgroundColor: COLORS.bgCard,
          borderRadius: RADIUS.xxl,
          padding: 28,
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.35)',
          position: 'relative',
          textAlign: 'center',
        }}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup"
          style={{
            position: 'absolute',
            top: 14,
            right: 14,
            minWidth: 44,
            minHeight: 44,
            borderRadius: RADIUS.full,
            backgroundColor: COLORS.bgPage,
            color: COLORS.textMuted,
            display: 'grid',
            placeItems: 'center',
            cursor: 'pointer',
          }}
        >
          <X size={18} />
        </button>

        <div
          style={{
            width: 60,
            height: 60,
            borderRadius: '50%',
            backgroundColor: roleBlocked ? COLORS.dangerBg : COLORS.blue50,
            color: roleBlocked ? COLORS.danger : COLORS.blue700,
            display: 'grid',
            placeItems: 'center',
            margin: '0 auto 14px',
          }}
        >
          {roleBlocked ? <ShieldAlert size={28} /> : <Lock size={26} />}
        </div>

        <h3 style={{ fontSize: 20, fontWeight: 900, color: COLORS.textMain, marginBottom: 8 }}>
          {roleBlocked ? 'Akun Tidak Diizinkan Membeli' : 'Masuk untuk melanjutkan pembelian'}
        </h3>
        <p style={{ fontSize: 14, color: COLORS.textMuted, lineHeight: 1.6, marginBottom: 22 }}>
          {roleBlocked
            ? 'Akun Admin dan Petugas lapangan tidak diperuntukkan untuk pembelian tiket. Silakan masuk menggunakan akun User/Pembeli.'
            : 'Pilihan tiket dan jumlahmu sudah kami simpan. Masuk atau daftar akun agar bisa melanjutkan ke checkout.'}
        </p>

        {roleBlocked ? (
          <button
            type="button"
            onClick={onClose}
            className="btn btn-primary"
            style={{ width: '100%', minHeight: 46 }}
          >
            Mengerti
          </button>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <button
              type="button"
              onClick={() => navigate(`/login?redirect=${safeRedirect}`)}
              className="btn btn-primary"
              style={{ minHeight: 46 }}
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => navigate(`/register?redirect=${safeRedirect}`)}
              className="btn btn-outline"
              style={{ minHeight: 46 }}
            >
              Daftar
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
