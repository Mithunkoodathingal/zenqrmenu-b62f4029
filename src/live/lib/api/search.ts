import { apiClient } from "@live/lib/apiClient";

// TODO(backend-contract)
const P = { search: "/menu/api/search/" };

export type SearchEntity =
  | "order" | "customer" | "payment" | "receipt" | "refund"
  | "delivery_partner" | "menu_item" | "table" | "staff";

export interface SearchResult {
  entity: SearchEntity;
  id: number | string;
  title: string;
  subtitle?: string;
  url?: string;
}

export const searchApi = {
  query: async (q: string, entities?: SearchEntity[]): Promise<SearchResult[]> => {
    if (!q.trim()) return [];
    try {
      return await apiClient.get<SearchResult[]>(P.search, {
        query: { q, entities: entities?.join(",") },
      });
    } catch {
      return [];
    }
  },
};
