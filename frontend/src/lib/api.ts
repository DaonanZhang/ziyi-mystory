const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8000";

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers ?? {}),
    },
    ...options,
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || "Request failed");
  }

  return response.json() as Promise<T>;
}

export type NotePayload = {
  title: string;
  content: string;
  theme?: string | null;
};

export type NoteResponse = NotePayload & {
  id: number;
  created_at: string;
  updated_at: string;
};

export async function createNote(payload: NotePayload): Promise<NoteResponse> {
  return request<NoteResponse>("/api/notes", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export type Post = {
  id: number;
  category: string;
  title: string;
  summary: string;
  content: string;
  is_published: boolean;
  published_at: string | null;
  created_at: string;
  updated_at: string;
};

export type PostList = {
  items: Post[];
  total: number;
  page: number;
  size: number;
};

export async function listPosts(params: {
  category: string;
  page: number;
  size: number;
}): Promise<PostList> {
  const query = new URLSearchParams({
    category: params.category,
    page: String(params.page),
    size: String(params.size),
    published_only: "true",
  });
  return request<PostList>(`/api/posts?${query.toString()}`);
}

export async function uploadFile(file: File): Promise<{ url: string }> {
  const formData = new FormData();
  formData.append("file", file);
  const response = await fetch(`${API_URL}/api/uploads`, {
    method: "POST",
    body: formData,
  });
  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || "Upload failed");
  }
  return response.json() as Promise<{ url: string }>;
}

export type Album = {
  id: number;
  name: string;
  description: string;
  created_at: string;
};

export async function listAlbums(): Promise<Album[]> {
  return request<Album[]>("/api/albums");
}

export async function createAlbum(payload: {
  name: string;
  description?: string;
}): Promise<Album> {
  return request<Album>("/api/albums", {
    method: "POST",
    body: JSON.stringify({
      name: payload.name,
      description: payload.description ?? "",
    }),
  });
}

export type Board = {
  id: number;
  name: string;
  kind: string;
  created_at: string;
};

export type BoardItem = {
  id: number;
  board_id: number;
  item_type: string;
  content: string;
  x: number;
  y: number;
  rotation: number;
  width: number | null;
  height: number | null;
  color: string | null;
  meta: Record<string, unknown> | null;
  created_at: string;
};

export type BoardLink = {
  id: number;
  board_id: number;
  from_item_id: number;
  to_item_id: number;
  color: string;
  created_at: string;
};

export async function listBoards(kind?: string): Promise<Board[]> {
  const query = kind ? `?kind=${encodeURIComponent(kind)}` : "";
  return request<Board[]>(`/api/boards${query}`);
}

export async function createBoard(payload: {
  name: string;
  kind: string;
}): Promise<Board> {
  return request<Board>("/api/boards", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function listBoardItems(
  boardId: number
): Promise<BoardItem[]> {
  return request<BoardItem[]>(`/api/board-items?board_id=${boardId}`);
}

export async function createBoardItem(payload: {
  board_id: number;
  item_type: string;
  content: string;
  x: number;
  y: number;
  rotation?: number;
  width?: number | null;
  height?: number | null;
  color?: string | null;
  meta?: Record<string, unknown> | null;
}): Promise<BoardItem> {
  return request<BoardItem>("/api/board-items", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function updateBoardItem(
  id: number,
  payload: Partial<{
    item_type: string;
    content: string;
    x: number;
    y: number;
    rotation: number;
    width: number | null;
    height: number | null;
    color: string | null;
    meta: Record<string, unknown> | null;
  }>
): Promise<BoardItem> {
  return request<BoardItem>(`/api/board-items/${id}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export async function deleteBoardItem(id: number): Promise<{ ok: boolean }> {
  return request<{ ok: boolean }>(`/api/board-items/${id}`, {
    method: "DELETE",
  });
}

export async function listBoardLinks(
  boardId: number
): Promise<BoardLink[]> {
  return request<BoardLink[]>(`/api/board-links?board_id=${boardId}`);
}

export async function createBoardLink(payload: {
  board_id: number;
  from_item_id: number;
  to_item_id: number;
  color?: string;
}): Promise<BoardLink> {
  return request<BoardLink>("/api/board-links", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function deleteBoardLink(id: number): Promise<{ ok: boolean }> {
  return request<{ ok: boolean }>(`/api/board-links/${id}`, {
    method: "DELETE",
  });
}
