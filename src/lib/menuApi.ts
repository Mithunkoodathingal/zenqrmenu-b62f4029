import { authHeaders } from "./auth";

const BASE_URL = import.meta.env.VITE_API_BASE_URL || "https://www.zenqrmenu.com";

// ─── Types ───

export interface ApiCategory {
  id: number;
  name: string;
}

export interface ApiMenuItem {
  id: number;
  name: string;
  price: number;
  description: string;
  category: number;
  is_available: boolean;
  image?: string;
}

// ─── Categories ───

export async function fetchCategories(): Promise<ApiCategory[]> {
  const res = await fetch(`${BASE_URL}/menu/api/categories/`, {
    headers: { Accept: "application/json", ...authHeaders() },
    credentials: "include",
  });
  if (res.status === 401) throw new Error("LOGIN_REQUIRED");
  if (!res.ok) throw new Error("Failed to fetch categories");
  return res.json();
}

export async function createCategory(name: string): Promise<ApiCategory> {
  const res = await fetch(`${BASE_URL}/menu/api/categories/`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json", ...authHeaders() },
    credentials: "include",
    body: JSON.stringify({ name }),
  });
  if (res.status === 401) throw new Error("LOGIN_REQUIRED");
  if (!res.ok) throw new Error("Failed to create category");
  return res.json();
}

export async function updateCategory(id: number, data: Partial<ApiCategory>): Promise<ApiCategory> {
  const res = await fetch(`${BASE_URL}/menu/api/categories/${id}/`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", Accept: "application/json", ...authHeaders() },
    credentials: "include",
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Failed to update category");
  return res.json();
}

export async function deleteCategory(id: number): Promise<void> {
  const res = await fetch(`${BASE_URL}/menu/api/categories/${id}/`, {
    method: "DELETE",
    headers: { ...authHeaders() },
    credentials: "include",
  });
  if (!res.ok) throw new Error("Failed to delete category");
}

// ─── Menu Items ───

export async function fetchMenuItems(): Promise<ApiMenuItem[]> {
  const res = await fetch(`${BASE_URL}/menu/api/items/`, {
    headers: { Accept: "application/json", ...authHeaders() },
    credentials: "include",
  });
  if (res.status === 401) throw new Error("LOGIN_REQUIRED");
  if (!res.ok) throw new Error("Failed to fetch menu items");
  return res.json();
}

export async function createMenuItem(data: Omit<ApiMenuItem, "id">): Promise<ApiMenuItem> {
  const res = await fetch(`${BASE_URL}/menu/api/items/`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json", ...authHeaders() },
    credentials: "include",
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Failed to create menu item");
  return res.json();
}

export async function updateMenuItem(id: number, data: Partial<ApiMenuItem>): Promise<ApiMenuItem> {
  const res = await fetch(`${BASE_URL}/menu/api/items/${id}/`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", Accept: "application/json", ...authHeaders() },
    credentials: "include",
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Failed to update menu item");
  return res.json();
}

export async function deleteMenuItem(id: number): Promise<void> {
  const res = await fetch(`${BASE_URL}/menu/api/items/${id}/`, {
    method: "DELETE",
    headers: { ...authHeaders() },
    credentials: "include",
  });
  if (!res.ok) throw new Error("Failed to delete menu item");
}
