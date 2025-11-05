/**
 * Modules Overview - Grid 6 karet
 * Podle handoff §3
 */

import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../store/useStore';

interface ModuleCardData {
  id: string;
  title: string;
  description: string;
  disabled?: boolean;
}

// Mock data pro 6 modulů (pouze kbt1 je kliknutelný)
const moduleCards: ModuleCardData[] = [
  {
    id: 'kbt1',
    title: 'KBT modul pro pacienty psychoterapie',
    description: 'Core CBT materials for patient therapy',
    disabled: false,
  },
  {
    id: 'mind1',
    title: 'Mindfulness základ',
    description: 'Breathing and awareness exercises',
    disabled: true,
  },
  {
    id: 'assert1',
    title: 'Asertivita v praxi',
    description: 'Practical assertiveness training',
    disabled: true,
  },
  {
    id: 'anx1',
    title: 'Psychoedukace: Úzkost',
    description: 'Educational materials on anxiety',
    disabled: true,
  },
  {
    id: 'sleep1',
    title: 'Spánková hygiena',
    description: 'Sleep hygiene guidance',
    disabled: true,
  },
  {
    id: 'crisis1',
    title: 'Krizový plán',
    description: 'Crisis management planning',
    disabled: true,
  },
];

export function ModulesOverview() {
  const getModule = useStore((state) => state.getModule);
  const recomputeModuleProgressExact = useStore((state) => state.recomputeModuleProgressExact);

  // Recompute progress for all modules on mount
  useEffect(() => {
    moduleCards.forEach((card) => {
      if (!card.disabled) {
        recomputeModuleProgressExact(card.id);
      }
    });
  }, [recomputeModuleProgressExact]);

  return (
    <div
      style={{
        padding: 'var(--space-6)',
        maxWidth: '1400px',
        margin: '0 auto',
      }}
    >
      {/* Header */}
      <header style={{ marginBottom: 'var(--space-6)' }}>
        <h1
          style={{
            fontSize: 'var(--text-2xl)',
            fontWeight: 700,
            margin: 0,
            marginBottom: 'var(--space-1)',
          }}
        >
          Přehled modulů
        </h1>
        <p
          style={{
            fontSize: 'var(--text-base)',
            color: 'var(--color-text-muted)',
            margin: 0,
          }}
        >
          Vyberte modul pro zobrazení detailu
        </p>
      </header>

      {/* Grid 6 karet */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
          gap: 'var(--space-4)',
        }}
      >
        {moduleCards.map((moduleCard) => {
          // Get actual progress from store (přesný výpočet hotové/celkem)
          const module = getModule(moduleCard.id);
          const progress_pct = module?.progress_pct ?? 0;

          const CardContent = (
            <>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'start',
                  marginBottom: 'var(--space-3)',
                }}
              >
                <h2
                  style={{
                    fontSize: 'var(--text-lg)',
                    fontWeight: 600,
                    margin: 0,
                    color: moduleCard.disabled
                      ? 'var(--color-text-muted)'
                      : 'var(--color-text)',
                  }}
                >
                  {moduleCard.title}
                </h2>
                {moduleCard.disabled && (
                  <span
                    style={{
                      fontSize: 'var(--text-xs)',
                      background: 'var(--color-border)',
                      color: 'var(--color-text-muted)',
                      padding: '2px 8px',
                      borderRadius: 'var(--radius-sm)',
                      fontWeight: 500,
                    }}
                  >
                    Brzy
                  </span>
                )}
              </div>

              <p
                style={{
                  fontSize: 'var(--text-sm)',
                  color: 'var(--color-text-muted)',
                  margin: 0,
                  marginBottom: 'var(--space-4)',
                }}
              >
                {moduleCard.description}
              </p>

              {/* Progress bar - přesný výpočet ze store */}
              <div style={{ marginBottom: 'var(--space-2)' }}>
                <div
                  style={{
                    width: '100%',
                    height: '8px',
                    background: 'var(--color-border)',
                    borderRadius: 'var(--radius-sm)',
                    overflow: 'hidden',
                  }}
                  role="progressbar"
                  aria-valuenow={progress_pct}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`Pokrok: ${progress_pct}%`}
                >
                  <div
                    style={{
                      width: `${progress_pct}%`,
                      height: '100%',
                      background: moduleCard.disabled
                        ? 'var(--color-text-muted)'
                        : 'var(--color-primary)',
                      transition: 'width var(--transition-normal)',
                    }}
                  />
                </div>
                <span
                  style={{
                    fontSize: 'var(--text-xs)',
                    color: 'var(--color-text-muted)',
                    marginTop: 'var(--space-1)',
                    display: 'block',
                  }}
                >
                  {progress_pct}% dokončeno
                </span>
              </div>
            </>
          );

          return (
            <div key={moduleCard.id}>
              {moduleCard.disabled ? (
                <div
                  aria-disabled="true"
                  title="Tento modul není zatím dostupný"
                  style={{
                    background: 'var(--color-surface)',
                    border: '1px solid var(--color-border)',
                    borderRadius: 'var(--radius-md)',
                    padding: 'var(--space-4)',
                    cursor: 'default',
                    opacity: 0.7,
                  }}
                >
                  {CardContent}
                </div>
              ) : (
                <Link
                  to={`/modules/${moduleCard.id}`}
                  style={{
                    display: 'block',
                    background: 'var(--color-surface)',
                    border: '1px solid var(--color-border)',
                    borderRadius: 'var(--radius-md)',
                    padding: 'var(--space-4)',
                    textDecoration: 'none',
                    color: 'inherit',
                    cursor: 'pointer',
                    transition: 'all var(--transition-fast)',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = 'var(--color-primary)';
                    e.currentTarget.style.boxShadow =
                      '0 4px 12px rgba(0, 0, 0, 0.1)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = 'var(--color-border)';
                    e.currentTarget.style.boxShadow = 'none';
                  }}
                >
                  {CardContent}
                </Link>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
