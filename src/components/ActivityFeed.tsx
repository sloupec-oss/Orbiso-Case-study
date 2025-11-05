/**
 * ActivityFeed - Kompaktní activity feed pro dashboard
 * Podobná jako Timeline (S8), ale kompaktnější
 */

import { format } from 'date-fns';
import { cs } from 'date-fns/locale';
import type { ActivityEvent } from '../types';

interface ActivityFeedProps {
  events: ActivityEvent[];
  limit?: number;
  onViewAll?: () => void;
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

const eventIcons: Record<string, string> = {
  task_created: '➕',
  task_updated: '✏️',
  task_published: '🚀',
  slot_satisfied: '✅',
  file_upload_completed: '📄',
  file_upload_failed: '❌',
  action_item_resolved: '✓',
  progress_recomputed: '📊',
};

export function ActivityFeed({ events, limit = 5, onViewAll }: ActivityFeedProps) {
  const displayEvents = events.slice(0, limit);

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
    <div>
      <ol
        style={{
          listStyle: 'none',
          padding: 0,
          margin: 0,
          display: 'flex',
          flexDirection: 'column',
          gap: 'var(--space-2)',
        }}
      >
        {displayEvents.map((event) => {
          const date = new Date(event.at);
          const icon = eventIcons[event.what] || '•';

          return (
            <li
              key={event.id}
              style={{
                display: 'flex',
                gap: 'var(--space-2)',
                padding: 'var(--space-2)',
                borderRadius: 'var(--radius-sm)',
                transition: 'background var(--transition-fast)',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'var(--color-bg-muted)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'transparent';
              }}
            >
              {/* Icon */}
              <div
                style={{
                  width: '24px',
                  height: '24px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 'var(--text-sm)',
                  flexShrink: 0,
                }}
                aria-hidden="true"
              >
                {icon}
              </div>

              {/* Content */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div
                  style={{
                    fontSize: 'var(--text-sm)',
                    fontWeight: 500,
                    color: 'var(--color-text)',
                    marginBottom: '2px',
                  }}
                >
                  {eventLabels[event.what] || event.what}
                </div>
                <time
                  dateTime={event.at}
                  style={{
                    fontSize: 'var(--text-xs)',
                    color: 'var(--color-text-muted)',
                  }}
                >
                  {format(date, 'd. M. HH:mm', { locale: cs })}
                </time>
              </div>
            </li>
          );
        })}
      </ol>

      {/* View all button */}
      {onViewAll && events.length > limit && (
        <button
          onClick={onViewAll}
          style={{
            marginTop: 'var(--space-3)',
            width: '100%',
            padding: 'var(--space-2)',
            background: 'transparent',
            border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius-sm)',
            color: 'var(--color-primary)',
            fontSize: 'var(--text-sm)',
            fontWeight: 500,
            cursor: 'pointer',
            transition: 'all var(--transition-fast)',
            fontFamily: 'inherit',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'var(--color-primary-light)';
            e.currentTarget.style.borderColor = 'var(--color-primary)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'transparent';
            e.currentTarget.style.borderColor = 'var(--color-border)';
          }}
        >
          Zobrazit vše ({events.length})
        </button>
      )}
    </div>
  );
}
