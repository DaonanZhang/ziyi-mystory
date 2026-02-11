import { BrowserRouter, Route, Routes } from "react-router-dom";

import MainLayout from "./layouts/MainLayout";
import Albums from "./pages/Albums";
import Category from "./pages/Category";
import Chalkboard from "./pages/Chalkboard";
import Corkboard from "./pages/Corkboard";
import Editor from "./pages/Editor";
import Home from "./pages/Home";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<MainLayout />}>
          <Route index element={<Home />} />
          <Route path="category/:slug" element={<Category />} />
          <Route path="editor" element={<Editor />} />
          <Route path="albums" element={<Albums />} />
          <Route path="chalkboard" element={<Chalkboard />} />
          <Route path="corkboard" element={<Corkboard />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
