/**
 * TieredMeter - Horizontální bar s tier thresholdy (S5)
 * Podle dokumentace §2.3.5
 */

import type { TieredMeterModel } from '../types';

interface TieredMeterProps {
  model: TieredMeterModel;
  ariaLabel?: string;
}

const tierColors: Record<string, string> = {
  critical: 'var(--color-danger)',
  warning: 'var(--color-warning)',
  good: 'var(--color-success)',
  excellent: 'var(--color-primary)',
};

export function TieredMeter({ model, ariaLabel }: TieredMeterProps) {
  const { value, tiers, caption } = model;

  // Find current tier
  const currentTier = tiers.find((tier) => value >= tier.min && value <= tier.max);

  // Calculate position markers for tier boundaries
  const maxValue = Math.max(...tiers.map((t) => t.max));

  return (
    <div role="group" aria-label={ariaLabel || 'Tier meter'}>
      {/* Header with value and tier label */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 'var(--space-2)' }}>
        <div>
          <span style={{ fontSize: 'var(--text-2xl)', fontWeight: 700, color: 'var(--color-text)' }}>
            {value}
          </span>
          {currentTier && (
            <span
              style={{
                marginLeft: 'var(--space-2)',
                fontSize: 'var(--text-sm)',
                fontWeight: 600,
                color: tierColors[currentTier.id] || 'var(--color-text-muted)',
              }}
            >
              {currentTier.label}
            </span>
          )}
        </div>
        {caption && (
          <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
            {caption}
          </span>
        )}
      </div>

      {/* Horizontal meter with tiers */}
      <div
        style={{
          position: 'relative',
          height: '24px',
          background: 'var(--color-bg-muted)',
          borderRadius: 'var(--radius-md)',
          overflow: 'visible',
        }}
      >
        {/* Tier backgrounds */}
        <div style={{ display: 'flex', height: '100%', borderRadius: 'var(--radius-md)', overflow: 'hidden' }}>
          {tiers.map((tier) => {
            const widthPct = ((tier.max - tier.min) / maxValue) * 100;
            return (
              <div
                key={tier.id}
                style={{
                  width: `${widthPct}%`,
                  background: `${tierColors[tier.id] || 'var(--color-bg-muted)'}20`, // 20% opacity
                  borderRight: tier !== tiers[tiers.length - 1] ? '2px solid var(--color-surface)' : 'none',
                }}
                title={`${tier.label}: ${tier.min}-${tier.max}`}
              />
            );
          })}
        </div>

        {/* Value indicator */}
        <div
          role="progressbar"
          aria-valuenow={value}
          aria-valuemin={0}
          aria-valuemax={maxValue}
          aria-label={ariaLabel}
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            height: '100%',
            width: `${(value / maxValue) * 100}%`,
            background: currentTier ? tierColors[currentTier.id] : 'var(--color-primary)',
            borderRadius: 'var(--radius-md)',
            transition: 'width var(--transition-normal)',
            boxShadow: '0 0 0 2px var(--color-surface)',
          }}
        />

        {/* Value marker (diamond) */}
        <div
          style={{
            position: 'absolute',
            top: '50%',
            left: `${(value / maxValue) * 100}%`,
            transform: 'translate(-50%, -50%) rotate(45deg)',
            width: '12px',
            height: '12px',
            background: 'var(--color-surface)',
            border: `2px solid ${currentTier ? tierColors[currentTier.id] : 'var(--color-primary)'}`,
            zIndex: 2,
          }}
        />
      </div>

      {/* Tier labels */}
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 'var(--space-1)' }}>
        {tiers.map((tier, index) => (
          <div
            key={tier.id}
            style={{
              fontSize: 'var(--text-xs)',
              color: currentTier?.id === tier.id ? tierColors[tier.id] : 'var(--color-text-muted)',
              fontWeight: currentTier?.id === tier.id ? 600 : 400,
              textAlign: index === 0 ? 'left' : index === tiers.length - 1 ? 'right' : 'center',
              flex: 1,
            }}
          >
            {tier.label}
          </div>
        ))}
      </div>
    </div>
  );
}
