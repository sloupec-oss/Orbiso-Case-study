/**
 * ShortcutCard - Akční karta s ikonou (S7)
 * Podle dokumentace §2.3.7
 */

interface ShortcutCardProps {
  icon: string;
  label: string;
  description?: string;
  onClick?: () => void;
  variant?: 'default' | 'primary' | 'success' | 'warning';
}

export function ShortcutCard({
  icon,
  label,
  description,
  onClick,
  variant = 'default',
}: ShortcutCardProps) {
  const variantStyles = {
    default: {
      background: 'var(--color-surface)',
      borderColor: 'var(--color-border)',
      iconBg: 'var(--color-bg-muted)',
      iconColor: 'var(--color-text)',
      hoverBorder: 'var(--color-primary)',
    },
    primary: {
      background: 'var(--color-primary-light)',
      borderColor: 'var(--color-primary)',
      iconBg: 'var(--color-primary)',
      iconColor: 'var(--color-text-inverse)',
      hoverBorder: 'var(--color-primary)',
    },
    success: {
      background: 'var(--color-success-light)',
      borderColor: 'var(--color-success)',
      iconBg: 'var(--color-success)',
      iconColor: 'var(--color-text-inverse)',
      hoverBorder: 'var(--color-success)',
    },
    warning: {
      background: 'var(--color-warning-light)',
      borderColor: 'var(--color-warning)',
      iconBg: 'var(--color-warning)',
      iconColor: 'var(--color-text)',
      hoverBorder: 'var(--color-warning)',
    },
  };

  const style = variantStyles[variant];

  return (
    <button
      onClick={onClick}
      disabled={!onClick}
      style={{
        background: style.background,
        border: `1px solid ${style.borderColor}`,
        borderRadius: 'var(--radius-md)',
        padding: 'var(--space-4)',
        cursor: onClick ? 'pointer' : 'default',
        transition: 'all var(--transition-fast)',
        width: '100%',
        fontFamily: 'inherit',
        textAlign: 'left',
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--space-3)',
      }}
      onMouseEnter={(e) => {
        if (onClick) {
          e.currentTarget.style.transform = 'translateY(-2px)';
          e.currentTarget.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.1)';
        }
      }}
      onMouseLeave={(e) => {
        if (onClick) {
          e.currentTarget.style.transform = 'translateY(0)';
          e.currentTarget.style.boxShadow = 'none';
        }
      }}
    >
      {/* Icon */}
      <div
        style={{
          width: '48px',
          height: '48px',
          borderRadius: 'var(--radius-md)',
          background: style.iconBg,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 'var(--text-xl)',
        }}
        aria-hidden="true"
      >
        {icon}
      </div>

      {/* Text */}
      <div>
        <div
          style={{
            fontSize: 'var(--text-base)',
            fontWeight: 600,
            color: 'var(--color-text)',
            marginBottom: description ? '4px' : 0,
          }}
        >
          {label}
        </div>
        {description && (
          <div
            style={{
              fontSize: 'var(--text-sm)',
              color: 'var(--color-text-muted)',
              lineHeight: 1.4,
            }}
          >
            {description}
          </div>
        )}
      </div>
    </button>
  );
}
