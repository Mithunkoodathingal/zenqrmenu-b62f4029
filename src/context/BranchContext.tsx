import { createContext, ReactNode, useCallback, useContext, useEffect, useState } from "react";
import { branchesApi, type Branch } from "@/lib/api/branches";
import { useRestaurantProfile } from "@/hooks/useRestaurantData";

interface BranchContextValue {
  branches: Branch[];
  activeBranch: Branch | null;
  setActiveBranch: (branch: Branch) => void;
  isMultiBranch: boolean;
  loading: boolean;
}

const Ctx = createContext<BranchContextValue | null>(null);
const STORAGE_KEY = "zen_active_branch_id";

/**
 * Future-ready multi-branch context. If backend has no /branches yet we
 * derive a single virtual branch from the current restaurant profile so
 * downstream code can always call useBranches() safely.
 */
export function BranchProvider({ children }: { children: ReactNode }) {
  const { data: restaurant } = useRestaurantProfile();
  const [branches, setBranches] = useState<Branch[]>([]);
  const [activeBranch, setActive] = useState<Branch | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const remote = await branchesApi.list().catch(() => [] as Branch[]);
      const list = remote.length
        ? remote
        : restaurant?.id
          ? [{ id: restaurant.id, name: restaurant.name || "Main", address: (restaurant as any).address, is_primary: true, is_active: true } as Branch]
          : [];
      if (cancelled) return;
      setBranches(list);
      const savedId = localStorage.getItem(STORAGE_KEY);
      const saved = savedId ? list.find((b) => String(b.id) === savedId) : null;
      setActive(saved || list[0] || null);
      setLoading(false);
    })();
    return () => { cancelled = true; };
  }, [restaurant?.id, restaurant]);

  const setActiveBranch = useCallback((b: Branch) => {
    setActive(b);
    localStorage.setItem(STORAGE_KEY, String(b.id));
  }, []);

  return (
    <Ctx.Provider value={{ branches, activeBranch, setActiveBranch, isMultiBranch: branches.length > 1, loading }}>
      {children}
    </Ctx.Provider>
  );
}

export function useBranches() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useBranches must be used inside <BranchProvider>");
  return ctx;
}
