'use client';

import { useDroppable } from '@dnd-kit/react';
import { ColumnId } from '@/types';
import styles from './Column.module.css';

interface ColumnProps {
  id: ColumnId;
  index: number;
  title: string;
  count: number;
  children: React.ReactNode;
  onAddClick: () => void;
}

export default function Column({ id, index, title, count, children, onAddClick }: ColumnProps) {
  const { ref, isDropTarget } = useDroppable({
    id,
    data: { column: id, index },
  });

  return (
    <div
      ref={ref}
      className={`${styles.column} ${isDropTarget ? styles.dropTarget : ''}`}
    >
      <div className={styles.header}>
        <div className={styles.titleRow}>
          <h2>{title}</h2>
          <span className={styles.count}>{count}</span>
        </div>
        <button className={styles.addButton} onClick={onAddClick}>
          +
        </button>
      </div>
      <div className={styles.tasks}>
        {children}
      </div>
    </div>
  );
}
