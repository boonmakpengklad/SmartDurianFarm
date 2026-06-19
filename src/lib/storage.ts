'use client';
import { useState, useEffect, useCallback } from 'react';

// ─── Generic localStorage hook ──────────────────────────────────────────────

export function useLocalStorage<T>(key: string, initialValue: T) {
  const [storedValue, setStoredValue] = useState<T>(initialValue);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    try {
      const item = window.localStorage.getItem(key);
      if (item) {
        setStoredValue(JSON.parse(item));
      }
    } catch (error) {
      console.error(`Error reading localStorage key "${key}":`, error);
    }
    setIsLoaded(true);
  }, [key]);

  const setValue = useCallback(
    (value: T | ((val: T) => T)) => {
      try {
        const valueToStore = value instanceof Function ? value(storedValue) : value;
        setStoredValue(valueToStore);
        window.localStorage.setItem(key, JSON.stringify(valueToStore));
      } catch (error) {
        console.error(`Error setting localStorage key "${key}":`, error);
      }
    },
    [key, storedValue]
  );

  return [storedValue, setValue, isLoaded] as const;
}

// ─── CRUD helpers for array-based records ───────────────────────────────────

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function addRecord<T extends { id: string; createdAt: string }>(
  records: T[],
  record: Omit<T, 'id' | 'createdAt'>
): T[] {
  const newRecord = {
    ...record,
    id: generateId(),
    createdAt: new Date().toISOString(),
  } as T;
  return [newRecord, ...records];
}

export function updateRecord<T extends { id: string }>(
  records: T[],
  id: string,
  updates: Partial<T>
): T[] {
  return records.map((r) => (r.id === id ? { ...r, ...updates } : r));
}

export function deleteRecord<T extends { id: string }>(records: T[], id: string): T[] {
  return records.filter((r) => r.id !== id);
}
