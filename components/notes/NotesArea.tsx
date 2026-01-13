'use client';

import { useState, useEffect, useRef } from 'react';
import styles from './NotesArea.module.css';

interface NotesAreaProps {
  notes: string;
  onChange: (notes: string) => void;
}

export default function NotesArea({ notes, onChange }: NotesAreaProps) {
  const [localNotes, setLocalNotes] = useState(notes);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    setLocalNotes(notes);
  }, [notes]);

  const handleChange = (value: string) => {
    setLocalNotes(value);

    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    timeoutRef.current = setTimeout(() => {
      onChange(value);
    }, 500);
  };

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h3>Notes</h3>
      </div>
      <textarea
        className={styles.textarea}
        value={localNotes}
        onChange={(e) => handleChange(e.target.value)}
        placeholder="Write your notes here..."
      />
    </div>
  );
}
