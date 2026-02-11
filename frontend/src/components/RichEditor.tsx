import { useEffect } from "react";
import { Editor, EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import TaskItem from "@tiptap/extension-task-item";
import TaskList from "@tiptap/extension-task-list";
import { Table } from "@tiptap/extension-table";
import TableCell from "@tiptap/extension-table-cell";
import TableHeader from "@tiptap/extension-table-header";
import TableRow from "@tiptap/extension-table-row";
import Image from "@tiptap/extension-image";

const defaultContent = `
<h2>章节一：风声</h2>
<p>在这里开始你的故事。你可以随时调整字体、标题、清单和强调样式。</p>
<p>试试看加粗、斜体、任务清单或插入表格。</p>
`;

type RichEditorProps = {
  title: string;
  initialContent?: string;
  onTitleChange: (value: string) => void;
  onContentChange: (value: string) => void;
  onEditorReady?: (editor: Editor) => void;
};

export default function RichEditor({
  title,
  initialContent,
  onTitleChange,
  onContentChange,
  onEditorReady,
}: RichEditorProps) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: {
          levels: [1, 2, 3],
        },
      }),
      Placeholder.configure({
        placeholder: "开始写作...",
      }),
      TaskList,
      TaskItem.configure({
        nested: true,
      }),
      Table.configure({
        resizable: true,
      }),
      TableRow,
      TableHeader,
      TableCell,
      Image.configure({
        inline: false,
        allowBase64: false,
      }),
    ],
    content: initialContent || defaultContent,
    onUpdate: ({ editor: instance }) => {
      onContentChange(instance.getHTML());
    },
  });

  useEffect(() => {
    if (editor && initialContent) {
      editor.commands.setContent(initialContent, { emitUpdate: false });
    }
  }, [editor, initialContent]);

  useEffect(() => {
    if (editor && onEditorReady) {
      onEditorReady(editor);
    }
  }, [editor, onEditorReady]);

  useEffect(() => {
    if (editor) {
      onContentChange(editor.getHTML());
    }
  }, [editor, onContentChange]);

  if (!editor) {
    return <div className="editor-loading">加载编辑器中…</div>;
  }

  return (
    <div className="editor-surface">
      <div className="editor-title">
        <input
          value={title}
          onChange={(event) => onTitleChange(event.target.value)}
          placeholder="输入标题"
        />
        <span className="editor-meta">本地草稿</span>
      </div>
      <div className="editor-toolbar">
        <button
          className={
            editor.isActive("heading", { level: 1 })
              ? "tool-button active"
              : "tool-button"
          }
          onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
        >
          H1
        </button>
        <button
          className={
            editor.isActive("heading", { level: 2 })
              ? "tool-button active"
              : "tool-button"
          }
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
        >
          H2
        </button>
        <button
          className={
            editor.isActive("heading", { level: 3 })
              ? "tool-button active"
              : "tool-button"
          }
          onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
        >
          H3
        </button>
        <button
          className={editor.isActive("bold") ? "tool-button active" : "tool-button"}
          onClick={() => editor.chain().focus().toggleBold().run()}
        >
          Bold
        </button>
        <button
          className={
            editor.isActive("italic") ? "tool-button active" : "tool-button"
          }
          onClick={() => editor.chain().focus().toggleItalic().run()}
        >
          Italic
        </button>
        <button
          className={
            editor.isActive("bulletList")
              ? "tool-button active"
              : "tool-button"
          }
          onClick={() => editor.chain().focus().toggleBulletList().run()}
        >
          • List
        </button>
        <button
          className={
            editor.isActive("orderedList")
              ? "tool-button active"
              : "tool-button"
          }
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
        >
          1. List
        </button>
        <button
          className={
            editor.isActive("taskList") ? "tool-button active" : "tool-button"
          }
          onClick={() => editor.chain().focus().toggleTaskList().run()}
        >
          Task
        </button>
        <button
          className={editor.isActive("table") ? "tool-button active" : "tool-button"}
          onClick={() =>
            editor
              .chain()
              .focus()
              .insertTable({ rows: 3, cols: 3, withHeaderRow: true })
              .run()
          }
        >
          Table
        </button>
        <button
          className="tool-button"
          onClick={() => editor.chain().focus().addRowAfter().run()}
        >
          Row+
        </button>
        <button
          className="tool-button"
          onClick={() => editor.chain().focus().addColumnAfter().run()}
        >
          Col+
        </button>
        <button
          className="tool-button"
          onClick={() => editor.chain().focus().deleteTable().run()}
        >
          Del Table
        </button>
      </div>
      <EditorContent editor={editor} className="editor-body" />
    </div>
  );
}
