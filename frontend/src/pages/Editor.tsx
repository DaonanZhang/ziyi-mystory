import type { ChangeEvent } from "react";
import { useCallback, useMemo, useRef, useState } from "react";
import TurndownService from "turndown";
import type { Editor as TiptapEditor } from "@tiptap/react";

import RichEditor from "../components/RichEditor";
import { createNote, uploadFile } from "../lib/api";

const DRAFT_TITLE_KEY = "mystory_draft_title";
const DRAFT_CONTENT_KEY = "mystory_draft_content";
const DRAFT_THEME_KEY = "mystory_draft_theme";

const themes = [
  { value: "reflection", label: "反思" },
  { value: "travel", label: "游记" },
  { value: "reading", label: "读书笔记" },
  { value: "tech", label: "技术" },
];

function getInitialDraft(key: string, fallback: string) {
  if (typeof window === "undefined") {
    return fallback;
  }
  return window.localStorage.getItem(key) ?? fallback;
}

function downloadFile(filename: string, content: string, type: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

export default function Editor() {
  const [initialTitle] = useState(() =>
    getInitialDraft(DRAFT_TITLE_KEY, "未命名文稿")
  );
  const [initialContent] = useState(() =>
    getInitialDraft(DRAFT_CONTENT_KEY, "")
  );
  const [initialTheme] = useState(() =>
    getInitialDraft(DRAFT_THEME_KEY, "reflection")
  );

  const [title, setTitle] = useState(initialTitle);
  const [content, setContent] = useState(initialContent);
  const [theme, setTheme] = useState(initialTheme);
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">(
    "idle"
  );
  const [editorInstance, setEditorInstance] = useState<TiptapEditor | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const turndown = useMemo(() => new TurndownService({ headingStyle: "atx" }), []);

  const handleSave = async () => {
    setStatus("saving");
    try {
      await createNote({ title, content, theme });
      setStatus("saved");
    } catch (error) {
      console.error(error);
      setStatus("error");
    }
  };

  const handleTitleChange = useCallback((value: string) => {
    setTitle(value);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(DRAFT_TITLE_KEY, value);
    }
  }, []);

  const handleContentChange = useCallback((value: string) => {
    setContent(value);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(DRAFT_CONTENT_KEY, value);
    }
  }, []);

  const handleThemeChange = (value: string) => {
    setTheme(value);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(DRAFT_THEME_KEY, value);
    }
  };

  const handleExportHtml = () => {
    const safeTitle = title.trim() || "mystory";
    const html = `<!doctype html><html><head><meta charset="utf-8" /><title>${safeTitle}</title></head><body>${content}</body></html>`;
    downloadFile(`${safeTitle}.html`, html, "text/html");
  };

  const handleExportMarkdown = () => {
    const safeTitle = title.trim() || "mystory";
    const markdown = turndown.turndown(content || "");
    downloadFile(`${safeTitle}.md`, markdown, "text/markdown");
  };

  const handleInsertImage = () => {
    fileInputRef.current?.click();
  };

  const handleFileSelected = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }
    try {
      const response = await uploadFile(file);
      editorInstance?.chain().focus().setImage({ src: response.url }).run();
      event.target.value = "";
    } catch (error) {
      console.error(error);
      window.alert("图片上传失败，请确认后端已启动。");
    }
  };

  return (
    <div className="page page-editor">
      <header className="page-header">
        <div>
          <p className="eyebrow">Writing Studio</p>
          <h1>私密写作</h1>
          <p className="subtitle">这里是只属于我的写作空间。写下去，不用解释。</p>
        </div>
        <div className="editor-actions">
          <div className="theme-select">
            <span>主题</span>
            <select
              value={theme}
              onChange={(event) => handleThemeChange(event.target.value)}
            >
              {themes.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="file-input"
            onChange={handleFileSelected}
          />
          <button className="btn ghost" onClick={handleInsertImage}>
            插入图片
          </button>
          <button className="btn ghost" onClick={handleExportHtml}>
            导出 HTML
          </button>
          <button className="btn ghost" onClick={handleExportMarkdown}>
            导出 Markdown
          </button>
          <button className="btn primary" onClick={handleSave} type="button">
            {status === "saving" ? "保存中..." : "保存文稿"}
          </button>
          {status === "saved" && <span className="status-badge">已保存</span>}
          {status === "error" && <span className="status-badge error">保存失败</span>}
        </div>
      </header>

      <RichEditor
        title={title}
        initialContent={initialContent}
        onTitleChange={handleTitleChange}
        onContentChange={handleContentChange}
        onEditorReady={setEditorInstance}
      />
    </div>
  );
}
