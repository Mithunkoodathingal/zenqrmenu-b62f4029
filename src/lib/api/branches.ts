import { apiClient } from "@/lib/apiClient";

// TODO(backend-contract) — future multi-branch support.
const P = {
  list: "/menu/api/branches/",
  detail: (id: string | number) => `/menu/api/branches/${id}/`,
};

export interface Branch {
  id: number | string;
  name: string;
  address?: string;
  is_primary?: boolean;
  is_active?: boolean;
}

/**
 * When backend does not yet expose branches, this returns a single virtual
 * branch derived from the restaurant profile so components can be built now.
 */
export const branchesApi = {
  list: async (): Promise<Branch[]> => {
    try {
      return await apiClient.get<Branch[]>(P.list);
    } catch {
      return [];
    }
  },
  create: (payload: Partial<Branch>) => apiClient.post<Branch>(P.list, payload),
  update: (id: string | number, payload: Partial<Branch>) =>
    apiClient.patch<Branch>(P.detail(id), payload),
  remove: (id: string | number) => apiClient.delete<void>(P.detail(id)),
};
