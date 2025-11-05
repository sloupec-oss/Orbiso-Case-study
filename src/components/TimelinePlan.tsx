/**
 * TimelinePlan - Zobrazení cílového tempa pro týdenní timeline
 * Podle spec §3.2 + DEV-CHANGE-REQUEST
 */

import { t } from '../i18n/cs-CZ';

interface TimelinePlanProps {
  totalTasks: number;
  totalWeeks: number;
}

export function TimelinePlan({ totalTasks, totalWeeks }: TimelinePlanProps) {
  const targetPerWeek = totalWeeks > 0 ? (totalTasks / totalWeeks).toFixed(1) : '0.0';

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 'var(--space-2)',
        marginBottom: 'var(--space-2)',
        padding: 'var(--space-2) var(--space-3)',
        background: 'var(--color-info-light)',
        borderRadius: 'var(--radius-sm)',
        fontSize: 'var(--text-sm)',
      }}
      role="status"
      aria-label={t('timeline.weeks.plan', { value: targetPerWeek, tasks: totalTasks, weeks: totalWeeks })}
    >
      <span role="img" aria-hidden="true" style={{ fontSize: 'var(--text-base)' }}>
        📊
      </span>
      <span style={{ fontWeight: 500, color: 'var(--color-text)' }}>
        {t('timeline.weeks.plan', { value: targetPerWeek, tasks: totalTasks, weeks: totalWeeks })}
      </span>
    </div>
  );
}
