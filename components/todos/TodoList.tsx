'use client';

import { useState } from 'react';
import { Task, Priority, PRIORITY_CONFIG } from '@/types';
import styles from './TodoList.module.css';

interface TodoListProps {
  tasks: Task[];
  onAdd: (title: string, priority: Priority) => void;
  onUpdate: (taskId: string, updates: Partial<Task>) => void;
  onDelete: (taskId: string) => void;
  onMoveToInProgress: (taskId: string) => void;
}

const PRIORITIES: Priority[] = ['high', 'medium', 'low', 'none'];

export default function TodoList({ tasks, onAdd, onUpdate, onDelete, onMoveToInProgress }: TodoListProps) {
  const [newTitle, setNewTitle] = useState('');
  const [newPriority, setNewPriority] = useState<Priority>('none');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newTitle.trim()) {
      onAdd(newTitle.trim(), newPriority);
      setNewTitle('');
      setNewPriority('none');
    }
  };

  const startEdit = (task: Task) => {
    setEditingId(task.id);
    setEditTitle(task.title);
  };

  const saveEdit = (taskId: string) => {
    if (editTitle.trim()) {
      onUpdate(taskId, { title: editTitle.trim() });
    }
    setEditingId(null);
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h3>Todo</h3>
        <span className={styles.count}>{tasks.length}</span>
      </div>

      <form className={styles.form} onSubmit={handleSubmit}>
        <input
          type="text"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          placeholder="Add a task..."
          className={styles.input}
        />
        <div className={styles.formRow}>
          <div className={styles.priorityGroup}>
            {PRIORITIES.map(p => (
              <button
                key={p}
                type="button"
                className={`${styles.priorityBtn} ${newPriority === p ? styles.active : ''}`}
                onClick={() => setNewPriority(p)}
                style={{ '--priority-color': PRIORITY_CONFIG[p].color } as React.CSSProperties}
              >
                {p !== 'none' && <span className={styles.priorityDot} />}
                {p === 'none' ? '—' : PRIORITY_CONFIG[p].label[0]}
              </button>
            ))}
          </div>
          <button type="submit" className={styles.addBtn} disabled={!newTitle.trim()}>
            Add
          </button>
        </div>
      </form>

      <ul className={styles.list}>
        {tasks.length === 0 && (
          <li className={styles.empty}>No tasks yet</li>
        )}
        {tasks.map(task => (
          <li
            key={task.id}
            className={styles.item}
            style={{ '--priority-color': PRIORITY_CONFIG[task.priority].color } as React.CSSProperties}
          >
            {task.priority !== 'none' && <div className={styles.priorityBar} />}

            <div className={styles.itemContent}>
              {editingId === task.id ? (
                <div className={styles.editRow}>
                  <input
                    type="text"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') saveEdit(task.id);
                      if (e.key === 'Escape') setEditingId(null);
                    }}
                    className={styles.editInput}
                    autoFocus
                  />
                  <div className={styles.editPriority}>
                    {PRIORITIES.map(p => (
                      <button
                        key={p}
                        type="button"
                        className={`${styles.priorityBtn} ${task.priority === p ? styles.active : ''}`}
                        onClick={() => onUpdate(task.id, { priority: p })}
                        style={{ '--priority-color': PRIORITY_CONFIG[p].color } as React.CSSProperties}
                      >
                        {p !== 'none' && <span className={styles.priorityDot} />}
                        {p === 'none' ? '—' : PRIORITY_CONFIG[p].label[0]}
                      </button>
                    ))}
                  </div>
                  <div className={styles.editActions}>
                    <button onClick={() => saveEdit(task.id)} className={styles.saveBtn}>Save</button>
                    <button onClick={() => setEditingId(null)} className={styles.cancelBtn}>Cancel</button>
                  </div>
                </div>
              ) : (
                <>
                  <span className={styles.title} onDoubleClick={() => startEdit(task)}>
                    {task.title}
                  </span>
                  <div className={styles.actions}>
                    <button
                      className={styles.startBtn}
                      onClick={() => onMoveToInProgress(task.id)}
                      title="Move to In Progress"
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <polygon points="5 3 19 12 5 21 5 3" />
                      </svg>
                    </button>
                    <button
                      className={styles.editBtn}
                      onClick={() => startEdit(task)}
                      title="Edit"
                    >
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                      </svg>
                    </button>
                    <button
                      className={styles.deleteBtn}
                      onClick={() => onDelete(task.id)}
                      title="Delete"
                    >
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M18 6L6 18M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                </>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
