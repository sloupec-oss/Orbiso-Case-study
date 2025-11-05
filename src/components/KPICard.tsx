/**
 * KPICard - Mini KPI karta s pie chartem (S4)
 * Podle dokumentace §2.3.4
 */

import type { KPICardData } from '../types';

interface KPICardProps {
  data: KPICardData;
  onClick?: () => void;
}

export function KPICard({ data, onClick }: KPICardProps) {
  const { label, value, caption } = data;

  // Calculate pie chart parameters
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (value / 100) * circumference;

  // Color based on value
  const getColor = () => {
    if (value >= 80) return 'var(--color-success)';
    if (value >= 50) return 'var(--color-warning)';
    return 'var(--color-danger)';
  };

  return (
    <button
      onClick={onClick}
      disabled={!onClick}
      style={{
        background: 'var(--color-surface)',
        border: '1px solid var(--color-border)',
        borderRadius: 'var(--radius-md)',
        padding: 'var(--space-4)',
        cursor: onClick ? 'pointer' : 'default',
        transition: 'all var(--transition-normal)',
        width: '100%',
        fontFamily: 'inherit',
        textAlign: 'left',
        ...(onClick && {
          ':hover': {
            borderColor: 'var(--color-primary)',
            transform: 'translateY(-2px)',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
          },
        }),
      }}
      onMouseEnter={(e) => {
        if (onClick) {
          e.currentTarget.style.borderColor = 'var(--color-primary)';
          e.currentTarget.style.transform = 'translateY(-2px)';
          e.currentTarget.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.1)';
        }
      }}
      onMouseLeave={(e) => {
        if (onClick) {
          e.currentTarget.style.borderColor = 'var(--color-border)';
          e.currentTarget.style.transform = 'translateY(0)';
          e.currentTarget.style.boxShadow = 'none';
        }
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', marginBottom: 'var(--space-2)' }}>
        {/* Mini pie chart */}
        <svg width="56" height="56" viewBox="0 0 100 100" aria-hidden="true">
          {/* Background circle */}
          <circle
            cx="50"
            cy="50"
            r={radius}
            fill="none"
            stroke="var(--color-bg-muted)"
            strokeWidth="8"
          />
          {/* Progress arc */}
          <circle
            cx="50"
            cy="50"
            r={radius}
            fill="none"
            stroke={getColor()}
            strokeWidth="8"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            transform="rotate(-90 50 50)"
            style={{ transition: 'stroke-dashoffset var(--transition-normal)' }}
          />
          {/* Center text */}
          <text
            x="50"
            y="50"
            textAnchor="middle"
            dominantBaseline="central"
            style={{
              fontSize: '20px',
              fontWeight: 700,
              fill: getColor(),
            }}
          >
            {value}%
          </text>
        </svg>

        {/* Label */}
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 'var(--text-sm)', fontWeight: 600, marginBottom: '2px' }}>
            {label}
          </div>
          <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
            {caption}
          </div>
        </div>
      </div>

      {/* Progress bar (alternative visual) */}
      <div
        style={{
          height: '4px',
          background: 'var(--color-bg-muted)',
          borderRadius: 'var(--radius-full)',
          overflow: 'hidden',
        }}
      >
        <div
          role="progressbar"
          aria-valuenow={value}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`${label}: ${value}%`}
          style={{
            height: '100%',
            width: `${value}%`,
            background: getColor(),
            transition: 'width var(--transition-normal)',
          }}
        />
      </div>
    </button>
  );
}
