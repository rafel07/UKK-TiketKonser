import React from 'react';
import { COLORS, RADIUS } from '../../theme/tokens';

interface SkeletonProps {
  width?: string | number;
  height?: number;
  borderRadius?: number;
  style?: React.CSSProperties;
}

export const Skeleton: React.FC<SkeletonProps> = ({
  width = '100%',
  height = 20,
  borderRadius = RADIUS.md,
  style,
}) => {
  return (
    <div
      className="concertix-skeleton-shimmer"
      style={{
        width,
        height,
        borderRadius,
        backgroundColor: COLORS.bgCardMuted,
        ...style,
      }}
      aria-hidden="true"
    />
  );
};

export const ConcertCardSkeleton: React.FC = () => (
  <div
    style={{
      background: COLORS.bgCard,
      borderRadius: RADIUS.xl,
      border: `1px solid ${COLORS.borderLight}`,
      overflow: 'hidden',
      padding: 0,
    }}
  >
    <Skeleton height={220} borderRadius={0} />
    <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
      <Skeleton width="45%" height={14} />
      <Skeleton width="85%" height={20} />
      <Skeleton width="65%" height={14} />
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 }}>
        <Skeleton width="40%" height={22} />
        <Skeleton width={96} height={38} borderRadius={RADIUS.lg} />
      </div>
    </div>
  </div>
);
