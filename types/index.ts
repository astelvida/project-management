export type Priority = 'high' | 'medium' | 'low' | 'none';

export interface Label {
  id: string;
  name: string;
  color: string;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  priority: Priority;
  dueDate?: string; // ISO date string
  labels: string[]; // Label IDs
  createdAt: number;
}

export interface KanbanState {
  todo: Task[];
  inProgress: Task[];
  complete: Task[];
}

export type ColumnId = keyof KanbanState;

export interface TodoItem {
  id: string;
  text: string;
  completed: boolean;
}

export interface AppState {
  kanban: KanbanState;
  todos: Task[]; // Inbox tasks
  notes: string;
  labels: Label[];
}

export const COLUMN_TITLES: Record<ColumnId, string> = {
  todo: 'Todo',
  inProgress: 'In Progress',
  complete: 'Complete',
};

export const PRIORITY_CONFIG: Record<Priority, { label: string; color: string }> = {
  high: { label: 'High', color: '#e05252' },
  medium: { label: 'Medium', color: '#d4a24c' },
  low: { label: 'Low', color: '#6b9b6b' },
  none: { label: 'None', color: 'transparent' },
};

export const DEFAULT_LABELS: Label[] = [
  { id: 'bug', name: 'Bug', color: '#e05252' },
  { id: 'feature', name: 'Feature', color: '#7c6ee4' },
  { id: 'design', name: 'Design', color: '#e46eb5' },
  { id: 'docs', name: 'Docs', color: '#4ca6d4' },
  { id: 'refactor', name: 'Refactor', color: '#6b9b6b' },
];
