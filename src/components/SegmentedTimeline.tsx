/**
 * SegmentedTimeline - Headless komponenta pro časovou/úkolovou osu (S1)
 * Podle dokumentace §2.3.1
 */

import { useMemo } from 'react';
import type { SegmentedTimelineModel, TimelineState } from '../types';
import { t } from '../i18n/cs-CZ';

interface SegmentedTimelineProps {
  model: SegmentedTimelineModel;
  onSegmentClick?: (id: string) => void;
  ariaLabel?: string;
}

// Mapování stavů na barvy z design tokens
const stateColors: Record<TimelineState, string> = {
  empty: 'var(--color-timeline-empty)',
  planned: 'var(--color-timeline-planned)',
  in_progress: 'var(--color-timeline-in-progress)',
  done: 'var(--color-timeline-done)',
  late: 'var(--color-timeline-late)',
  blocked: 'var(--color-timeline-blocked)',
};

export function SegmentedTimeline({ model, onSegmentClick, ariaLabel }: SegmentedTimelineProps) {
  // Výpočet šířky segmentů (rovnoměrné rozdělení)
  const segmentWidth = useMemo(() => {
    return model.segments.length > 0 ? 100 / model.segments.length : 100;
  }, [model.segments.length]);

  // Celková hodnota pro progressbar (pokud má smysl)
  const totalValue = useMemo(() => {
    const done = model.segments.filter((s) => s.state === 'done').length;
    return model.segments.length > 0 ? Math.round((done / model.segments.length) * 100) : 0;
  }, [model.segments]);

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        marginBottom: 'var(--space-6)',
      }}
    >
      {/* Label */}
      <div
        style={{
          fontSize: 'var(--text-sm)',
          fontWeight: 600,
          marginBottom: 'var(--space-2)',
          color: 'var(--color-text)',
        }}
      >
        {model.granularity === 'week' ? t('timeline.weeks.label') : t('timeline.tasks.label')}
      </div>

      {/* Timeline ruler + segments */}
      <div
        role={model.granularity === 'task' ? 'progressbar' : undefined}
        aria-valuenow={model.granularity === 'task' ? totalValue : undefined}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={ariaLabel || (model.granularity === 'week' ? t('timeline.weeks.label') : t('timeline.tasks.label'))}
        style={{
          position: 'relative',
          display: 'flex',
          height: '32px',
          borderRadius: 'var(--radius-md)',
          overflow: 'hidden',
          border: '1px solid var(--color-border)',
        }}
      >
        {model.segments.map((segment, index) => (
          <div
            key={segment.id}
            onClick={() => onSegmentClick?.(segment.id)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSegmentClick?.(segment.id);
              }
            }}
            tabIndex={onSegmentClick ? 0 : undefined}
            role={onSegmentClick ? 'button' : undefined}
            aria-label={`${segment.label || `Segment ${index + 1}`}: ${t(`timeline.state.${segment.state}` as any)}`}
            style={{
              flex: `0 0 ${segmentWidth}%`,
              background: stateColors[segment.state],
              borderRight: index < model.segments.length - 1 ? '1px solid var(--color-bg)' : 'none',
              cursor: onSegmentClick ? 'pointer' : 'default',
              transition: 'background var(--transition-fast), transform var(--transition-fast)',
              position: 'relative',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
            onMouseEnter={(e) => {
              if (onSegmentClick) {
                e.currentTarget.style.transform = 'scale(1.02)';
                e.currentTarget.style.zIndex = '1';
              }
            }}
            onMouseLeave={(e) => {
              if (onSegmentClick) {
                e.currentTarget.style.transform = 'scale(1)';
                e.currentTarget.style.zIndex = '0';
              }
            }}
          >
            {/* Label overlay (pokud je krátký text) */}
            {segment.label && model.segments.length <= 12 && (
              <span
                style={{
                  fontSize: 'var(--text-xs)',
                  fontWeight: 600,
                  color: segment.state === 'done' ? 'var(--color-text-inverse)' : 'var(--color-text)',
                  textShadow: segment.state === 'done' ? '0 1px 2px rgba(0,0,0,0.2)' : 'none',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  maxWidth: '90%',
                }}
              >
                {segment.label}
              </span>
            )}
          </div>
        ))}
      </div>

      {/* Milestones (pokud existují) */}
      {model.milestones && model.milestones.length > 0 && (
        <div
          style={{
            position: 'relative',
            marginTop: 'var(--space-2)',
            height: '20px',
          }}
        >
          {model.milestones.map((milestone) => {
            // Najít index segmentu, kde milestone zapadá
            const segmentIndex = model.segments.findIndex(
              (s) => new Date(milestone.date) >= new Date(s.start) && new Date(milestone.date) <= new Date(s.end),
            );
            const position = segmentIndex >= 0 ? (segmentIndex + 0.5) * segmentWidth : 0;

            return (
              <div
                key={milestone.id}
                aria-label={t('a11y.timeline.milestone', { label: milestone.label, date: milestone.date })}
                style={{
                  position: 'absolute',
                  left: `${position}%`,
                  transform: 'translateX(-50%)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '2px',
                }}
              >
                <div
                  style={{
                    width: '8px',
                    height: '8px',
                    borderRadius: '50%',
                    background: milestone.type === 'end' ? 'var(--color-success)' : 'var(--color-primary)',
                    border: '2px solid var(--color-surface)',
                  }}
                />
                <span
                  style={{
                    fontSize: 'var(--text-xs)',
                    color: 'var(--color-text-muted)',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {milestone.label}
                </span>
              </div>
            );
          })}
        </div>
      )}

      {/* Legend (pokud je více než 1 segment) */}
      {model.segments.length > 1 && (
        <div
          style={{
            marginTop: 'var(--space-3)',
            display: 'flex',
            gap: 'var(--space-4)',
            flexWrap: 'wrap',
            fontSize: 'var(--text-xs)',
          }}
        >
          {(['done', 'in_progress', 'planned', 'late', 'blocked'] as TimelineState[])
            .filter((state) => model.segments.some((s) => s.state === state))
            .map((state) => (
              <div key={state} style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-1)' }}>
                <div
                  style={{
                    width: '12px',
                    height: '12px',
                    borderRadius: 'var(--radius-sm)',
                    background: stateColors[state],
                  }}
                />
                <span style={{ color: 'var(--color-text-muted)' }}>{t(`timeline.state.${state}` as any)}</span>
              </div>
            ))}
        </div>
      )}
    </div>
  );
}
