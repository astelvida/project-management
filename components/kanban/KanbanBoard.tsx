'use client';

import { useState } from 'react';
import { DragDropProvider } from '@dnd-kit/react';
import { KanbanState, Task, Label, ColumnId, Priority, COLUMN_TITLES, PRIORITY_CONFIG } from '@/types';
import Column from './Column';
import TaskCard from './TaskCard';
import styles from './KanbanBoard.module.css';

interface KanbanBoardProps {
  kanban: KanbanState;
  labels: Label[];
  onKanbanChange: (kanban: KanbanState) => void;
  onAddTask: (columnId: ColumnId, title: string, priority: Priority) => void;
  onUpdateTask: (columnId: ColumnId, taskId: string, updates: Partial<Task>) => void;
  onDeleteTask: (columnId: ColumnId, taskId: string) => void;
}

const COLUMNS: ColumnId[] = ['todo', 'inProgress', 'complete'];
const PRIORITIES: Priority[] = ['high', 'medium', 'low', 'none'];

export default function KanbanBoard({
  kanban,
  labels,
  onKanbanChange,
  onAddTask,
  onUpdateTask,
  onDeleteTask,
}: KanbanBoardProps) {
  const [newTaskColumn, setNewTaskColumn] = useState<ColumnId | null>(null);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskPriority, setNewTaskPriority] = useState<Priority>('none');
  const [filterPriority, setFilterPriority] = useState<Priority | 'all'>('all');

  const handleDragOver = (event: any) => {
    const { source, target } = event.operation;
    if (!source || !target) return;

    const sourceColumn = source.data.column as ColumnId;
    const targetColumn = (target.data.column || target.id) as ColumnId;

    if (!sourceColumn || !targetColumn) return;

    const sourceItems = [...kanban[sourceColumn]];
    const targetItems = sourceColumn === targetColumn ? sourceItems : [...kanban[targetColumn]];

    const sourceIndex = source.data.index as number;
    const targetIndex = target.data.index as number ?? targetItems.length;

    if (sourceColumn === targetColumn) {
      const [removed] = sourceItems.splice(sourceIndex, 1);
      sourceItems.splice(targetIndex, 0, removed);
      onKanbanChange({
        ...kanban,
        [sourceColumn]: sourceItems,
      });
    } else {
      const [removed] = sourceItems.splice(sourceIndex, 1);
      targetItems.splice(targetIndex, 0, removed);
      onKanbanChange({
        ...kanban,
        [sourceColumn]: sourceItems,
        [targetColumn]: targetItems,
      });
    }
  };

  const handleAddTask = (columnId: ColumnId) => {
    if (newTaskTitle.trim()) {
      onAddTask(columnId, newTaskTitle.trim(), newTaskPriority);
      setNewTaskTitle('');
      setNewTaskPriority('none');
      setNewTaskColumn(null);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent, columnId: ColumnId) => {
    if (e.key === 'Enter') {
      handleAddTask(columnId);
    } else if (e.key === 'Escape') {
      setNewTaskColumn(null);
      setNewTaskTitle('');
      setNewTaskPriority('none');
    }
  };

  const filterTasks = (tasks: Task[]) => {
    if (filterPriority === 'all') return tasks;
    return tasks.filter(task => task.priority === filterPriority);
  };

  const getFilteredCount = (tasks: Task[]) => {
    if (filterPriority === 'all') return tasks.length;
    return tasks.filter(task => task.priority === filterPriority).length;
  };

  return (
    <DragDropProvider onDragOver={handleDragOver}>
      <div className={styles.container}>
        <div className={styles.toolbar}>
          <span className={styles.filterLabel}>Filter:</span>
          <div className={styles.filterGroup}>
            <button
              className={`${styles.filterBtn} ${filterPriority === 'all' ? styles.active : ''}`}
              onClick={() => setFilterPriority('all')}
            >
              All
            </button>
            {PRIORITIES.filter(p => p !== 'none').map(p => (
              <button
                key={p}
                className={`${styles.filterBtn} ${filterPriority === p ? styles.active : ''}`}
                onClick={() => setFilterPriority(p)}
                style={{ '--priority-color': PRIORITY_CONFIG[p].color } as React.CSSProperties}
              >
                <span className={styles.filterDot} />
                {PRIORITY_CONFIG[p].label}
              </button>
            ))}
          </div>
        </div>

        <div className={styles.board}>
          {COLUMNS.map((columnId, columnIndex) => (
            <Column
              key={columnId}
              id={columnId}
              index={columnIndex}
              title={COLUMN_TITLES[columnId]}
              count={getFilteredCount(kanban[columnId])}
              onAddClick={() => setNewTaskColumn(columnId)}
            >
              {filterTasks(kanban[columnId]).map((task, index) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  index={index}
                  column={columnId}
                  labels={labels}
                  onUpdate={(updates) => onUpdateTask(columnId, task.id, updates)}
                  onDelete={() => onDeleteTask(columnId, task.id)}
                />
              ))}
              {newTaskColumn === columnId && (
                <div className={styles.newTask}>
                  <input
                    type="text"
                    value={newTaskTitle}
                    onChange={(e) => setNewTaskTitle(e.target.value)}
                    onKeyDown={(e) => handleKeyDown(e, columnId)}
                    placeholder="Task title..."
                    autoFocus
                  />
                  <div className={styles.priorityRow}>
                    <span className={styles.priorityLabel}>Priority:</span>
                    <div className={styles.priorityGroup}>
                      {PRIORITIES.map(p => (
                        <button
                          key={p}
                          className={`${styles.priorityBtn} ${newTaskPriority === p ? styles.active : ''}`}
                          onClick={() => setNewTaskPriority(p)}
                          style={{ '--priority-color': PRIORITY_CONFIG[p].color } as React.CSSProperties}
                        >
                          {p !== 'none' && <span className={styles.priorityDot} />}
                          {p === 'none' ? '—' : PRIORITY_CONFIG[p].label[0]}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className={styles.newTaskActions}>
                    <button
                      className={styles.addBtn}
                      onClick={() => handleAddTask(columnId)}
                      disabled={!newTaskTitle.trim()}
                    >
                      Add
                    </button>
                    <button
                      className={styles.cancelBtn}
                      onClick={() => {
                        setNewTaskColumn(null);
                        setNewTaskTitle('');
                        setNewTaskPriority('none');
                      }}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </Column>
          ))}
        </div>
      </div>
    </DragDropProvider>
  );
}
