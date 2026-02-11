import { useEffect, useMemo, useRef, useState } from "react";
import {
  Circle,
  Group,
  Image as KonvaImage,
  Layer,
  Line,
  Rect,
  Stage,
  Text,
} from "react-konva";
import useImage from "use-image";

import Modal from "../components/Modal";
import useStageSize from "../hooks/useStageSize";
import {
  Board,
  BoardItem,
  BoardLink,
  createBoard,
  createBoardItem,
  deleteBoardItem,
  deleteBoardLink,
  listBoardItems,
  listBoardLinks,
  listBoards,
  updateBoardItem,
  uploadFile,
} from "../lib/api";

type PinType = "note" | "image";

type PinItemProps = {
  item: BoardItem;
  onDragEnd: (id: number, x: number, y: number) => void;
  onEdit: (item: BoardItem) => void;
};

function PinItem({ item, onDragEnd, onEdit }: PinItemProps) {
  const imageUrl = (item.meta as { image_url?: string } | null)?.image_url ?? "";
  const [image] = useImage(imageUrl, "anonymous");
  const width = item.width ?? 160;
  const height = item.height ?? 120;

  if (item.item_type === "image") {
    return (
      <Group
        x={item.x}
        y={item.y}
        draggable
        onDragEnd={(event) =>
          onDragEnd(item.id, event.target.x(), event.target.y())
        }
        onDblClick={() => onEdit(item)}
        onTap={() => onEdit(item)}
      >
        <Rect
          width={width}
          height={height}
          fill="#1b1115"
          cornerRadius={12}
          shadowColor="rgba(0,0,0,0.35)"
          shadowBlur={14}
        />
        {image ? (
          <KonvaImage
            image={image}
            x={6}
            y={6}
            width={width - 12}
            height={height - 12}
            cornerRadius={10}
          />
        ) : (
          <Rect
            x={6}
            y={6}
            width={width - 12}
            height={height - 12}
            fill="#2b1c22"
            cornerRadius={10}
          />
        )}
        <Circle x={width / 2} y={6} radius={5} fill="#b12a2a" />
      </Group>
    );
  }

  return (
    <Group
      x={item.x}
      y={item.y}
      rotation={item.rotation}
      draggable
      onDragEnd={(event) => onDragEnd(item.id, event.target.x(), event.target.y())}
      onDblClick={() => onEdit(item)}
      onTap={() => onEdit(item)}
    >
      <Rect
        width={width}
        height={height}
        cornerRadius={10}
        fillLinearGradientStartPoint={{ x: 0, y: 0 }}
        fillLinearGradientEndPoint={{ x: width, y: height }}
        fillLinearGradientColorStops={[
          0,
          "#f6e7c9",
          0.5,
          "#e8d1a6",
          1,
          "#d7bc91",
        ]}
        stroke="#c9b08a"
        strokeWidth={1}
        shadowColor="rgba(0,0,0,0.25)"
        shadowBlur={12}
      />
      <Text
        text={item.content}
        x={14}
        y={14}
        width={width - 28}
        fontSize={17}
        fontFamily="IBM Plex Sans"
        fill="#3b2d2a"
      />
      <Circle x={width / 2} y={6} radius={5} fill="#b12a2a" />
    </Group>
  );
}

export default function Corkboard() {
  const containerRef = useRef<HTMLDivElement>(null);
  const stageSize = useStageSize(containerRef, 0.72, 420, 820);
  const [board, setBoard] = useState<Board | null>(null);
  const [items, setItems] = useState<BoardItem[]>([]);
  const [links, setLinks] = useState<BoardLink[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [pinType, setPinType] = useState<PinType>("note");
  const [pinText, setPinText] = useState("");
  const [pinFile, setPinFile] = useState<File | null>(null);
  const [pinPreview, setPinPreview] = useState<string | null>(null);
  const [editingItem, setEditingItem] = useState<BoardItem | null>(null);

  useEffect(() => {
    return () => {
      if (pinPreview && pinPreview.startsWith("blob:")) {
        URL.revokeObjectURL(pinPreview);
      }
    };
  }, [pinPreview]);

  useEffect(() => {
    const loadBoard = async () => {
      setLoading(true);
      try {
        const boards = await listBoards("corkboard");
        const currentBoard =
          boards[0] ??
          (await createBoard({ name: "故事墙", kind: "corkboard" }));
        setBoard(currentBoard);

        const fetchedItems = await listBoardItems(currentBoard.id);
        setItems(fetchedItems);

        const fetchedLinks = await listBoardLinks(currentBoard.id);
        setLinks(fetchedLinks);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    loadBoard();
  }, []);

  const itemMap = useMemo(() => {
    return items.reduce<Record<number, BoardItem>>((acc, item) => {
      acc[item.id] = item;
      return acc;
    }, {});
  }, [items]);

  const handleDragEnd = async (id: number, x: number, y: number) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, x, y } : item))
    );
    try {
      await updateBoardItem(id, { x, y });
    } catch (error) {
      console.error(error);
    }
  };

  const resetModal = () => {
    if (pinPreview && pinPreview.startsWith("blob:")) {
      URL.revokeObjectURL(pinPreview);
    }
    setPinType("note");
    setPinText("");
    setPinFile(null);
    setPinPreview(null);
    setEditingItem(null);
  };

  const handleOpenNew = () => {
    resetModal();
    setModalOpen(true);
  };

  const handleEditItem = (item: BoardItem) => {
    setEditingItem(item);
    if (item.item_type === "image") {
      const imageUrl = (item.meta as { image_url?: string } | null)?.image_url ?? "";
      setPinType("image");
      setPinPreview(imageUrl || null);
      setPinText("");
    } else {
      setPinType("note");
      setPinText(item.content);
    }
    setModalOpen(true);
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }
    if (pinPreview && pinPreview.startsWith("blob:")) {
      URL.revokeObjectURL(pinPreview);
    }
    setPinFile(file);
    setPinPreview(URL.createObjectURL(file));
  };

  const handleDelete = async () => {
    if (!editingItem) {
      return;
    }
    const targetId = editingItem.id;
    const linked = links.filter(
      (link) => link.from_item_id === targetId || link.to_item_id === targetId
    );

    setItems((prev) => prev.filter((item) => item.id !== targetId));
    setLinks((prev) =>
      prev.filter(
        (link) => link.from_item_id !== targetId && link.to_item_id !== targetId
      )
    );

    try {
      await Promise.all([
        deleteBoardItem(targetId),
        ...linked.map((link) => deleteBoardLink(link.id)),
      ]);
    } catch (error) {
      console.error(error);
    } finally {
      setModalOpen(false);
      resetModal();
    }
  };

  const handleSubmit = async () => {
    if (!board) {
      setModalOpen(false);
      return;
    }

    try {
      if (editingItem) {
        if (editingItem.item_type === "note") {
          const content = pinText.trim();
          if (!content) {
            return;
          }
          setItems((prev) =>
            prev.map((item) =>
              item.id === editingItem.id ? { ...item, content } : item
            )
          );
          await updateBoardItem(editingItem.id, { content });
        }
        setModalOpen(false);
        resetModal();
        return;
      }

      if (pinType === "image") {
        if (!pinFile) {
          return;
        }
        const uploaded = await uploadFile(pinFile);
        const created = await createBoardItem({
          board_id: board.id,
          item_type: "image",
          content: "",
          x: 140,
          y: 140,
          rotation: 0,
          width: 200,
          height: 140,
          meta: { image_url: uploaded.url },
        });
        setItems((prev) => [...prev, created]);
      } else {
        const content = pinText.trim();
        if (!content) {
          return;
        }
        const created = await createBoardItem({
          board_id: board.id,
          item_type: "note",
          content,
          x: 140,
          y: 140,
          rotation: Math.random() * 6 - 3,
          width: 170,
          height: 120,
          color: "#f3e2c2",
          meta: { style: "aged" },
        });
        setItems((prev) => [...prev, created]);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setModalOpen(false);
      resetModal();
    }
  };

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <p className="eyebrow">Story Wall</p>
          <h1>故事墙</h1>
          <p className="subtitle">把重要的片段钉上来，它们会自己连成线。</p>
        </div>
        <button className="btn primary" onClick={handleOpenNew} type="button">
          钉新片段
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
                fill="#c88a55"
                cornerRadius={18}
                shadowColor="rgba(0,0,0,0.25)"
                shadowBlur={18}
              />
              {links.map((link) => {
                const from = itemMap[link.from_item_id];
                const to = itemMap[link.to_item_id];
                if (!from || !to) {
                  return null;
                }
                const fromX = from.x + (from.width ?? 140) / 2;
                const fromY = from.y + (from.height ?? 90) / 2;
                const toX = to.x + (to.width ?? 140) / 2;
                const toY = to.y + (to.height ?? 90) / 2;
                return (
                  <Line
                    key={link.id}
                    points={[fromX, fromY, toX, toY]}
                    stroke={link.color}
                    strokeWidth={2}
                    bezier
                  />
                );
              })}
              {items.map((item) => (
                <PinItem
                  key={item.id}
                  item={item}
                  onDragEnd={handleDragEnd}
                  onEdit={handleEditItem}
                />
              ))}
            </Layer>
          </Stage>
        )}
      </section>

      <Modal
        open={modalOpen}
        title={editingItem ? "编辑片段" : "新增片段"}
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
            {editingItem && (
              <button className="btn danger" onClick={handleDelete} type="button">
                删除
              </button>
            )}
            <button className="btn primary" onClick={handleSubmit} type="button">
              保存
            </button>
          </>
        }
      >
        {!editingItem && (
          <div className="modal-field">
            <label className="modal-label">类型</label>
            <div className="type-toggle">
              <button
                className={pinType === "note" ? "type-option active" : "type-option"}
                type="button"
                onClick={() => setPinType("note")}
              >
                做旧纸条
              </button>
              <button
                className={pinType === "image" ? "type-option active" : "type-option"}
                type="button"
                onClick={() => setPinType("image")}
              >
                图片
              </button>
            </div>
          </div>
        )}
        {pinType === "image" ? (
          <div className="modal-field">
            {!editingItem && (
              <label className="upload-card" htmlFor="pin-upload">
                <span>选择图片</span>
                <small>支持 jpg / png / webp</small>
                <input
                  id="pin-upload"
                  type="file"
                  accept="image/*"
                  className="file-input"
                  onChange={handleFileChange}
                />
              </label>
            )}
            {pinPreview && (
              <div className="modal-preview">
                <img src={pinPreview} alt="preview" />
              </div>
            )}
          </div>
        ) : (
          <div className="modal-field">
            <label className="modal-label">内容</label>
            <textarea
              className="modal-textarea"
              value={pinText}
              onChange={(event) => setPinText(event.target.value)}
              placeholder="写下要钉的句子"
            />
          </div>
        )}
      </Modal>
    </div>
  );
}
