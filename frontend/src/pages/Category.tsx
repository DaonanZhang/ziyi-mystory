import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";

import { PostList, listPosts } from "../lib/api";

const categoryLabels: Record<string, string> = {
  reflection: "反思",
  travel: "游记",
  reading: "读书笔记",
  tech: "技术博客",
};

const pageSize = 6;

export default function Category() {
  const { slug } = useParams();
  const category = slug ?? "reflection";
  const [page, setPage] = useState(1);
  const [data, setData] = useState<PostList | null>(null);
  const [loading, setLoading] = useState(true);

  const title = useMemo(() => {
    return categoryLabels[category] ?? "展示";
  }, [category]);

  useEffect(() => {
    setPage(1);
  }, [category]);

  useEffect(() => {
    let isActive = true;
    const load = async () => {
      setLoading(true);
      try {
        const response = await listPosts({
          category,
          page,
          size: pageSize,
        });
        if (isActive) {
          setData(response);
        }
      } catch (error) {
        console.error(error);
        if (isActive) {
          setData({ items: [], total: 0, page, size: pageSize });
        }
      } finally {
        if (isActive) {
          setLoading(false);
        }
      }
    };

    load();
    return () => {
      isActive = false;
    };
  }, [category, page]);

  const totalPages = data ? Math.max(1, Math.ceil(data.total / data.size)) : 1;

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <p className="eyebrow">Archive</p>
          <h1>{title}</h1>
          <p className="subtitle">只展示公开的文字。</p>
        </div>
      </header>

      {loading ? (
        <div className="panel-card">正在打开...</div>
      ) : data && data.items.length > 0 ? (
        <div className="entry-list">
          {data.items.map((item) => (
            <article key={item.id} className="entry-item">
              <div>
                <h3>{item.title}</h3>
                <p className="entry-summary">
                  {item.summary || "暂无摘要"}
                </p>
                <span className="entry-meta">
                  {item.published_at ? "已发布" : "草稿"}
                </span>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="panel-card">暂无公开文章。</div>
      )}

      <div className="pagination">
        <button
          className="btn ghost small"
          onClick={() => setPage((prev) => Math.max(1, prev - 1))}
          disabled={page <= 1}
          type="button"
        >
          上一页
        </button>
        <span className="page-indicator">
          {page} / {totalPages}
        </span>
        <button
          className="btn ghost small"
          onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
          disabled={page >= totalPages}
          type="button"
        >
          下一页
        </button>
      </div>
    </div>
  );
}
