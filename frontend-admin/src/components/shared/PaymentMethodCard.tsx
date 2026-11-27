import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import { COLORS, RADIUS } from '../../theme/tokens';

export interface PaymentMethodOption {
  id: string;
  label: string;
  subtitle: string;
  category: 'QRIS' | 'VA' | 'EWALLET' | 'CARD';
  badge?: string;
}

interface PaymentMethodCardProps {
  option: PaymentMethodOption;
  selected: boolean;
  onSelect: (id: string) => void;
}

export const PaymentMethodCard: React.FC<PaymentMethodCardProps> = ({ option, selected, onSelect }) => {
  return (
    <button
      type="button"
      onClick={() => onSelect(option.id)}
      style={{
        width: '100%',
        minHeight: 56,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 12,
        padding: '12px 16px',
        borderRadius: RADIUS.lg,
        border: `2px solid ${selected ? COLORS.blue700 : COLORS.borderLight}`,
        backgroundColor: selected ? COLORS.blue50 : COLORS.bgCard,
        textAlign: 'left',
        cursor: 'pointer',
        transition: 'transform 0.2s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.2s ease',
      }}
    >
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontWeight: 800, fontSize: 15, color: COLORS.textMain }}>{option.label}</span>
          {option.badge && (
            <span
              style={{
                fontSize: 10,
                fontWeight: 800,
                padding: '2px 8px',
                borderRadius: RADIUS.full,
                backgroundColor: COLORS.yellow400,
                color: COLORS.textMain,
              }}
            >
              {option.badge}
            </span>
          )}
        </div>
        <div style={{ fontSize: 12, color: COLORS.textMuted, marginTop: 2 }}>{option.subtitle}</div>
      </div>
      {selected ? (
        <CheckCircle2 size={20} color={COLORS.blue700} />
      ) : (
        <span
          style={{
            width: 20,
            height: 20,
            borderRadius: '50%',
            border: `2px solid ${COLORS.borderLight}`,
            display: 'inline-block',
          }}
        />
      )}
    </button>
  );
};
