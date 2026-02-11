import { useEffect, useState } from "react";

import { Album, createAlbum, listAlbums } from "../lib/api";

const fallbackAlbums = [
  { name: "人物与肖像", count: 18, mood: "温柔" },
  { name: "场景记忆", count: 42, mood: "光影" },
  { name: "旅行片段", count: 11, mood: "远方" },
];

export default function Albums() {
  const [albums, setAlbums] = useState<Album[]>([]);
  const [loading, setLoading] = useState(true);
  const [useFallback, setUseFallback] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const data = await listAlbums();
        setAlbums(data);
      } catch (error) {
        console.error(error);
        setUseFallback(true);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  const handleCreate = async () => {
    const name = window.prompt("相册名称");
    if (!name) {
      return;
    }
    try {
      const created = await createAlbum({ name });
      setAlbums((prev) => [created, ...prev]);
      setUseFallback(false);
      setNotice("相册已创建。你可以开始上传照片了。");
    } catch (error) {
      console.error(error);
      window.alert("无法连接后端，暂时只展示示例相册。请先启动后端。");
      setUseFallback(true);
    }
  };

  const handlePick = () => {
    setNotice("精选功能即将上线：会根据时间和标签帮你挑选照片。");
  };

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <p className="eyebrow">Albums</p>
          <h1>影像收藏</h1>
          <p className="subtitle">把照片归档成故事的视觉章节。</p>
        </div>
        <button className="btn primary" onClick={handleCreate} type="button">
          新建相册
        </button>
      </header>

      <section className="album-hero">
        <div>
          <h2>本周精选</h2>
          <p>挑出你最想保留下来的 9 张照片，做一次小小的回顾。</p>
        </div>
        <button className="btn ghost" type="button" onClick={handlePick}>
          开始挑选
        </button>
      </section>

      {notice && <div className="panel-card notice">{notice}</div>}

      {loading ? (
        <div className="panel-card">加载中...</div>
      ) : useFallback ? (
        <section className="album-grid">
          {fallbackAlbums.map((album) => (
            <article key={album.name} className="album-card">
              <div className="album-thumb" />
              <div className="album-info">
                <h3>{album.name}</h3>
                <p>
                  {album.count} 张照片 · {album.mood}
                </p>
              </div>
            </article>
          ))}
        </section>
      ) : (
        <section className="album-grid">
          {albums.length === 0 ? (
            <div className="panel-card">还没有相册，创建一个新的吧。</div>
          ) : (
            albums.map((album) => (
              <article key={album.id} className="album-card">
                <div className="album-thumb" />
                <div className="album-info">
                  <h3>{album.name}</h3>
                  <p>{album.description || "暂无描述"}</p>
                </div>
              </article>
            ))
          )}
        </section>
      )}
    </div>
  );
}
