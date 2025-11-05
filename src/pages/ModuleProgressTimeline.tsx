/**
 * Module Progress Timeline - Obrazovka A
 * Podle handoff §4
 */

import { useState, useEffect } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { useStore } from '../store/useStore';
import { SegmentedTimeline } from '../components/SegmentedTimeline';
import { VerticalStepper } from '../components/VerticalStepper';
import { TaskCard } from '../components/TaskCard';
import { TimelinePlan } from '../components/TimelinePlan';
import { ProgressRect } from '../components/ProgressRect';
import { t } from '../i18n/cs-CZ';

export function ModuleProgressTimeline() {
  // Get moduleId from URL params
  const { moduleId } = useParams<{ moduleId: string }>();
  const [searchParams] = useSearchParams();

  const module = useStore((state) => state.getModule(moduleId!));
  const setTaskDone = useStore((state) => state.setTaskDone);
  const timelines = useStore((state) => state.timelines[moduleId!]);
  const steps = useStore((state) => state.steps);
  const openTask = useStore((state) => state.openTask);
  const getModuleTasks = useStore((state) => state.getModuleTasks);
  const getModuleEvents = useStore((state) => state.getModuleEvents);
  const recomputeModuleProgressExact = useStore((state) => state.recomputeModuleProgressExact);

  const [expandedTasks, setExpandedTasks] = useState<Set<string>>(new Set(['t-intro']));

  // Get tasks and events from store
  const tasks = moduleId ? getModuleTasks(moduleId) : [];
  const events = moduleId ? getModuleEvents(moduleId) : [];

  // Recompute module progress on mount
  useEffect(() => {
    if (moduleId) {
      recomputeModuleProgressExact(moduleId);
    }
  }, [moduleId, recomputeModuleProgressExact]);

  // Deep-linking: handle task query parameter
  useEffect(() => {
    const taskId = searchParams.get('task');
    if (taskId && moduleId) {
      openTask(moduleId, taskId);
      setExpandedTasks((prev) => new Set(prev).add(taskId));
    }
  }, [searchParams, moduleId, openTask]);

  if (!module || !moduleId) {
    return (
      <div style={{ padding: 'var(--space-6)', textAlign: 'center' }}>
        <p style={{ color: 'var(--color-text-muted)' }}>Modul nenalezen</p>
      </div>
    );
  }

  const handleSegmentClick = (id: string) => {
    // Najít task podle segment ID a expandovat jeho kartu
    const task = module.tasks.find((tid) => tid === id);
    if (task) {
      setExpandedTasks((prev) => {
        const next = new Set(prev);
        if (next.has(task)) {
          next.delete(task);
        } else {
          next.add(task);
        }
        return next;
      });
      // Scroll to task
      const element = document.getElementById(`task-${id}`);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  };

  const handleStepClick = (stepId: string) => {
    // Scroll to corresponding task card
    const element = document.getElementById(`task-${stepId}`);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setExpandedTasks((prev) => new Set(prev).add(stepId));
    }
  };

  return (
    <div style={{ padding: 'var(--space-6)', maxWidth: '1400px', margin: '0 auto' }}>
      {/* Header */}
      <header style={{ marginBottom: 'var(--space-6)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: 'var(--space-2)', gap: 'var(--space-6)' }}>
          <div style={{ flex: 1 }}>
            <h1 style={{ fontSize: 'var(--text-2xl)', fontWeight: 700, margin: 0, marginBottom: 'var(--space-1)' }}>
              {module.title}
            </h1>
            {module.description && (
              <p style={{ fontSize: 'var(--text-base)', color: 'var(--color-text-muted)', margin: 0 }}>
                {module.description}
              </p>
            )}
          </div>
          <div style={{ minWidth: '240px' }}>
            <ProgressRect
              value={module.progress_pct}
              done={tasks.filter((t) => t.state === 'done').length}
              total={tasks.length}
            />
          </div>
        </div>
        {module.start_date && module.end_date && (
          <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-muted)', margin: 0 }}>
            {module.start_date} – {module.end_date}
          </p>
        )}
      </header>

      {/* Main content - 3 columns: Stepper | Timeline & Tasks | (empty) */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '240px 1fr',
          gap: 'var(--space-6)',
          alignItems: 'start',
        }}
      >
        {/* Left column - Stepper (fixní) */}
        <aside
          style={{
            position: 'sticky',
            top: 'calc(60px + var(--space-6))',
          }}
        >
          <div
            style={{
              background: 'var(--color-surface)',
              border: '1px solid var(--color-border)',
              borderRadius: 'var(--radius-md)',
              padding: 'var(--space-4)',
            }}
          >
            <h3
              style={{
                fontSize: 'var(--text-lg)',
                fontWeight: 600,
                marginBottom: 'var(--space-4)',
                margin: 0,
              }}
            >
              {t('stepper.title')}
            </h3>
            <VerticalStepper
              steps={steps}
              onStepClick={handleStepClick}
            />
          </div>
        </aside>

        {/* Center/Right - Timeline & Tasks */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
          {/* Timeline area */}
          {timelines && (
            <section>
              <h2
                style={{
                  fontSize: 'var(--text-xl)',
                  fontWeight: 600,
                  marginBottom: 'var(--space-4)',
                }}
              >
                Časové osy
              </h2>

              {/* Plan badge */}
              <TimelinePlan
                totalTasks={tasks.length}
                totalWeeks={timelines.time.segments.length}
              />

              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
                <SegmentedTimeline
                  model={timelines.time}
                  ariaLabel={t('timeline.weeks.label')}
                />
                <SegmentedTimeline
                  model={timelines.tasks}
                  onSegmentClick={handleSegmentClick}
                  ariaLabel={t('timeline.tasks.label')}
                />
              </div>
            </section>
          )}

          {/* Task Cards */}
          <section>
            <h2
              style={{
                fontSize: 'var(--text-xl)',
                fontWeight: 600,
                marginBottom: 'var(--space-4)',
              }}
            >
              Úkoly ({tasks.length})
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
              {tasks.map((task) => (
                <div key={task.id} id={`task-${task.id}`} tabIndex={-1}>
                  <TaskCard
                    task={task}
                    isExpanded={expandedTasks.has(task.id)}
                    onToggleExpand={() => {
                      setExpandedTasks((prev) => {
                        const next = new Set(prev);
                        if (next.has(task.id)) {
                          next.delete(task.id);
                        } else {
                          next.add(task.id);
                        }
                        return next;
                      });
                    }}
                    onComplete={(taskId, done) => setTaskDone(taskId, done)}
                  />
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
