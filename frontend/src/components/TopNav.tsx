import { NavLink, useNavigate } from "react-router-dom";

const links = [
  { label: "展示", to: "/" },
  { label: "写作(私密)", to: "/editor" },
  { label: "相册", to: "/albums" },
  { label: "灵感板", to: "/chalkboard" },
  { label: "故事墙", to: "/corkboard" },
];

export default function TopNav() {
  const navigate = useNavigate();

  return (
    <nav className="top-nav">
      <button className="logo" onClick={() => navigate("/")} type="button">
        <span className="logo-mark" />
        <div>
          <div className="logo-title">MyStory</div>
          <div className="logo-sub">个人故事空间</div>
        </div>
      </button>
      <div className="nav-links">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) =>
              isActive ? "nav-link active" : "nav-link"
            }
          >
            {link.label}
          </NavLink>
        ))}
      </div>
      <div className="nav-actions">
        <button
          className="btn primary small"
          onClick={() => navigate("/editor")}
          type="button"
        >
          写作
        </button>
      </div>
    </nav>
  );
}
