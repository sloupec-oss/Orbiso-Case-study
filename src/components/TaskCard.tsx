/**
 * TaskCard - Karta úkolu s upload sloty
 * Podle dokumentace §21.4.1
 */

import { useRef, useState } from 'react';
import type { Task } from '../types';
import { t } from '../i18n/cs-CZ';
import { useStore } from '../store/useStore';
import { ConfirmDialog } from './ConfirmDialog';
import { TaskStatusBadge } from './TaskStatusBadge';

interface TaskCardProps {
  task: Task;
  isExpanded?: boolean;
  onToggleExpand?: () => void;
  onComplete?: (taskId: string, done: boolean) => void;
}

export function TaskCard({ task, isExpanded = false, onToggleExpand, onComplete }: TaskCardProps) {
  const [uploadingSlots, setUploadingSlots] = useState<Set<string>>(new Set());
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const fileInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const uploadToSlot = useStore((state) => state.uploadToSlot);

  const handleFileSelect = async (slotId: string, event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploadingSlots((prev) => new Set(prev).add(slotId));

    try {
      await uploadToSlot(task.id, slotId, file);
    } finally {
      setUploadingSlots((prev) => {
        const next = new Set(prev);
        next.delete(slotId);
        return next;
      });
    }

    // Reset input
    if (fileInputRefs.current[slotId]) {
      fileInputRefs.current[slotId]!.value = '';
    }
  };

  const [pendingChange, setPendingChange] = useState<boolean | null>(null);

  const handleCheckboxChange = (checked: boolean) => {
    // VŽDY zobrazit confirm dialog při jakékoli změně
    setPendingChange(checked);
    setShowConfirmDialog(true);
  };

  const handleConfirmChange = () => {
    setShowConfirmDialog(false);
    if (pendingChange !== null) {
      onComplete?.(task.id, pendingChange);
    }
    setPendingChange(null);
  };

  const handleCancelChange = () => {
    setShowConfirmDialog(false);
    setPendingChange(null);
    // Checkbox stays in current state (UI doesn't need update as state didn't change)
  };

  return (
    <div
      style={{
        background: 'var(--color-surface)',
        border: '1px solid var(--color-border)',
        borderRadius: 'var(--radius-md)',
        overflow: 'hidden',
      }}
    >
      {/* Header (collapsible) */}
      <button
        onClick={onToggleExpand}
        aria-expanded={isExpanded}
        style={{
          width: '100%',
          padding: 'var(--space-4)',
          background: 'transparent',
          border: 'none',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'start',
          cursor: onToggleExpand ? 'pointer' : 'default',
          textAlign: 'left',
          fontFamily: 'inherit',
        }}
      >
        <div style={{ flex: 1 }}>
          <h4 style={{ fontSize: 'var(--text-base)', fontWeight: 600, marginBottom: 'var(--space-1)', margin: 0 }}>
            {task.title}
          </h4>
          {task.description && (
            <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-muted)', margin: 0 }}>
              {task.description}
            </p>
          )}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
          <TaskStatusBadge state={task.state} />
          {onToggleExpand && (
            <span
              style={{
                transition: 'transform var(--transition-fast)',
                transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
                display: 'inline-block',
              }}
            >
              ▼
            </span>
          )}
        </div>
      </button>

      {/* Expanded content */}
      {isExpanded && (
        <div style={{ borderTop: '1px solid var(--color-border)', padding: 'var(--space-4)' }}>
          {/* Completion checkbox s plnou zelenou a checkmarkem (podle spec §3.4 + DEV-CHANGE-REQUEST) */}
          {onComplete && (
            <>
              <div
                style={{
                  marginBottom: 'var(--space-4)',
                  padding: 'var(--space-3)',
                  background: task.state === 'done' ? 'var(--color-success-light)' : 'var(--color-bg-muted)',
                  borderRadius: 'var(--radius-sm)',
                  border: `1px solid ${task.state === 'done' ? 'var(--color-success)' : 'var(--color-border)'}`,
                }}
              >
                <label
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 'var(--space-2)',
                    cursor: 'pointer',
                    fontSize: 'var(--text-sm)',
                    fontWeight: 500,
                  }}
                >
                  {/* Custom checkbox */}
                  <div
                    onClick={(e) => {
                      e.preventDefault();
                      handleCheckboxChange(task.state !== 'done');
                    }}
                    style={{
                      width: '20px',
                      height: '20px',
                      borderRadius: '4px',
                      border: task.state === 'done' ? 'none' : '2px solid var(--check-border)',
                      background: task.state === 'done' ? 'var(--check-done-bg)' : 'var(--color-surface)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      flexShrink: 0,
                      transition: 'all var(--transition-fast)',
                    }}
                    role="checkbox"
                    aria-checked={task.state === 'done'}
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleCheckboxChange(task.state !== 'done');
                      }
                    }}
                  >
                    {task.state === 'done' && (
                      <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                        <path
                          d="M11.667 3.5L5.25 9.917L2.333 7"
                          stroke="var(--check-icon)"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    )}
                  </div>
                  <span style={{ color: task.state === 'done' ? 'var(--color-success)' : 'var(--color-text)' }}>
                    {task.state === 'done' ? t('task.unmarkDone') : t('task.markDone')}
                  </span>
                </label>
              </div>

              {/* Confirm dialog for any state change */}
              <ConfirmDialog
                isOpen={showConfirmDialog}
                title={t('dialog.changeState.title')}
                message={t('dialog.changeState.desc')}
                onConfirm={handleConfirmChange}
                onCancel={handleCancelChange}
              />
            </>
          )}

          {/* Progress */}
          <div style={{ marginBottom: 'var(--space-4)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 'var(--space-1)' }}>
              <span style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-muted)' }}>Pokrok</span>
              <span style={{ fontSize: 'var(--text-sm)', fontWeight: 600 }}>{task.progress_pct}%</span>
            </div>
            <div
              style={{
                height: '6px',
                background: 'var(--color-bg-muted)',
                borderRadius: 'var(--radius-full)',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  height: '100%',
                  width: `${task.progress_pct}%`,
                  background: 'var(--color-success)',
                  transition: 'width var(--transition-base)',
                }}
              />
            </div>
          </div>

          {/* Add Content placeholder (DEV-CHANGE-REQUEST) */}
          <div style={{ marginBottom: 'var(--space-4)' }}>
            <details>
              <summary
                style={{
                  padding: 'var(--space-3)',
                  background: 'var(--color-bg-muted)',
                  border: '1px dashed var(--color-border)',
                  borderRadius: 'var(--radius-sm)',
                  cursor: 'pointer',
                  fontSize: 'var(--text-sm)',
                  fontWeight: 500,
                  color: 'var(--color-primary)',
                  listStyle: 'none',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 'var(--space-2)',
                }}
              >
                <span>{t('task.addContent')}</span>
              </summary>
              <div
                style={{
                  marginTop: 'var(--space-2)',
                  padding: 'var(--space-3)',
                  background: 'var(--color-surface)',
                  border: '1px solid var(--color-border)',
                  borderRadius: 'var(--radius-sm)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 'var(--space-2)',
                }}
              >
                <button
                  type="button"
                  disabled
                  style={{
                    padding: 'var(--space-2)',
                    textAlign: 'left',
                    background: 'transparent',
                    border: 'none',
                    cursor: 'not-allowed',
                    fontSize: 'var(--text-sm)',
                    color: 'var(--color-text-muted)',
                  }}
                >
                  {t('task.addContent.video')}
                </button>
                <button
                  type="button"
                  disabled
                  style={{
                    padding: 'var(--space-2)',
                    textAlign: 'left',
                    background: 'transparent',
                    border: 'none',
                    cursor: 'not-allowed',
                    fontSize: 'var(--text-sm)',
                    color: 'var(--color-text-muted)',
                  }}
                >
                  {t('task.addContent.pdf')}
                </button>
                <button
                  type="button"
                  disabled
                  style={{
                    padding: 'var(--space-2)',
                    textAlign: 'left',
                    background: 'transparent',
                    border: 'none',
                    cursor: 'not-allowed',
                    fontSize: 'var(--text-sm)',
                    color: 'var(--color-text-muted)',
                  }}
                >
                  {t('task.addContent.checklist')}
                </button>
                <button
                  type="button"
                  disabled
                  style={{
                    padding: 'var(--space-2)',
                    textAlign: 'left',
                    background: 'transparent',
                    border: 'none',
                    cursor: 'not-allowed',
                    fontSize: 'var(--text-sm)',
                    color: 'var(--color-text-muted)',
                  }}
                >
                  {t('task.addContent.link')}
                </button>
                <button
                  type="button"
                  disabled
                  style={{
                    padding: 'var(--space-2)',
                    textAlign: 'left',
                    background: 'transparent',
                    border: 'none',
                    cursor: 'not-allowed',
                    fontSize: 'var(--text-sm)',
                    color: 'var(--color-text-muted)',
                  }}
                >
                  {t('task.addContent.quiz')}
                </button>
                <button
                  type="button"
                  disabled
                  style={{
                    padding: 'var(--space-2)',
                    textAlign: 'left',
                    background: 'transparent',
                    border: 'none',
                    cursor: 'not-allowed',
                    fontSize: 'var(--text-sm)',
                    color: 'var(--color-text-muted)',
                  }}
                >
                  {t('task.addContent.form')}
                </button>
              </div>
            </details>
          </div>

          {/* Required slots */}
          {task.required_slots.length > 0 && (
            <div style={{ marginBottom: 'var(--space-4)' }}>
              <h5 style={{ fontSize: 'var(--text-sm)', fontWeight: 600, marginBottom: 'var(--space-2)' }}>
                Požadované soubory
              </h5>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
                {task.required_slots.map((slot) => {
                  const isSatisfied = slot.satisfied_by.length > 0;
                  const isUploading = uploadingSlots.has(slot.id);

                  return (
                    <div
                      key={slot.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 'var(--space-2)',
                        padding: 'var(--space-2)',
                        background: isSatisfied ? 'var(--color-success-light)' : 'var(--color-bg-muted)',
                        borderRadius: 'var(--radius-sm)',
                      }}
                    >
                      {/* Status icon */}
                      <div
                        style={{
                          width: '20px',
                          height: '20px',
                          borderRadius: '50%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          background: isSatisfied ? 'var(--color-success)' : 'var(--color-border)',
                          flexShrink: 0,
                        }}
                      >
                        {isSatisfied && (
                          <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                            <path
                              d="M10 3L4.5 8.5L2 6"
                              stroke="white"
                              strokeWidth="1.5"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        )}
                      </div>

                      {/* Label */}
                      <span
                        style={{
                          flex: 1,
                          fontSize: 'var(--text-sm)',
                          fontWeight: 500,
                          color: isSatisfied ? 'var(--color-success)' : 'var(--color-text)',
                        }}
                      >
                        {slot.label}
                        {slot.is_required && <span style={{ color: 'var(--color-danger)' }}> *</span>}
                      </span>

                      {/* Upload button */}
                      {!isSatisfied && (
                        <>
                          <input
                            ref={(el) => {
                              fileInputRefs.current[slot.id] = el;
                            }}
                            type="file"
                            accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                            onChange={(e) => handleFileSelect(slot.id, e)}
                            style={{ display: 'none' }}
                            id={`file-${slot.id}`}
                          />
                          <label htmlFor={`file-${slot.id}`}>
                            <button
                              type="button"
                              onClick={() => fileInputRefs.current[slot.id]?.click()}
                              disabled={isUploading}
                              style={{
                                padding: '6px 12px',
                                fontSize: 'var(--text-xs)',
                                background: isUploading ? 'var(--color-bg-muted)' : 'var(--color-primary)',
                                color: isUploading ? 'var(--color-text-muted)' : 'var(--color-text-inverse)',
                                border: 'none',
                                borderRadius: 'var(--radius-sm)',
                                cursor: isUploading ? 'not-allowed' : 'pointer',
                                fontWeight: 600,
                                whiteSpace: 'nowrap',
                              }}
                            >
                              {isUploading ? 'Nahrávám...' : t('task.upload')}
                            </button>
                          </label>
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
              <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)', marginTop: 'var(--space-2)' }}>
                {t('upload.accepted')}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
