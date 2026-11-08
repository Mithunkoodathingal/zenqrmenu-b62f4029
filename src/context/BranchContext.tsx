import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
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
/** Shared with the Branches screen so adding a branch refreshes the picker. */
export const BRANCH_LIST_KEY = ["branch-list"] as const;

/**
 * Multi-branch context. If the server has no branches API yet we derive one
 * virtual branch from the restaurant profile so downstream code can always
 * call useBranches() safely.
 */
export function BranchProvider({ children }: { children: ReactNode }) {
  const { data: restaurant } = useRestaurantProfile();
  const q = useQuery({
    queryKey: [...BRANCH_LIST_KEY, restaurant?.id],
    queryFn: () => branchesApi.list().catch(() => [] as Branch[]),
    enabled: !!restaurant?.id,
    staleTime: 60_000,
  });
  const branches = useMemo<Branch[]>(() => {
    const remote = (q.data ?? []).filter((b) => b.is_active !== false);
    if (remote.length) return remote;
    return restaurant?.id
      ? [{ id: restaurant.id, name: restaurant.name || "Main", address: (restaurant as { address?: string }).address, is_primary: true, is_active: true }]
      : [];
  }, [q.data, restaurant]);

  const [activeId, setActiveId] = useState<string | null>(() => localStorage.getItem(STORAGE_KEY));
  const activeBranch = branches.find((b) => String(b.id) === activeId) ?? branches.find((b) => b.is_primary) ?? branches[0] ?? null;

  useEffect(() => {
    if (activeBranch && String(activeBranch.id) !== activeId) setActiveId(String(activeBranch.id));
  }, [activeBranch, activeId]);

  const setActiveBranch = useCallback((b: Branch) => {
    setActiveId(String(b.id));
    localStorage.setItem(STORAGE_KEY, String(b.id));
  }, []);

  return (
    <Ctx.Provider value={{ branches, activeBranch, setActiveBranch, isMultiBranch: branches.length > 1, loading: q.isLoading }}>
      {children}
    </Ctx.Provider>
  );
}

export function useBranches() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useBranches must be used inside <BranchProvider>");
  return ctx;
}
