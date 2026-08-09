import { http } from "./client";
import type { Category, FoodItem, RestaurantTable } from "./types";

export interface PublicTableMenu {
  restaurant: Record<string, unknown> & { id?: number; name: string };
  table_number?: string | number;
  categories: Category[];
  items: FoodItem[];
  [key: string]: unknown;
}

export const menuApi = {
  // ─── Categories ───
  categories: () => http.get<Category[] | { categories: Category[] }>("/menu/api/categories/"),
  createCategory: (payload: { name: string } & Record<string, unknown>) =>
    http.post<Category>("/menu/api/categories/", payload),
  updateCategory: (id: number | string, payload: Record<string, unknown>) =>
    http.patch<Category>(`/menu/api/categories/${id}/`, payload),
  deleteCategory: (id: number | string) => http.delete(`/menu/api/categories/${id}/`),

  // ─── Food items ───
  items: () => http.get<FoodItem[] | { items: FoodItem[] }>("/menu/api/items/"),
  createItem: (payload: FormData | Record<string, unknown>) =>
    http.post<FoodItem>("/menu/api/items/", payload),
  updateItem: (id: number | string, payload: FormData | Record<string, unknown>) =>
    http.patch<FoodItem>(`/menu/api/items/${id}/`, payload),
  deleteItem: (id: number | string) => http.delete(`/menu/api/items/${id}/`),

  // ─── Tables ───
  tables: () => http.get<RestaurantTable[] | { tables: RestaurantTable[] }>("/menu/api/tables/"),
  createTable: (payload: { table_number: number | string }) =>
    http.post<RestaurantTable>("/menu/api/tables/", payload),
  deleteTable: (tableId: number | string) => http.delete(`/menu/api/tables/${tableId}/`),

  /** PUBLIC — QR customer menu. No JWT. */
  publicTableMenu: (tableId: number | string) =>
    http.get<PublicTableMenu>(`/menu/api/table/${tableId}/`, { skipAuth: true }),
};
