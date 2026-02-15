import { useState, useCallback } from 'react';
import type { AppState, CellColor, GridCell, MemoryNote } from './types';

const GRID_SIZE = 16;

function makeInitialCells(size: number): GridCell[] {
  return Array.from({ length: size * size }, (_, i) => ({
    index: i,
    type: 'floor' as CellColor,
  }));
}

function loadState(): AppState | null {
  try {
    const raw = localStorage.getItem('memory-palace');
    if (!raw) return null;
    return JSON.parse(raw) as AppState;
  } catch {
    return null;
  }
}

function saveState(state: AppState): void {
  localStorage.setItem('memory-palace', JSON.stringify(state));
}

export function useAppState() {
  const [state, setState] = useState<AppState>(() => {
    const saved = loadState();
    if (saved) return saved;
    return {
      gridSize: GRID_SIZE,
      cells: makeInitialCells(GRID_SIZE),
      notes: [],
      selectedTool: 'floor',
      activeNoteId: null,
    };
  });

  const update = useCallback((updater: (prev: AppState) => AppState) => {
    setState((prev) => {
      const next = updater(prev);
      saveState(next);
      return next;
    });
  }, []);

  const setCellType = useCallback(
    (index: number) => {
      update((prev) => {
        if (prev.selectedTool === 'note') return prev;
        const type =
          prev.selectedTool === 'eraser' ? 'floor' : (prev.selectedTool as CellColor);
        const cells = prev.cells.map((c) =>
          c.index === index ? { ...c, type } : c
        );
        return { ...prev, cells };
      });
    },
    [update]
  );

  const setTool = useCallback(
    (tool: AppState['selectedTool']) => {
      update((prev) => ({ ...prev, selectedTool: tool, activeNoteId: null }));
    },
    [update]
  );

  const addNote = useCallback(
    (cellIndex: number) => {
      update((prev) => {
        const existing = prev.notes.find((n) => n.cellIndex === cellIndex);
        if (existing) {
          return { ...prev, activeNoteId: existing.id };
        }
        const note: MemoryNote = {
          id: crypto.randomUUID(),
          cellIndex,
          text: '',
          color: '#fffde7',
        };
        return {
          ...prev,
          notes: [...prev.notes, note],
          activeNoteId: note.id,
        };
      });
    },
    [update]
  );

  const updateNote = useCallback(
    (id: string, text: string) => {
      update((prev) => ({
        ...prev,
        notes: prev.notes.map((n) => (n.id === id ? { ...n, text } : n)),
      }));
    },
    [update]
  );

  const deleteNote = useCallback(
    (id: string) => {
      update((prev) => ({
        ...prev,
        notes: prev.notes.filter((n) => n.id !== id),
        activeNoteId: prev.activeNoteId === id ? null : prev.activeNoteId,
      }));
    },
    [update]
  );

  const closeNote = useCallback(() => {
    update((prev) => ({ ...prev, activeNoteId: null }));
  }, [update]);

  const changeNoteColor = useCallback(
    (id: string, color: string) => {
      update((prev) => ({
        ...prev,
        notes: prev.notes.map((n) => (n.id === id ? { ...n, color } : n)),
      }));
    },
    [update]
  );

  const resetPalace = useCallback(() => {
    update((prev) => ({
      ...prev,
      cells: makeInitialCells(prev.gridSize),
      notes: [],
      activeNoteId: null,
    }));
  }, [update]);

  return {
    state,
    setCellType,
    setTool,
    addNote,
    updateNote,
    deleteNote,
    closeNote,
    changeNoteColor,
    resetPalace,
  };
}
