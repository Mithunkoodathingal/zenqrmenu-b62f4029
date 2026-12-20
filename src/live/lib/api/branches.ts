// Branch selector adapter. The single source of the branch URL is
// `plannedApi` (/api/branches/) — do not define branch URLs anywhere else.
import { plannedApi, isNotAvailable, type BranchRow } from "@live/lib/api/planned";

export interface Branch {
  id: number | string;
  name: string;
  address?: string;
  is_primary?: boolean;
  is_active?: boolean;
}

const toBranch = (b: BranchRow): Branch => ({
  id: b.id, name: b.name, address: b.address, is_primary: b.is_main, is_active: b.is_active,
});

export const branchesApi = {
  /** Empty list while the server has no branch API (selector hides itself). */
  list: async (): Promise<Branch[]> => {
    try {
      const rows = await plannedApi.branches();
      return (Array.isArray(rows) ? rows : []).map(toBranch);
    } catch (e) {
      if (isNotAvailable(e)) return [];
      throw e;
    }
  },
};
