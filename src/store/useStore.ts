/**
 * Orbiso - Zustand Store (library-agnostic state management)
 * Podle dokumentace §11
 */

import { create } from 'zustand';
import type {
  AppState,
  Task,
  Module,
  ActivityEvent,
  AnyBlock,
  ActionItem,
  KPICardData,
  KPIBinding,
  TimelineState,
  SegmentedTimelineModel,
  StepState,
} from '../types';
import { users, modules, tasks, activity, timelines, steps } from '../data/seed';
import { announce } from '../components/AriaLive';

interface StoreActions {
  // Task operations
  getTask: (id: string) => Task | undefined;
  getModuleTasks: (moduleId: string) => Task[];
  updateTaskState: (taskId: string, done: boolean) => void;
  uploadToSlot: (taskId: string, slotId: string, file: File) => Promise<void>;
  recomputeTask: (taskId: string) => void;

  // NEW: setTaskDone - s auto-state logikou (podle spec §3.6)
  setTaskDone: (taskId: string, done: boolean) => void;

  // NEW: onFileUploaded - automatický přechod na in_progress
  onFileUploaded: (taskId: string) => void;

  // NEW: onContentAdded - přidání obsahu triggers auto-state (DEV-CHANGE-REQUEST)
  onContentAdded: (taskId: string, block: AnyBlock) => void;

  // Module operations
  getModule: (id: string) => Module | undefined;
  getModuleEvents: (moduleId: string) => ActivityEvent[];
  recomputeModule: (moduleId: string) => void;
  recomputeModuleProgressExact: (moduleId: string) => void;

  // NEW: Timeline operations
  recomputeWeeklySegments: (moduleId: string) => void;
  openTask: (moduleId: string, taskId: string) => void;

  // Activity
  addActivity: (event: Omit<ActivityEvent, 'id' | 'at'>) => void;

  // UI
  setActiveModule: (moduleId: string) => void;
  setActiveTask: (taskId: string) => void;

  // KPI (Dashboard)
  computeKPIs: (bindings: KPIBinding[]) => KPICardData[];
}

type Store = AppState & StoreActions;

// Helper: normalize array to record
function normalize<T extends { id: string }>(items: T[]): Record<string, T> {
  return items.reduce(
    (acc, item) => {
      acc[item.id] = item;
      return acc;
    },
    {} as Record<string, T>,
  );
}

// Helper: compute auto-state (podle spec §3.6 + DEV-CHANGE-REQUEST)
function computeAutoState(task: Task): 'planned' | 'in_progress' | 'done' {
  // If done → stays done
  if (task.state === 'done') {
    return 'done';
  }

  // Has blocks? → in_progress
  const hasBlocks = (task.blocks?.length ?? 0) > 0;

  // Has checklist with at least one done item? → in_progress
  const hasChecklistDone = task.blocks?.some(
    (b) => b.type === 'checklist' && b.items?.some((i) => i.done)
  ) ?? false;

  // Has satisfied slots? → in_progress
  const hasSatisfiedSlots = task.required_slots.some((slot) => slot.satisfied_by.length > 0);

  if (hasBlocks || hasChecklistDone || hasSatisfiedSlots) {
    return 'in_progress';
  }

  // No content → planned
  return 'planned';
}

export const useStore = create<Store>((set, get) => ({
  // Initial state
  entities: {
    users: normalize(users),
    tasks: normalize(tasks),
    modules: normalize(modules),
  },
  events: activity,
  timelines: timelines,
  steps: steps,
  ui: {
    activeModuleId: 'kbt1',
    activeTaskId: undefined,
  },

  // === TASK OPERATIONS ===

  getTask: (id) => {
    return get().entities.tasks[id];
  },

  getModuleTasks: (moduleId) => {
    const state = get();
    const module = state.entities.modules[moduleId];
    if (!module) return [];
    return module.tasks.map(id => state.entities.tasks[id]).filter((t): t is Task => Boolean(t));
  },

  updateTaskState: (taskId, done) => {
    const state = get();
    const task = state.entities.tasks[taskId];
    if (!task) return;

    // Update task state
    const newState = done ? 'done' : 'in_progress';
    const updatedTask: Task = {
      ...task,
      state: newState,
      updated_at: new Date().toISOString(),
    };

    // Update task timeline segment
    const module = state.entities.modules[task.module_id];
    if (module) {
      const updatedTimeline = module.timeline.map((seg) =>
        seg.task_id === taskId
          ? { ...seg, state: (done ? 'done' : 'in_progress') as TimelineState }
          : seg,
      );

      set({
        entities: {
          ...state.entities,
          tasks: { ...state.entities.tasks, [taskId]: updatedTask },
          modules: {
            ...state.entities.modules,
            [task.module_id]: { ...module, timeline: updatedTimeline },
          },
        },
      });
    } else {
      set({
        entities: {
          ...state.entities,
          tasks: { ...state.entities.tasks, [taskId]: updatedTask },
        },
      });
    }

    // Recompute module progress
    get().recomputeModule(task.module_id);

    // Add activity event
    get().addActivity({
      who: 'u-eliska',
      task_id: taskId,
      module_id: task.module_id,
      what: done ? 'task_updated' : 'task_updated',
      details: { state: newState },
    });
  },

  uploadToSlot: async (taskId, slotId, file) => {
    const state = get();
    const task = state.entities.tasks[taskId];
    if (!task) return;

    // Emit upload started
    get().addActivity({
      who: 'u-eliska',
      task_id: taskId,
      module_id: task.module_id,
      what: 'file_upload_started',
      details: { filename: file.name, size: file.size },
    });

    // Simulate upload delay
    await new Promise((resolve) => setTimeout(resolve, 500));

    // Create content block
    const blockId = `block-${Date.now()}`;
    const block: AnyBlock = {
      id: blockId,
      type: 'pdf', // In real app, detect from file.type
      title: file.name,
      url: URL.createObjectURL(file), // Mock URL
      created_by: 'u-eliska',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    // Link block to slot
    const updatedSlots = task.required_slots.map((slot) =>
      slot.id === slotId ? { ...slot, satisfied_by: [...slot.satisfied_by, blockId] } : slot,
    );

    const updatedTask: Task = {
      ...task,
      required_slots: updatedSlots,
      blocks: [...task.blocks, block],
      updated_at: new Date().toISOString(),
    };

    set({
      entities: {
        ...state.entities,
        tasks: { ...state.entities.tasks, [taskId]: updatedTask },
      },
    });

    // Recompute progress
    get().recomputeTask(taskId);

    // Trigger auto-state transition to in_progress
    get().onFileUploaded(taskId);

    // Emit upload completed
    get().addActivity({
      who: 'u-eliska',
      task_id: taskId,
      module_id: task.module_id,
      what: 'file_upload_completed',
      details: { filename: file.name, blockId },
    });
  },

  recomputeTask: (taskId) => {
    const state = get();
    const task = state.entities.tasks[taskId];
    if (!task) return;

    // Compute progress (§5.3)
    const totalRequired = task.required_slots.filter((s) => s.is_required).length;
    const satisfiedRequired = task.required_slots.filter(
      (s) => s.is_required && s.satisfied_by.length > 0,
    ).length;

    const progress_pct = totalRequired === 0 ? 100 : Math.round((satisfiedRequired / totalRequired) * 100);

    // Generate action items (§5.4)
    const action_items: ActionItem[] = task.required_slots
      .filter((s) => s.is_required && s.satisfied_by.length === 0)
      .map((s) => ({
        id: `auto-${taskId}-missing-${s.id}`,
        kind: 'missing_block' as const,
        message: `Doplnit ${s.type.toUpperCase()}: ${s.label}`,
        severity: 'warning' as const,
        state: 'todo' as const,
        slotId: s.id,
        created_at: new Date().toISOString(),
        resolved: false,
      }));

    const updatedTask: Task = {
      ...task,
      progress_pct,
      action_items,
      updated_at: new Date().toISOString(),
    };

    set({
      entities: {
        ...state.entities,
        tasks: { ...state.entities.tasks, [taskId]: updatedTask },
      },
    });

    // Recompute module
    get().recomputeModule(task.module_id);

    // Emit event
    get().addActivity({
      who: 'u-eliska',
      task_id: taskId,
      module_id: task.module_id,
      what: 'progress_recomputed',
      details: { progress_pct },
    });
  },

  // === MODULE OPERATIONS ===

  getModule: (id) => {
    return get().entities.modules[id];
  },

  getModuleEvents: (moduleId) => {
    return get().events.filter(e => e.module_id === moduleId);
  },

  recomputeModule: (moduleId) => {
    const state = get();
    const module = state.entities.modules[moduleId];
    if (!module) return;

    // Compute average progress from tasks (§5.3)
    const moduleTasks = module.tasks.map((tid) => state.entities.tasks[tid]).filter(Boolean);
    const avgProgress =
      moduleTasks.length === 0
        ? 0
        : Math.round(moduleTasks.reduce((sum, t) => sum + t.progress_pct, 0) / moduleTasks.length);

    const updatedModule: Module = {
      ...module,
      progress_pct: avgProgress,
    };

    set({
      entities: {
        ...state.entities,
        modules: { ...state.entities.modules, [moduleId]: updatedModule },
      },
    });

    // Emit event
    get().addActivity({
      who: 'u-eliska',
      module_id: moduleId,
      what: 'module_progress_recomputed',
      details: { progress_pct: avgProgress },
    });
  },

  // === ACTIVITY ===

  addActivity: (event) => {
    const newEvent: ActivityEvent = {
      ...event,
      id: `ev-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      at: new Date().toISOString(),
    };

    set((state) => ({
      events: [newEvent, ...state.events].slice(0, 50), // Keep last 50
    }));
  },

  // === UI ===

  setActiveModule: (moduleId) => {
    set((state) => ({
      ui: { ...state.ui, activeModuleId: moduleId },
    }));
  },

  setActiveTask: (taskId) => {
    set((state) => ({
      ui: { ...state.ui, activeTaskId: taskId },
    }));
  },

  // === KPI (Dashboard) ===

  computeKPIs: (bindings) => {
    const state = get();
    const kpiLabels: Record<string, string> = {
      introPack: 'Úvodní balíček',
      thoughtRecord: 'Záznam myšlenek',
      relaxation: 'Relaxace a dýchání',
      restructuring: 'Kognitivní restrukturalizace',
      homework: 'Domácí úkoly',
      publishReadiness: 'Publikace modulu',
    };

    return bindings.map((binding) => {
      const task = binding.taskId ? state.entities.tasks[binding.taskId] : undefined;
      if (!task) {
        return {
          key: binding.cardKey,
          label: kpiLabels[binding.cardKey] || binding.cardKey,
          value: 0,
          caption: 'Úkol nenalezen',
        };
      }

      let value = 0;
      let caption = '';

      if (binding.formula === 'slotsCompletion') {
        const slots = task.required_slots.filter(
          (s) =>
            (!binding.slotFilter?.requiredOnly || s.is_required) &&
            (!binding.slotFilter?.type || s.type === binding.slotFilter.type),
        );
        const satisfied = slots.filter((s) => s.satisfied_by.length > 0).length;
        value = slots.length === 0 ? 100 : Math.round((satisfied / slots.length) * 100);
        const remaining = slots.length - satisfied;
        caption = remaining === 0 ? 'Hotovo' : `Zbývá nahrát ${remaining} soubor(y)`;
      } else if (binding.formula === 'checklistCompletion') {
        const checklists = task.blocks.filter((b) => b.type === 'checklist');
        const allItems = checklists.flatMap((b) => (b.type === 'checklist' ? b.items : []));
        const doneItems = allItems.filter((i) => i.done).length;
        value = allItems.length === 0 ? 100 : Math.round((doneItems / allItems.length) * 100);
        const remaining = allItems.length - doneItems;
        caption = remaining === 0 ? 'Hotovo' : `Zbývá ${remaining} úkol(ů)`;
      } else if (binding.formula === 'pdfPrepared') {
        const slots = task.required_slots.filter((s) => s.type === 'pdf');
        const satisfied = slots.filter((s) => s.satisfied_by.length > 0).length;
        value = slots.length === 0 ? 100 : Math.round((satisfied / slots.length) * 100);
        caption = satisfied === slots.length ? 'Materiály jsou připraveny' : `Zbývá ${slots.length - satisfied} PDF`;
      } else if (binding.formula === 'gatePassRate') {
        const gates = task.action_items.filter((ai) =>
          binding.gates?.some((g) => g.type === ai.kind),
        );
        const passed = gates.filter((g) => g.resolved).length;
        value = gates.length === 0 ? 100 : Math.round((passed / gates.length) * 100);
        const remaining = gates.length - passed;
        caption =
          remaining === 0 ? 'Můžete publikovat' : `Po splnění ještě ${remaining} krok(ů) můžete publikovat`;
      }

      return {
        key: binding.cardKey,
        label: kpiLabels[binding.cardKey] || binding.cardKey,
        value,
        caption,
      };
    });
  },

  // === NEW: setTaskDone - s auto-state logikou (podle spec §3.6) ===
  setTaskDone: (taskId, done) => {
    const state = get();
    const task = state.entities.tasks[taskId];
    if (!task) return;

    // 1) Determine new state
    let newState: 'planned' | 'in_progress' | 'done';
    if (done) {
      // User marks as done → done
      newState = 'done';
    } else {
      // User unchecks → revert to auto-state
      const tempTask = { ...task, state: 'planned' as const }; // temporarily reset
      newState = computeAutoState(tempTask);
    }

    const updatedTask: Task = {
      ...task,
      state: newState,
      updated_at: new Date().toISOString(),
    };

    // 2) Task timeline segment
    const moduleTimelines = state.timelines[task.module_id];
    let updatedTimelines = { ...state.timelines };

    if (moduleTimelines) {
      const updatedTasksTimeline: SegmentedTimelineModel = {
        ...moduleTimelines.tasks,
        segments: moduleTimelines.tasks.segments.map((seg) =>
          seg.id === taskId ? { ...seg, state: newState } : seg
        ),
      };

      updatedTimelines = {
        ...state.timelines,
        [task.module_id]: {
          ...moduleTimelines,
          tasks: updatedTasksTimeline,
        },
      };
    }

    // 3) Weekly timeline recompute
    get().recomputeWeeklySegments(task.module_id);

    // 4) Stepper mirror (1:1 s tasks pořadím v modulu)
    const updatedSteps = state.steps.map((step) =>
      step.id === taskId
        ? { ...step, state: (newState === 'done' ? 'done' : 'current') as StepState }
        : step
    );

    // 5) Update state
    set({
      entities: {
        ...state.entities,
        tasks: { ...state.entities.tasks, [taskId]: updatedTask },
      },
      timelines: updatedTimelines,
      steps: updatedSteps,
    });

    // 6) Recompute module & dashboard KPIs
    get().recomputeTask(taskId);
    get().recomputeModuleProgressExact(task.module_id);

    // 7) Activity + A11y oznámení
    get().addActivity({
      who: 'u-eliska',
      task_id: taskId,
      module_id: task.module_id,
      what: 'task_updated',
      details: { state: newState, completed: done },
    });

    // A11y announce via global aria-live region
    announce(
      `Úkol "${task.title}" byl ${done ? 'označen jako hotový' : 'vrácen do stavu ' + (newState === 'in_progress' ? 'rozpracovaný' : 'plánovaný')}.`
    );
  },

  // === NEW: recomputeWeeklySegments ===
  recomputeWeeklySegments: (moduleId) => {
    const state = get();
    const moduleTimelines = state.timelines[moduleId];
    if (!moduleTimelines) return;

    const moduleTasks = get().getModuleTasks(moduleId);

    // DEMO MODE: Weekly timeline shows only 'planned' or 'in_progress' (never 'done' or 'late')
    const updatedWeekSegments = moduleTimelines.time.segments.map((weekSeg) => {
      const tasksInWeek = moduleTasks.filter(
        (t) => {
          const taskSeg = moduleTimelines.tasks.segments.find((s) => s.id === t.id);
          if (!taskSeg) return false;
          // Check if task overlaps with week
          return taskSeg.start >= weekSeg.start && taskSeg.end <= weekSeg.end;
        }
      );

      if (tasksInWeek.length === 0) return { ...weekSeg, state: 'planned' as const };

      // Week is 'in_progress' if any task is in_progress or done
      const anyActive = tasksInWeek.some((t) => t.state === 'in_progress' || t.state === 'done');

      const newState: TimelineState = anyActive ? 'in_progress' : 'planned';

      return { ...weekSeg, state: newState };
    });

    set({
      timelines: {
        ...state.timelines,
        [moduleId]: {
          ...moduleTimelines,
          time: {
            ...moduleTimelines.time,
            segments: updatedWeekSegments,
          },
        },
      },
    });
  },

  // === NEW: openTask ===
  openTask: (moduleId, taskId) => {
    get().setActiveModule(moduleId);
    get().setActiveTask(taskId);

    // Scroll to task card and focus
    setTimeout(() => {
      const element = document.getElementById(`task-${taskId}`);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'start' });
        element.focus();
      }
    }, 100);

    // Update document title
    const state = get();
    const task = state.entities.tasks[taskId];
    const module = state.entities.modules[moduleId];
    if (task && module) {
      document.title = `${module.title} – ${task.title}`;
    }
  },

  // === NEW: onFileUploaded - automatický přechod na in_progress ===
  onFileUploaded: (taskId) => {
    const state = get();
    const task = state.entities.tasks[taskId];
    if (!task) return;

    // Skip if already done
    if (task.state === 'done') return;

    // Transition to in_progress
    const newState = 'in_progress' as const;
    const updatedTask: Task = {
      ...task,
      state: newState,
      updated_at: new Date().toISOString(),
    };

    // Update timeline segment
    const moduleTimelines = state.timelines[task.module_id];
    let updatedTimelines = { ...state.timelines };

    if (moduleTimelines) {
      const updatedTasksTimeline: SegmentedTimelineModel = {
        ...moduleTimelines.tasks,
        segments: moduleTimelines.tasks.segments.map((seg) =>
          seg.id === taskId ? { ...seg, state: newState } : seg
        ),
      };

      updatedTimelines = {
        ...state.timelines,
        [task.module_id]: {
          ...moduleTimelines,
          tasks: updatedTasksTimeline,
        },
      };
    }

    // Update stepper
    const updatedSteps = state.steps.map((step) =>
      step.id === taskId
        ? { ...step, state: 'current' as StepState }
        : step
    );

    // Update state
    set({
      entities: {
        ...state.entities,
        tasks: { ...state.entities.tasks, [taskId]: updatedTask },
      },
      timelines: updatedTimelines,
      steps: updatedSteps,
    });

    // Recompute
    get().recomputeWeeklySegments(task.module_id);
    get().recomputeModuleProgressExact(task.module_id);

    // Activity
    get().addActivity({
      who: 'u-eliska',
      task_id: taskId,
      module_id: task.module_id,
      what: 'task_updated',
      details: { state: newState, auto_transition: true },
    });
  },

  // === NEW: recomputeModuleProgressExact - přesný výpočet (hotové/celkem) ===
  recomputeModuleProgressExact: (moduleId) => {
    const state = get();
    const module = state.entities.modules[moduleId];
    if (!module) return;

    // Get all tasks for module
    const moduleTasks = module.tasks.map((tid) => state.entities.tasks[tid]).filter(Boolean);

    // Count done tasks
    const doneTasks = moduleTasks.filter((t) => t.state === 'done').length;
    const totalTasks = moduleTasks.length;

    // Exact percentage: (done / total) × 100
    const progress_pct = totalTasks === 0 ? 0 : Math.round((doneTasks / totalTasks) * 100);

    const updatedModule: Module = {
      ...module,
      progress_pct,
    };

    set({
      entities: {
        ...state.entities,
        modules: { ...state.entities.modules, [moduleId]: updatedModule },
      },
    });

    // Emit event
    get().addActivity({
      who: 'u-eliska',
      module_id: moduleId,
      what: 'module_progress_recomputed',
      details: { progress_pct, done: doneTasks, total: totalTasks },
    });
  },

  // === NEW: onContentAdded - přidání obsahu (DEV-CHANGE-REQUEST) ===
  onContentAdded: (taskId, block) => {
    const state = get();
    const task = state.entities.tasks[taskId];
    if (!task) return;

    // Add block to task
    const updatedTask: Task = {
      ...task,
      blocks: [...(task.blocks || []), block],
      updated_at: new Date().toISOString(),
    };

    // If not done, transition to in_progress automatically
    if (updatedTask.state !== 'done') {
      updatedTask.state = 'in_progress';
    }

    set({
      entities: {
        ...state.entities,
        tasks: { ...state.entities.tasks, [taskId]: updatedTask },
      },
    });

    // Update timeline segment if not done
    if (task.state !== 'done') {
      const moduleTimelines = state.timelines[task.module_id];
      if (moduleTimelines) {
        const updatedTasksTimeline: SegmentedTimelineModel = {
          ...moduleTimelines.tasks,
          segments: moduleTimelines.tasks.segments.map((seg) =>
            seg.id === taskId ? { ...seg, state: 'in_progress' as const } : seg
          ),
        };

        set({
          timelines: {
            ...state.timelines,
            [task.module_id]: {
              ...moduleTimelines,
              tasks: updatedTasksTimeline,
            },
          },
        });
      }

      // Update stepper
      const updatedSteps = state.steps.map((step) =>
        step.id === taskId ? { ...step, state: 'current' as StepState } : step
      );

      set({ steps: updatedSteps });

      // Recompute weekly timeline
      get().recomputeWeeklySegments(task.module_id);
    }

    // Recompute task progress and module progress
    get().recomputeTask(taskId);
    get().recomputeModuleProgressExact(task.module_id);

    // Activity
    get().addActivity({
      who: 'u-eliska',
      task_id: taskId,
      module_id: task.module_id,
      what: 'content_added',
      details: { block_id: block.id, type: block.type },
    });
  },
}));
