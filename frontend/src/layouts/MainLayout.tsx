import { Outlet } from "react-router-dom";
import TopNav from "../components/TopNav";

export default function MainLayout() {
  return (
    <div className="layout">
      <TopNav />
      <Outlet />
    </div>
  );
}
