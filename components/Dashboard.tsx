'use client';

import { useState } from 'react';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { AppState, Task, KanbanState, ColumnId, Priority, DEFAULT_LABELS } from '@/types';
import KanbanBoard from './kanban/KanbanBoard';
import Inbox from './inbox/Inbox';
import NotesArea from './notes/NotesArea';
import styles from './Dashboard.module.css';

const initialState: AppState = {
  kanban: {
    todo: [],
    inProgress: [],
    complete: [],
  },
  todos: [],
  notes: '',
  labels: DEFAULT_LABELS,
};

export default function Dashboard() {
  const [state, setState] = useLocalStorage<AppState>('project-board-v3', initialState);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const updateKanban = (kanban: KanbanState) => {
    setState(prev => ({ ...prev, kanban }));
  };

  const addTask = (columnId: ColumnId, title: string, priority: Priority = 'none') => {
    const newTask: Task = {
      id: crypto.randomUUID(),
      title,
      priority,
      labels: [],
      createdAt: Date.now(),
    };
    setState(prev => ({
      ...prev,
      kanban: {
        ...prev.kanban,
        [columnId]: [...prev.kanban[columnId], newTask],
      },
    }));
  };

  const addInboxTask = (title: string, priority: Priority = 'none') => {
    const newTask: Task = {
      id: crypto.randomUUID(),
      title,
      priority,
      labels: [],
      createdAt: Date.now(),
    };
    setState(prev => ({
      ...prev,
      todos: [...prev.todos, newTask],
    }));
  };

  const updateInboxTask = (taskId: string, updates: Partial<Task>) => {
    setState(prev => ({
      ...prev,
      todos: prev.todos.map(task =>
        task.id === taskId ? { ...task, ...updates } : task
      ),
    }));
  };

  const deleteInboxTask = (taskId: string) => {
    setState(prev => ({
      ...prev,
      todos: prev.todos.filter(task => task.id !== taskId),
    }));
  };

  const moveInboxToKanban = (taskId: string, columnId: ColumnId) => {
    setState(prev => {
      const task = prev.todos.find(t => t.id === taskId);
      if (!task) return prev;
      return {
        ...prev,
        todos: prev.todos.filter(t => t.id !== taskId),
        kanban: {
          ...prev.kanban,
          [columnId]: [...prev.kanban[columnId], task],
        },
      };
    });
  };

  const updateTask = (columnId: ColumnId, taskId: string, updates: Partial<Task>) => {
    setState(prev => ({
      ...prev,
      kanban: {
        ...prev.kanban,
        [columnId]: prev.kanban[columnId].map(task =>
          task.id === taskId ? { ...task, ...updates } : task
        ),
      },
    }));
  };

  const deleteTask = (columnId: ColumnId, taskId: string) => {
    setState(prev => ({
      ...prev,
      kanban: {
        ...prev.kanban,
        [columnId]: prev.kanban[columnId].filter(task => task.id !== taskId),
      },
    }));
  };

  const updateNotes = (notes: string) => {
    setState(prev => ({ ...prev, notes }));
  };

  return (
    <div className={styles.dashboard}>
      <header className={styles.header}>
        <div className={styles.headerLeft}>
          <button
            className={styles.toggleBtn}
            onClick={() => setSidebarOpen(!sidebarOpen)}
            title={sidebarOpen ? 'Hide sidebar' : 'Show sidebar'}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="3" width="18" height="18" rx="2" />
              <line x1="9" y1="3" x2="9" y2="21" />
            </svg>
          </button>
          <h1>Project Board</h1>
        </div>
      </header>
      <main className={styles.main}>
        <aside className={`${styles.sidebar} ${sidebarOpen ? styles.open : styles.closed}`}>
          <div className={styles.inboxSection}>
            <Inbox
              tasks={state.todos as Task[]}
              onAdd={addInboxTask}
              onUpdate={updateInboxTask}
              onDelete={deleteInboxTask}
              onMoveToKanban={moveInboxToKanban}
            />
          </div>
          <div className={styles.notesSection}>
            <NotesArea
              notes={state.notes}
              onChange={updateNotes}
            />
          </div>
        </aside>
        <section className={styles.kanbanSection}>
          <KanbanBoard
            kanban={state.kanban}
            labels={state.labels}
            onKanbanChange={updateKanban}
            onAddTask={addTask}
            onUpdateTask={updateTask}
            onDeleteTask={deleteTask}
          />
        </section>
      </main>
    </div>
  );
}
