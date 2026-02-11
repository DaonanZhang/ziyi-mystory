import { useEffect, useRef, useState } from "react";
import { Layer, Rect, Stage, Text } from "react-konva";

import Modal from "../components/Modal";
import useStageSize from "../hooks/useStageSize";
import {
  Board,
  BoardItem,
  createBoard,
  createBoardItem,
  deleteBoardItem,
  listBoardItems,
  listBoards,
  updateBoardItem,
} from "../lib/api";

export default function Chalkboard() {
  const containerRef = useRef<HTMLDivElement>(null);
  const stageSize = useStageSize(containerRef, 0.72, 420, 820);
  const [board, setBoard] = useState<Board | null>(null);
  const [notes, setNotes] = useState<BoardItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);

  useEffect(() => {
    const loadBoard = async () => {
      setLoading(true);
      try {
        const boards = await listBoards("chalkboard");
        const currentBoard =
          boards[0] ??
          (await createBoard({ name: "灵感板", kind: "chalkboard" }));
        setBoard(currentBoard);

        const items = await listBoardItems(currentBoard.id);
        setNotes(items);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    loadBoard();
  }, []);

  const handleDragEnd = async (id: number, x: number, y: number) => {
    setNotes((prev) =>
      prev.map((note) => (note.id === id ? { ...note, x, y } : note))
    );
    try {
      await updateBoardItem(id, { x, y });
    } catch (error) {
      console.error(error);
    }
  };

  const handleOpenNew = () => {
    setEditingId(null);
    setDraft("");
    setModalOpen(true);
  };

  const handleOpenEdit = (note: BoardItem) => {
    setEditingId(note.id);
    setDraft(note.content);
    setModalOpen(true);
  };

  const handleSubmit = async () => {
    const content = draft.trim();
    if (!content || !board) {
      setModalOpen(false);
      return;
    }
    try {
      if (editingId) {
        setNotes((prev) =>
          prev.map((item) =>
            item.id === editingId ? { ...item, content } : item
          )
        );
        await updateBoardItem(editingId, { content });
      } else {
        const created = await createBoardItem({
          board_id: board.id,
          item_type: "text",
          content,
          x: 120,
          y: 120,
          rotation: 0,
        });
        setNotes((prev) => [...prev, created]);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setModalOpen(false);
    }
  };

  const handleDelete = async () => {
    if (!editingId) {
      return;
    }
    setNotes((prev) => prev.filter((note) => note.id !== editingId));
    try {
      await deleteBoardItem(editingId);
    } catch (error) {
      console.error(error);
    } finally {
      setModalOpen(false);
    }
  };

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <p className="eyebrow">Inspiration Board</p>
          <h1>灵感板</h1>
          <p className="subtitle">写下句子就够了，灵感不会在乎格式。</p>
        </div>
        <button className="btn primary" onClick={handleOpenNew} type="button">
          新增片段
        </button>
      </header>

      <section className="board-canvas board-full" ref={containerRef}>
        {loading ? (
          <div className="panel-card">加载中...</div>
        ) : (
          <Stage width={stageSize.width} height={stageSize.height}>
            <Layer>
              <Rect
                width={stageSize.width}
                height={stageSize.height}
                fill="#1c3c33"
                cornerRadius={18}
                shadowColor="rgba(0,0,0,0.3)"
                shadowBlur={22}
              />
              {notes.map((note) => (
                <Text
                  key={note.id}
                  text={note.content}
                  x={note.x}
                  y={note.y}
                  fontSize={32}
                  fontFamily="Caveat"
                  fill="#f6f1e6"
                  draggable
                  onDragEnd={(event) =>
                    handleDragEnd(note.id, event.target.x(), event.target.y())
                  }
                  onDblClick={() => handleOpenEdit(note)}
                  onTap={() => handleOpenEdit(note)}
                />
              ))}
            </Layer>
          </Stage>
        )}
      </section>

      <Modal
        open={modalOpen}
        title={editingId ? "编辑片段" : "新增片段"}
        onClose={() => setModalOpen(false)}
        actions={
          <>
            <button
              className="btn ghost"
              onClick={() => setModalOpen(false)}
              type="button"
            >
              取消
            </button>
            {editingId && (
              <button
                className="btn danger"
                onClick={handleDelete}
                type="button"
              >
                删除
              </button>
            )}
            <button className="btn primary" onClick={handleSubmit} type="button">
              保存
            </button>
          </>
        }
      >
        <div className="modal-field">
          <label className="modal-label">内容</label>
          <textarea
            className="modal-textarea"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="写下一个句子"
          />
        </div>
      </Modal>
    </div>
  );
}
