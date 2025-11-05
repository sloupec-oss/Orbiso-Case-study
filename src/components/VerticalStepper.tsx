/**
 * VerticalStepper - Kompaktní vertikální stepper (S3)
 * Podle dokumentace §2.3.4
 */

import type { Step } from '../types';
import { t } from '../i18n/cs-CZ';

interface VerticalStepperProps {
  steps: Step[];
  currentId?: string;
  onStepClick?: (id: string) => void;
}

export function VerticalStepper({ steps, currentId, onStepClick }: VerticalStepperProps) {
  return (
    <ol
      aria-label={t('stepper.title')}
      style={{
        listStyle: 'none',
        padding: 0,
        margin: 0,
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--space-3)',
      }}
    >
      {steps.map((step, index) => {
        const isCurrent = step.state === 'current' || step.id === currentId;
        const isDone = step.state === 'done';
        const isBlocked = step.state === 'blocked';

        return (
          <li
            key={step.id}
            role="listitem"
            aria-current={isCurrent ? 'step' : undefined}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 'var(--space-3)',
              position: 'relative',
            }}
          >
            {/* Connecting line (except for last) */}
            {index < steps.length - 1 && (
              <div
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  left: '15px',
                  top: '32px',
                  width: '2px',
                  height: 'calc(100% + var(--space-3))',
                  background: isDone ? 'var(--color-success)' : 'var(--color-border)',
                }}
              />
            )}

            {/* Circle indicator */}
            <div
              onClick={() => onStepClick?.(step.id)}
              onKeyDown={(e) => {
                if (onStepClick && (e.key === 'Enter' || e.key === ' ')) {
                  e.preventDefault();
                  onStepClick(step.id);
                }
              }}
              tabIndex={onStepClick ? 0 : undefined}
              role={onStepClick ? 'button' : undefined}
              aria-label={`Krok ${index + 1}: ${step.label}`}
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                position: 'relative',
                zIndex: 1,
                cursor: onStepClick ? 'pointer' : 'default',
                transition: 'all var(--transition-fast)',
                ...(isDone && {
                  background: 'var(--color-success)',
                  border: 'none',
                }),
                ...(isCurrent && {
                  background: 'var(--color-surface)',
                  border: '3px solid var(--color-primary)',
                  boxShadow: '0 0 0 3px rgba(79, 70, 229, 0.1)',
                }),
                ...(step.state === 'todo' && {
                  background: 'var(--color-surface)',
                  border: '2px solid var(--color-border)',
                }),
                ...(isBlocked && {
                  background: 'var(--color-danger-light)',
                  border: '2px solid var(--color-danger)',
                }),
              }}
            >
              {isDone ? (
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path
                    d="M13 4L6 11L3 8"
                    stroke="white"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              ) : isBlocked ? (
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path
                    d="M4 4L12 12M12 4L4 12"
                    stroke="var(--color-danger)"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              ) : (
                <span
                  style={{
                    fontSize: 'var(--text-sm)',
                    fontWeight: 600,
                    color: isCurrent ? 'var(--color-primary)' : 'var(--color-text-muted)',
                  }}
                >
                  {index + 1}
                </span>
              )}
            </div>

            {/* Label */}
            <div style={{ flex: 1 }}>
              <div
                style={{
                  fontSize: 'var(--text-sm)',
                  fontWeight: isCurrent ? 600 : 500,
                  color: isDone ? 'var(--color-success)' : isCurrent ? 'var(--color-text)' : 'var(--color-text-muted)',
                  textDecoration: isBlocked ? 'line-through' : 'none',
                }}
              >
                {step.label}
              </div>
              {isCurrent && (
                <div
                  style={{
                    fontSize: 'var(--text-xs)',
                    color: 'var(--color-primary)',
                    marginTop: '2px',
                  }}
                >
                  {t('stepper.current')}
                </div>
              )}
              {isDone && (
                <div
                  style={{
                    fontSize: 'var(--text-xs)',
                    color: 'var(--color-success)',
                    marginTop: '2px',
                  }}
                >
                  {t('stepper.done')}
                </div>
              )}
              {isBlocked && (
                <div
                  style={{
                    fontSize: 'var(--text-xs)',
                    color: 'var(--color-danger)',
                    marginTop: '2px',
                  }}
                >
                  {t('stepper.blocked')}
                </div>
              )}
            </div>

            {/* Read-only badge (podle spec §3.3) */}
            <div
              style={{
                padding: '4px 8px',
                fontSize: 'var(--text-xs)',
                background: isDone ? 'var(--color-success-light)' : 'var(--color-bg-muted)',
                color: isDone ? 'var(--color-success)' : 'var(--color-text-muted)',
                border: `1px solid ${isDone ? 'var(--color-success)' : 'var(--color-border)'}`,
                borderRadius: 'var(--radius-sm)',
                fontWeight: 600,
                whiteSpace: 'nowrap',
              }}
              role="status"
              aria-label={isDone ? 'Hotovo' : 'Čeká'}
            >
              {isDone ? 'Hotovo' : 'Čeká'}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
