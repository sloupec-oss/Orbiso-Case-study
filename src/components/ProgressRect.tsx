/**
 * ProgressRect - Obdélníkový progress bar s vyplňující se výplní
 * Podle DEV-CHANGE-REQUEST pro KBT detail
 */

interface ProgressRectProps {
  /** Progress percentage (0-100) */
  value: number;
  /** Number of completed items */
  done: number;
  /** Total number of items */
  total: number;
  /** Show caption text below progress bar */
  showCaption?: boolean;
  /** Custom aria label */
  ariaLabel?: string;
}

export function ProgressRect({
  value,
  done,
  total,
  showCaption = true,
  ariaLabel = 'Stav přípravy modulu',
}: ProgressRectProps) {
  // Text positioning logic:
  // - If value < 50%: show text on the right (dark on light background)
  // - If value >= 50%: show text in center (white on green background)
  const showOnRight = value < 50;

  return (
    <div>
      {/* Progress bar */}
      <div
        role="progressbar"
        aria-label={ariaLabel}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={value}
        style={{
          position: 'relative',
          background: 'var(--progress-track)',
          height: 'var(--progress-height)',
          borderRadius: 'var(--radius-md)',
          overflow: 'hidden',
        }}
      >
        {/* Fill - always green (stepper color) */}
        <div
          style={{
            position: 'absolute',
            inset: '0 auto 0 0',
            width: `${value}%`,
            background: 'var(--state-done-bg)',
            transition: 'width 0.4s ease',
          }}
        />

        {/* Label */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: showOnRight ? 'flex-end' : 'center',
            paddingRight: showOnRight ? '12px' : '0',
            fontWeight: 600,
            fontSize: 'var(--text-base)',
            color: showOnRight ? 'var(--progress-text-dark)' : '#ffffff',
          }}
        >
          {value} %
        </div>
      </div>

      {/* Caption */}
      {showCaption && (
        <p
          style={{
            fontSize: 'var(--text-xs)',
            color: 'var(--color-text-muted)',
            margin: 0,
            marginTop: 'var(--space-1)',
          }}
        >
          Připraveno: {done} z {total} úkolů ({value} %).
        </p>
      )}
    </div>
  );
}
