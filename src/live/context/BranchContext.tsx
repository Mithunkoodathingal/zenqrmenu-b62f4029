import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { branchesApi, type Branch } from "@live/lib/api/branches";
import { useRestaurantProfile } from "@live/hooks/useRestaurantData";
import { plannedApi } from "@live/lib/api/planned";
import { getToken } from "@live/lib/auth";

interface BranchContextValue {
  branches: Branch[];
  activeBranch: Branch | null;
  setActiveBranch: (branch: Branch) => void;
  isMultiBranch: boolean;
  loading: boolean;
  /** Owner chose "All branches" for the list screens. Never true for branch staff. */
  allBranches: boolean;
  setAllBranches: (on: boolean) => void;
  /** Set when the signed-in person is staff tied to one branch: they cannot switch. */
  lockedBranch: Branch | null;
}

const Ctx = createContext<BranchContextValue | null>(null);
const STORAGE_KEY = "zen_active_branch_id";
const ALL_KEY = "zen_branch_scope_all";
/** Shared with the Branches screen so adding a branch refreshes the picker. */
export const BRANCH_LIST_KEY = ["branch-list"] as const;

/**
 * Multi-branch context. If the server has no branches API yet we derive one
 * virtual branch from the restaurant profile so downstream code can always
 * call useBranches() safely.
 */
export function BranchProvider({ children }: { children: ReactNode }) {
  const { data: restaurant, isLoading: restaurantLoading } = useRestaurantProfile();
  const q = useQuery({
    queryKey: [...BRANCH_LIST_KEY, restaurant?.id],
    queryFn: () => branchesApi.list().catch(() => [] as Branch[]),
    enabled: !!restaurant?.id,
    staleTime: 60_000,
  });
  // Same key as the dashboard, so the staff identity is fetched once.
  const me = useQuery({ queryKey: ["staff-me"], queryFn: plannedApi.staffMe, retry: false, enabled: !!restaurant?.id && !!getToken() });
  const staffBranchId = me.data && me.data.role !== "owner" && me.data.branch_id ? String(me.data.branch_id) : null;

  const branches = useMemo<Branch[]>(() => {
    // Until the branch list has loaded there is nothing to pick from: a stand-in here would replace the saved choice.
    if (q.isPending) return [];
    const remote = (q.data ?? []).filter((b) => b.is_active !== false);
    const all = remote.length ? remote : restaurant?.id
      ? [{ id: restaurant.id, name: restaurant.name || "Main", address: (restaurant as { address?: string }).address, is_primary: true, is_active: true }]
      : [];
    return staffBranchId ? all.filter((b) => String(b.id) === staffBranchId) : all;
  }, [q.data, q.isPending, restaurant, staffBranchId]);

  const [activeId, setActiveId] = useState<string | null>(() => localStorage.getItem(STORAGE_KEY));
  const [all, setAll] = useState(() => localStorage.getItem(ALL_KEY) !== "0");
  const activeBranch = branches.find((b) => String(b.id) === activeId) ?? branches.find((b) => b.is_primary) ?? branches[0] ?? null;
  const lockedBranch = staffBranchId ? (branches[0] ?? null) : null;

  useEffect(() => {
    if (activeBranch && String(activeBranch.id) !== activeId) setActiveId(String(activeBranch.id));
  }, [activeBranch, activeId]);

  const setActiveBranch = useCallback((b: Branch) => {
    setActiveId(String(b.id));
    localStorage.setItem(STORAGE_KEY, String(b.id));
  }, []);
  const setAllBranches = useCallback((on: boolean) => { setAll(on); localStorage.setItem(ALL_KEY, on ? "1" : "0"); }, []);

  return (
    <Ctx.Provider value={{ branches, activeBranch, setActiveBranch, isMultiBranch: branches.length > 1, loading: restaurantLoading || (!!restaurant?.id && (q.isPending || (!!getToken() && me.isPending))), allBranches: all && !lockedBranch, setAllBranches, lockedBranch }}>
      {children}
    </Ctx.Provider>
  );
}

export function useBranches() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useBranches must be used inside <BranchProvider>");
  return ctx;
}
