export type CellColor =
  | 'wall'
  | 'floor'
  | 'door'
  | 'window'
  | 'furniture';

export interface MemoryNote {
  id: string;
  cellIndex: number;
  text: string;
  color: string;
}

export interface GridCell {
  index: number;
  type: CellColor;
}

export interface AppState {
  gridSize: number;
  cells: GridCell[];
  notes: MemoryNote[];
  selectedTool: CellColor | 'note' | 'eraser';
  activeNoteId: string | null;
}
