/**
 * Orbiso - TypeScript typy (library-agnostic)
 * Podle technické dokumentace v2 §4
 */

// ============================================================================
// CONTENT BLOCKS
// ============================================================================

export type BlockType = 'pdf' | 'video' | 'text' | 'image' | 'audio' | 'checklist' | 'link' | 'embed' | 'note';

export interface ContentBlockBase {
  id: string;
  type: BlockType;
  title?: string;
  created_by: string;
  created_at: string; // ISO
  updated_at: string; // ISO
  meta?: Record<string, any>;
}

export interface PdfBlock extends ContentBlockBase {
  type: 'pdf';
  url: string;
  pages?: number;
}

export interface VideoBlock extends ContentBlockBase {
  type: 'video';
  url: string;
  duration_s?: number;
  transcript_url?: string;
}

export interface TextBlock extends ContentBlockBase {
  type: 'text';
  content_md: string; // markdown
}

export interface ImageBlock extends ContentBlockBase {
  type: 'image';
  url: string;
  alt?: string;
}

export interface AudioBlock extends ContentBlockBase {
  type: 'audio';
  url: string;
  duration_s?: number;
}

export interface ChecklistBlock extends ContentBlockBase {
  type: 'checklist';
  items: { id: string; label: string; done: boolean }[];
}

export interface LinkBlock extends ContentBlockBase {
  type: 'link';
  href: string;
}

export interface EmbedBlock extends ContentBlockBase {
  type: 'embed';
  provider: 'youtube' | 'vimeo' | 'figma' | 'loom' | 'other';
  src: string;
}

export interface NoteBlock extends ContentBlockBase {
  type: 'note';
  note: string;
}

export type AnyBlock =
  | PdfBlock
  | VideoBlock
  | TextBlock
  | ImageBlock
  | AudioBlock
  | ChecklistBlock
  | LinkBlock
  | EmbedBlock
  | NoteBlock;

// ============================================================================
// REQUIRED BLOCK SLOTS
// ============================================================================

export interface RequiredBlockSlot {
  id: string;
  type: BlockType;
  label: string;
  is_required: boolean;
  satisfied_by: string[]; // ContentBlock IDs
}

// ============================================================================
// TASKS
// ============================================================================

export type TaskState = 'todo' | 'planned' | 'in_progress' | 'done' | 'blocked';
export type TaskStatus = 'waiting' | 'in_progress' | 'ready_to_publish' | 'published';

export interface Task {
  id: string;
  module_id: string;
  title: string;
  description?: string;
  state: TaskState;
  required_slots: RequiredBlockSlot[];
  blocks: AnyBlock[];
  progress_pct: number; // cache
  action_items: ActionItem[];
  published_at?: string;
  activity_log: ActivityEvent[];
  created_at: string;
  updated_at: string;
}

// ============================================================================
// ACTION ITEMS
// ============================================================================

export type ActionItemKind =
  | 'missing_block'
  | 'invalid_block'
  | 'stale_block'
  | 'qa_check'
  | 'meta_missing';

export type ActionSeverity = 'info' | 'warning' | 'error';
export type ActionState = 'todo' | 'in_progress' | 'done' | 'blocked';

export interface ActionItem {
  id: string;
  kind: ActionItemKind;
  title?: string; // Short title for display
  message: string; // Full message/description
  severity: ActionSeverity;
  state?: ActionState;
  blockId?: string;
  slotId?: string;
  relatedId?: string;
  due?: string;
  created_at: string;
  resolved: boolean;
  actions?: {
    id: string;
    label: string;
    intent: 'open' | 'fix' | 'navigate';
    target?: string;
  }[];
}

export interface ActionSection {
  id: string;
  title: string;
  items: ActionItem[];
  collapsed?: boolean;
}

// ============================================================================
// TIMELINE
// ============================================================================

export type TimelineState = 'empty' | 'planned' | 'in_progress' | 'done' | 'late' | 'blocked';
export type TimelineKind = 'intro' | 'record' | 'review' | 'publish' | 'custom';

export interface TimelineMilestone {
  id: string;
  label: string;
  date: string; // ISO
  type: 'start' | 'end' | 'checkpoint';
}

export interface TimelineSegment {
  id: string;
  module_id?: string;
  task_id?: string;
  label?: string;
  kind?: TimelineKind;
  start: string; // ISO
  end: string; // ISO
  state: TimelineState;
  value?: number;
  meta?: Record<string, any>;
}

export interface SegmentedTimelineModel {
  id: string;
  granularity: 'week' | 'day' | 'task';
  start: string; // ISO
  end: string; // ISO
  segments: TimelineSegment[];
  milestones?: TimelineMilestone[];
}

// ============================================================================
// MODULE
// ============================================================================

export interface Module {
  id: string;
  title: string;
  description?: string;
  owner_id?: string;
  start_date?: string; // ISO
  end_date?: string; // ISO
  progress_pct: number;
  tasks: string[]; // Task IDs
  timeline: TimelineSegment[];
}

// ============================================================================
// STEPPER
// ============================================================================

export type StepState = 'todo' | 'done' | 'current' | 'blocked';

export interface Step {
  id: string;
  label: string;
  state: StepState;
}

// ============================================================================
// ACTIVITY
// ============================================================================

export type ActivityWhat =
  | 'task_created'
  | 'task_updated'
  | 'task_published'
  | 'slot_added'
  | 'slot_satisfied'
  | 'slot_cleared'
  | 'file_upload_started'
  | 'file_upload_completed'
  | 'file_upload_failed'
  | 'block_added'
  | 'block_removed'
  | 'content_added'
  | 'action_item_created'
  | 'action_item_resolved'
  | 'progress_recomputed'
  | 'module_progress_recomputed';

export interface ActivityEvent {
  id: string;
  at: string; // ISO
  who: string;
  module_id?: string;
  task_id?: string;
  what: ActivityWhat;
  details?: Record<string, any>;
}

// ============================================================================
// USER
// ============================================================================

export interface User {
  id: string;
  name: string;
  email: string;
  avatar_url?: string;
}

// ============================================================================
// KPI (Dashboard)
// ============================================================================

export type KPIKey =
  | 'introPack'
  | 'thoughtRecord'
  | 'relaxation'
  | 'restructuring'
  | 'homework'
  | 'publishReadiness';

export type KPIFormula = 'slotsCompletion' | 'checklistCompletion' | 'pdfPrepared' | 'gatePassRate';

export interface KPIBinding {
  cardKey: KPIKey;
  moduleId: string;
  taskId?: string;
  taskTag?: string;
  slotFilter?: { type?: BlockType; requiredOnly?: boolean };
  checklistFilter?: { includeOptional?: boolean };
  gates?: { type: ActionItemKind }[];
  formula: KPIFormula;
}

export interface KPICardData {
  key: KPIKey;
  label: string;
  value: number; // percentage 0-100
  caption: string;
}

// ============================================================================
// TIERED METER
// ============================================================================

export interface Tier {
  id: string;
  label: string;
  min: number;
  max: number;
}

export interface TieredMeterModel {
  value: number;
  tiers: Tier[];
  caption?: string;
}

// ============================================================================
// STORE STATE
// ============================================================================

export interface Entities {
  users: Record<string, User>;
  tasks: Record<string, Task>;
  modules: Record<string, Module>;
}

export interface AppState {
  entities: Entities;
  events: ActivityEvent[];
  timelines: Record<string, { time: SegmentedTimelineModel; tasks: SegmentedTimelineModel }>;
  steps: Step[];
  ui: {
    activeModuleId?: string;
    activeTaskId?: string;
  };
}
