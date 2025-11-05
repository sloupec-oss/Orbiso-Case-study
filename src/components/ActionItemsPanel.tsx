/**
 * ActionItemsPanel - Headless checklist akčních položek (S2/S6)
 * Podle dokumentace §2.3.3
 */

import { useState } from 'react';
import type { ActionSection, ActionItem } from '../types';
import { t } from '../i18n/cs-CZ';

interface ActionItemsPanelProps {
  sections: ActionSection[];
  onToggle: (id: string, next: 'todo' | 'done' | 'in_progress' | 'blocked') => void;
  onAction?: (intent: 'open' | 'fix' | 'navigate', target?: string) => void;
}

const severityColors = {
  info: 'var(--color-info)',
  warning: 'var(--color-warning)',
  error: 'var(--color-danger)',
};

export function ActionItemsPanel({ sections, onToggle, onAction }: ActionItemsPanelProps) {
  const [collapsedSections, setCollapsedSections] = useState<Set<string>>(new Set());

  const totalItems = sections.reduce((sum, section) => sum + section.items.length, 0);
  const remainingItems = sections.reduce(
    (sum, section) => sum + section.items.filter((item) => item.state !== 'done' && !item.resolved).length,
    0,
  );

  const toggleSection = (sectionId: string) => {
    setCollapsedSections((prev) => {
      const next = new Set(prev);
      if (next.has(sectionId)) {
        next.delete(sectionId);
      } else {
        next.add(sectionId);
      }
      return next;
    });
  };

  const handleCheck = (item: ActionItem, checked: boolean) => {
    onToggle(item.id, checked ? 'done' : 'todo');

    // Announce change to screen readers
    if (checked && 'speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(t('actions.live.resolved'));
      utterance.volume = 0; // Silent but triggers aria-live
      window.speechSynthesis.speak(utterance);
    }
  };

  return (
    <div
      role="group"
      aria-label={t('actions.header')}
      style={{
        background: 'var(--color-surface)',
        borderRadius: 'var(--radius-md)',
        border: '1px solid var(--color-border)',
        overflow: 'hidden',
      }}
    >
      {/* Header */}
      <div
        style={{
          padding: 'var(--space-4)',
          borderBottom: '1px solid var(--color-border)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <h3 style={{ fontSize: 'var(--text-lg)', fontWeight: 600, margin: 0 }}>{t('actions.header')}</h3>
        <div
          style={{
            background: remainingItems > 0 ? 'var(--color-warning-light)' : 'var(--color-success-light)',
            color: remainingItems > 0 ? 'var(--color-warning)' : 'var(--color-success)',
            padding: '4px 12px',
            borderRadius: 'var(--radius-full)',
            fontSize: 'var(--text-sm)',
            fontWeight: 600,
          }}
        >
          {remainingItems} / {totalItems}
        </div>
      </div>

      {/* Sections (accordion) */}
      <div>
        {sections.map((section) => {
          const isCollapsed = collapsedSections.has(section.id);
          const sectionRemaining = section.items.filter((item) => item.state !== 'done' && !item.resolved).length;

          return (
            <div key={section.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
              {/* Section header */}
              <button
                onClick={() => toggleSection(section.id)}
                aria-expanded={!isCollapsed}
                aria-controls={`section-${section.id}`}
                style={{
                  width: '100%',
                  padding: 'var(--space-3) var(--space-4)',
                  background: 'transparent',
                  border: 'none',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                  fontSize: 'var(--text-base)',
                  textAlign: 'left',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                  <span
                    style={{
                      transition: 'transform var(--transition-fast)',
                      transform: isCollapsed ? 'rotate(-90deg)' : 'rotate(0deg)',
                      display: 'inline-block',
                    }}
                  >
                    ▼
                  </span>
                  <span style={{ fontWeight: 600 }}>{section.title}</span>
                </div>
                {sectionRemaining > 0 && (
                  <span
                    style={{
                      background: 'var(--color-warning-light)',
                      color: 'var(--color-warning)',
                      padding: '2px 8px',
                      borderRadius: 'var(--radius-full)',
                      fontSize: 'var(--text-xs)',
                      fontWeight: 600,
                    }}
                  >
                    {sectionRemaining}
                  </span>
                )}
              </button>

              {/* Section items */}
              {!isCollapsed && (
                <div id={`section-${section.id}`} style={{ padding: '0 var(--space-4) var(--space-3)' }}>
                  {section.items.map((item) => {
                    const isChecked = item.state === 'done' || item.resolved;
                    return (
                      <div
                        key={item.id}
                        style={{
                          display: 'flex',
                          gap: 'var(--space-3)',
                          padding: 'var(--space-2) 0',
                          borderBottom: '1px solid var(--color-bg-muted)',
                        }}
                      >
                        {/* Checkbox */}
                        <label
                          style={{
                            display: 'flex',
                            alignItems: 'start',
                            gap: 'var(--space-2)',
                            flex: 1,
                            cursor: 'pointer',
                          }}
                        >
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={(e) => handleCheck(item, e.target.checked)}
                            style={{
                              marginTop: '2px',
                              width: '18px',
                              height: '18px',
                              cursor: 'pointer',
                              accentColor: 'var(--color-primary)',
                            }}
                          />
                          <div style={{ flex: 1 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                              <span
                                style={{
                                  fontSize: 'var(--text-sm)',
                                  fontWeight: 500,
                                  textDecoration: isChecked ? 'line-through' : 'none',
                                  color: isChecked ? 'var(--color-text-muted)' : 'var(--color-text)',
                                }}
                              >
                                {item.title || item.message}
                              </span>
                              {/* Severity indicator */}
                              <div
                                aria-label={`Priorita: ${item.severity}`}
                                style={{
                                  width: '6px',
                                  height: '6px',
                                  borderRadius: '50%',
                                  background: severityColors[item.severity],
                                }}
                              />
                            </div>
                          </div>
                        </label>

                        {/* Actions */}
                        {item.actions && item.actions.length > 0 && !isChecked && (
                          <div style={{ display: 'flex', gap: 'var(--space-1)' }}>
                            {item.actions.map((action) => (
                              <button
                                key={action.id}
                                onClick={() => onAction?.(action.intent, action.target)}
                                style={{
                                  padding: '4px 8px',
                                  fontSize: 'var(--text-xs)',
                                  background: 'var(--color-primary)',
                                  color: 'var(--color-text-inverse)',
                                  border: 'none',
                                  borderRadius: 'var(--radius-sm)',
                                  cursor: 'pointer',
                                  fontWeight: 500,
                                  whiteSpace: 'nowrap',
                                }}
                              >
                                {action.label}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Live region for screen readers */}
      <div role="status" aria-live="polite" aria-atomic="true" style={{ position: 'absolute', left: '-10000px' }} />
    </div>
  );
}
