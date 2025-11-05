/**
 * Timeline - Vertikální timeline pro aktivity (S8)
 * Podle dokumentace §2.3.8
 */

import { format } from 'date-fns';
import { cs } from 'date-fns/locale';
import type { ActivityEvent } from '../types';

interface TimelineProps {
  events: ActivityEvent[];
  limit?: number;
}

const eventLabels: Record<string, string> = {
  task_created: 'Úkol vytvořen',
  task_updated: 'Úkol aktualizován',
  task_published: 'Úkol publikován',
  slot_added: 'Slot přidán',
  slot_satisfied: 'Slot naplněn',
  slot_cleared: 'Slot vyprázdněn',
  file_upload_started: 'Nahrávání souboru',
  file_upload_completed: 'Soubor nahrán',
  file_upload_failed: 'Nahrávání selhalo',
  block_added: 'Blok přidán',
  block_removed: 'Blok odebrán',
  action_item_created: 'Akční položka vytvořena',
  action_item_resolved: 'Akční položka vyřešena',
  progress_recomputed: 'Pokrok přepočítán',
  module_progress_recomputed: 'Pokrok modulu přepočítán',
};

export function Timeline({ events, limit }: TimelineProps) {
  const displayEvents = limit ? events.slice(0, limit) : events;

  if (displayEvents.length === 0) {
    return (
      <div
        style={{
          padding: 'var(--space-4)',
          textAlign: 'center',
          color: 'var(--color-text-muted)',
          fontSize: 'var(--text-sm)',
        }}
      >
        Zatím žádná aktivita
      </div>
    );
  }

  return (
    <ol
      style={{
        listStyle: 'none',
        padding: 0,
        margin: 0,
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--space-4)',
      }}
    >
      {displayEvents.map((event, index) => {
        const date = new Date(event.at);
        const isFirst = index === 0;

        return (
          <li
            key={event.id}
            style={{
              display: 'flex',
              gap: 'var(--space-3)',
              position: 'relative',
            }}
          >
            {/* Timeline line (except for last) */}
            {index < displayEvents.length - 1 && (
              <div
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  left: '7px',
                  top: '24px',
                  width: '2px',
                  height: 'calc(100% + var(--space-4))',
                  background: 'var(--color-border)',
                }}
              />
            )}

            {/* Dot */}
            <div
              style={{
                width: '16px',
                height: '16px',
                borderRadius: '50%',
                background: isFirst ? 'var(--color-primary)' : 'var(--color-surface)',
                border: `2px solid ${isFirst ? 'var(--color-primary)' : 'var(--color-border)'}`,
                flexShrink: 0,
                marginTop: '4px',
                position: 'relative',
                zIndex: 1,
              }}
            />

            {/* Content */}
            <div style={{ flex: 1, paddingBottom: 'var(--space-2)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', gap: 'var(--space-2)' }}>
                <div>
                  <div style={{ fontWeight: isFirst ? 600 : 500, fontSize: 'var(--text-sm)', marginBottom: 'var(--space-1)' }}>
                    {eventLabels[event.what] || event.what}
                  </div>
                  {event.details && (
                    <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
                      {event.details.filename && `Soubor: ${event.details.filename}`}
                      {event.details.state && ` • Nový stav: ${event.details.state}`}
                      {event.details.progress_pct !== undefined && ` • Pokrok: ${event.details.progress_pct}%`}
                    </div>
                  )}
                </div>
                <time
                  dateTime={event.at}
                  style={{
                    fontSize: 'var(--text-xs)',
                    color: 'var(--color-text-muted)',
                    whiteSpace: 'nowrap',
                    flexShrink: 0,
                  }}
                >
                  {format(date, 'd. M. yyyy HH:mm', { locale: cs })}
                </time>
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
