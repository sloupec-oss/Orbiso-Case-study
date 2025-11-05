/**
 * TaskStatusBadge - Jednotný badge pro zobrazení stavu úkolu
 * Podle DEV-CHANGE-REQUEST: sjednocené barvy s timeline
 */

import { t } from '../i18n/cs-CZ';

type TaskState = 'planned' | 'in_progress' | 'done' | 'todo' | 'blocked' | 'late';

interface TaskStatusBadgeProps {
  state: TaskState;
  /** Optional custom styles */
  style?: React.CSSProperties;
}

export function TaskStatusBadge({ state, style }: TaskStatusBadgeProps) {
  // Map 'todo' to 'planned' for unified display
  const normalizedState = state === 'todo' ? 'planned' : state;

  // Get colors based on state
  const getColors = () => {
    switch (normalizedState) {
      case 'planned':
        return {
          bg: 'var(--badge-planned-bg)',
          text: 'var(--badge-planned-text)',
        };
      case 'in_progress':
        return {
          bg: 'var(--badge-inprogress-bg)',
          text: 'var(--badge-inprogress-text)',
        };
      case 'done':
        return {
          bg: 'var(--badge-done-bg)',
          text: 'var(--badge-done-text)',
        };
      case 'blocked':
        return {
          bg: 'var(--color-danger)',
          text: 'var(--color-text-inverse)',
        };
      case 'late':
        return {
          bg: 'var(--color-warning)',
          text: 'var(--color-text)',
        };
      default:
        return {
          bg: 'var(--color-bg-muted)',
          text: 'var(--color-text-muted)',
        };
    }
  };

  const colors = getColors();

  // Get label from i18n
  const label = t(`status.${normalizedState}` as any) || normalizedState;

  return (
    <span
      style={{
        padding: '4px 12px',
        borderRadius: 'var(--radius-sm)',
        fontSize: 'var(--text-sm)',
        fontWeight: 500,
        background: colors.bg,
        color: colors.text,
        display: 'inline-block',
        ...style,
      }}
    >
      {label}
    </span>
  );
}
