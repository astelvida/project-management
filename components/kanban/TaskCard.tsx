'use client';

import { useState } from 'react';
import { useSortable } from '@dnd-kit/react/sortable';
import { Task, Label, ColumnId, Priority, PRIORITY_CONFIG } from '@/types';
import styles from './TaskCard.module.css';

interface TaskCardProps {
  task: Task;
  index: number;
  column: ColumnId;
  labels: Label[];
  onUpdate: (updates: Partial<Task>) => void;
  onDelete: () => void;
}

const PRIORITIES: Priority[] = ['high', 'medium', 'low', 'none'];

export default function TaskCard({ task, index, column, labels, onUpdate, onDelete }: TaskCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(task.title);

  const { ref, isDragging } = useSortable({
    id: task.id,
    index,
    type: 'task',
    accept: 'task',
    group: column,
    data: { column, index },
  });

  const priorityColor = PRIORITY_CONFIG[task.priority].color;
  const hasPriority = task.priority !== 'none';

  const handleSave = () => {
    if (editTitle.trim() && editTitle !== task.title) {
      onUpdate({ title: editTitle.trim() });
    } else {
      setEditTitle(task.title);
    }
    setIsEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSave();
    } else if (e.key === 'Escape') {
      setEditTitle(task.title);
      setIsEditing(false);
    }
  };

  return (
    <div
      ref={ref}
      className={`${styles.card} ${isDragging ? styles.dragging : ''} ${isEditing ? styles.editing : ''}`}
      style={{ '--priority-color': priorityColor } as React.CSSProperties}
    >
      {hasPriority && <div className={styles.priorityBar} />}

      <div className={styles.content}>
        {isEditing ? (
          <div className={styles.editMode}>
            <input
              type="text"
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              onKeyDown={handleKeyDown}
              className={styles.editInput}
              autoFocus
            />
            <div className={styles.editPriority}>
              {/* <span className={styles.priorityLabel}>Priority:</span> */}
              {PRIORITIES.map(p => (
                <button
                  key={p}
                  className={`${styles.priorityBtn} ${task.priority === p ? styles.active : ''}`}
                  onClick={() => onUpdate({ priority: p })}
                  style={{ '--p-color': PRIORITY_CONFIG[p].color } as React.CSSProperties}
                >
                  {p !== 'none' && <span className={styles.priorityDot} />}
                  {p === 'none' ? '—' : PRIORITY_CONFIG[p].label[0]}
                </button>
              ))}
            </div>
            <div className={styles.editActions}>
              <button onClick={handleSave} className={styles.saveBtn}>Save</button>
              <button onClick={() => { setEditTitle(task.title); setIsEditing(false); }} className={styles.cancelBtn}>Cancel</button>
            </div>
          </div>
        ) : (
          <>
            <span
              className={styles.title}
              onDoubleClick={() => setIsEditing(true)}
            >
              {task.title}
            </span>
            <div className={styles.actions}>
              <button
                className={styles.editBtn}
                onClick={() => setIsEditing(true)}
                title="Edit"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                  <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                </svg>
              </button>
              <button
                className={styles.deleteBtn}
                onClick={onDelete}
                title="Delete"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M18 6L6 18M6 6l12 12" />
                </svg>
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
