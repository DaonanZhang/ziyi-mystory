import { useNavigate } from "react-router-dom";

const channels = [
  { title: "反思", meta: "成长与选择", slug: "reflection" },
  { title: "游记", meta: "城市与迁徙", slug: "travel" },
  { title: "读书笔记", meta: "语言与思想", slug: "reading" },
  { title: "技术博客", meta: "工程与实践", slug: "tech" },
];

const latestEntries = [
  { title: "清晨的编译与内心的秩序", tag: "反思", date: "最近" },
  { title: "从福州到卡尔斯鲁厄的两种语言", tag: "游记", date: "上周" },
  { title: "一本书让我重新理解德语学习", tag: "读书" },
  { title: "FastAPI 项目里的结构与秩序", tag: "技术" },
];

const manifesto = [
  "YOLO · 只活一次",
  "我要自由，也要不被束缚的热爱",
  "我要激情，愿意为值得的事燃烧",
  "我要昂扬，向上、向前、向更高处",
  "我要帮助更多人，让我的故事也成为别人的灯",
];

export default function Home() {
  const navigate = useNavigate();

  return (
    <div className="app home">
      <section className="hero-section">
        <div className="hero-copy">
          <p className="eyebrow">ZiYi · Archive</p>
          <h1>只活一次，我要自由与光</h1>
          <p className="subtitle">
            这里是我的公开展示。反思、游记、读书笔记与技术文章。
          </p>
          <div className="hero-actions">
            <button
              className="btn primary"
              onClick={() => navigate("/editor")}
              type="button"
            >
              私密写作
            </button>
          </div>
        </div>
        <div className="hero-stack">
          <div className="stack-card primary">
            <p className="panel-title">宣言</p>
            <div className="manifesto">
              {manifesto.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="overview-grid">
        {channels.map((item) => (
          <button
            key={item.title}
            className="story-card minimal button-card"
            onClick={() => navigate(`/category/${item.slug}`)}
            type="button"
          >
            <h2>{item.title}</h2>
            <p>{item.meta}</p>
          </button>
        ))}
      </section>

      <section className="latest">
        <div className="section-title">
          <h2>最近发布</h2>
        </div>
        <div className="entry-list">
          {latestEntries.map((entry) => (
            <div key={entry.title} className="entry-item">
              <div>
                <h3>{entry.title}</h3>
                <span className="entry-meta">
                  {entry.tag} · {entry.date ?? ""}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="home-journal compact">
        <div>
          <h2>私密入口</h2>
          <p>写作、灵感板与故事墙仅我可见。</p>
        </div>
        <button
          className="btn ghost"
          onClick={() => navigate("/editor")}
          type="button"
        >
          进入写作
        </button>
      </section>
    </div>
  );
}
