import { useRef, useState } from 'react';
import { useAppState } from './useAppState';
import type { AppState, CellColor } from './types';
import './app.css';

const CELL_COLORS: Record<CellColor, string> = {
  wall: '#4a4a5a',
  floor: '#e8e0d4',
  door: '#a0522d',
  window: '#87ceeb',
  furniture: '#8fbc8f',
};

const CELL_LABELS: Record<CellColor, string> = {
  wall: '壁',
  floor: '床',
  door: 'ドア',
  window: '窓',
  furniture: '家具',
};

const NOTE_COLORS = ['#fffde7', '#e8f5e9', '#e3f2fd', '#fce4ec', '#f3e5f5'];

const TOOL_LIST: AppState['selectedTool'][] = [
  'floor', 'wall', 'door', 'window', 'furniture', 'note', 'eraser',
];

function toolLabel(tool: AppState['selectedTool']): string {
  if (tool === 'note') return '📝 メモ';
  if (tool === 'eraser') return '🧹 消す';
  return CELL_LABELS[tool as CellColor];
}

function toolColor(tool: AppState['selectedTool']): string {
  if (tool === 'note') return '#fdd835';
  if (tool === 'eraser') return '#bdbdbd';
  return CELL_COLORS[tool as CellColor];
}

export default function App() {
  const {
    state,
    setCellType,
    setTool,
    addNote,
    updateNote,
    deleteNote,
    closeNote,
    changeNoteColor,
    resetPalace,
  } = useAppState();

  const isDragging = useRef(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleCellInteract = (index: number) => {
    if (state.selectedTool === 'note') {
      addNote(index);
    } else {
      setCellType(index);
    }
  };

  const activeNote = state.notes.find((n) => n.id === state.activeNoteId) ?? null;

  const notesOnCell = (index: number) =>
    state.notes.filter((n) => n.cellIndex === index);

  return (
    <div className="app">
      <header className="header">
        <h1>🏛️ Memory Palace Builder</h1>
        <p className="subtitle">部屋を描いて、場所に記憶を結びつけよう</p>
      </header>

      {/* ツールバー */}
      <div className="toolbar">
        {TOOL_LIST.map((tool) => (
          <button
            key={tool}
            className={`tool-btn ${state.selectedTool === tool ? 'active' : ''}`}
            style={{ '--tool-color': toolColor(tool) } as React.CSSProperties}
            onClick={() => setTool(tool)}
            title={toolLabel(tool)}
          >
            <span
              className="tool-swatch"
              style={{ background: toolColor(tool) }}
            />
            {toolLabel(tool)}
          </button>
        ))}
        <div className="spacer" />
        <button
          className="reset-btn"
          onClick={() => setConfirmReset(true)}
        >
          🗑 リセット
        </button>
      </div>

      {/* グリッド */}
      <div className="grid-wrapper">
        <div
          className="grid"
          style={{ '--cols': state.gridSize } as React.CSSProperties}
          onMouseLeave={() => { isDragging.current = false; }}
        >
          {state.cells.map((cell) => {
            const cellNotes = notesOnCell(cell.index);
            return (
              <div
                key={cell.index}
                className={`cell cell-${cell.type}`}
                style={{ background: CELL_COLORS[cell.type] }}
                onMouseDown={() => {
                  isDragging.current = true;
                  handleCellInteract(cell.index);
                }}
                onMouseUp={() => { isDragging.current = false; }}
                onMouseEnter={() => {
                  if (isDragging.current && state.selectedTool !== 'note') {
                    setCellType(cell.index);
                  }
                }}
              >
                {cellNotes.length > 0 && (
                  <div className="note-indicator">
                    {cellNotes.slice(0, 1).map((n) => (
                      <div
                        key={n.id}
                        className="note-chip"
                        style={{ background: n.color }}
                        onClick={(e) => {
                          e.stopPropagation();
                          addNote(cell.index);
                        }}
                      >
                        📝
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* メモパネル */}
      {activeNote && (
        <div className="note-overlay" onClick={closeNote}>
          <div
            className="note-panel"
            style={{ background: activeNote.color }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="note-header">
              <span className="note-title">📝 メモ</span>
              <div className="note-colors">
                {NOTE_COLORS.map((c) => (
                  <button
                    key={c}
                    className={`color-dot ${activeNote.color === c ? 'selected' : ''}`}
                    style={{ background: c }}
                    onClick={() => changeNoteColor(activeNote.id, c)}
                  />
                ))}
              </div>
              <button className="close-btn" onClick={closeNote}>✕</button>
            </div>
            <textarea
              className="note-textarea"
              value={activeNote.text}
              onChange={(e) => updateNote(activeNote.id, e.target.value)}
              placeholder="ここに覚えたいことを書いてください…"
              autoFocus
            />
            <div className="note-footer">
              <button
                className="delete-note-btn"
                onClick={() => deleteNote(activeNote.id)}
              >
                🗑 削除
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 凡例 */}
      <div className="legend">
        {(Object.keys(CELL_COLORS) as CellColor[]).map((type) => (
          <div key={type} className="legend-item">
            <span className="legend-swatch" style={{ background: CELL_COLORS[type] }} />
            <span>{CELL_LABELS[type]}</span>
          </div>
        ))}
        <div className="legend-item">
          <span className="legend-swatch" style={{ background: '#fdd835' }}>📝</span>
          <span>メモ</span>
        </div>
      </div>

      {/* メモ一覧 */}
      {state.notes.filter((n) => n.text.trim()).length > 0 && (
        <div className="notes-list">
          <h2>📋 メモ一覧</h2>
          <div className="notes-grid">
            {state.notes
              .filter((n) => n.text.trim())
              .map((note) => (
                <div
                  key={note.id}
                  className="notes-list-item"
                  style={{ background: note.color }}
                  onClick={() => {
                    const cell = state.cells[note.cellIndex];
                    if (cell) addNote(note.cellIndex);
                  }}
                >
                  <p>{note.text}</p>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* リセット確認 */}
      {confirmReset && (
        <div className="note-overlay" onClick={() => setConfirmReset(false)}>
          <div className="confirm-dialog" onClick={(e) => e.stopPropagation()}>
            <p>部屋とメモをすべてリセットしますか？</p>
            <div className="confirm-buttons">
              <button
                className="confirm-yes"
                onClick={() => { resetPalace(); setConfirmReset(false); }}
              >
                リセットする
              </button>
              <button
                className="confirm-no"
                onClick={() => setConfirmReset(false)}
              >
                キャンセル
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
