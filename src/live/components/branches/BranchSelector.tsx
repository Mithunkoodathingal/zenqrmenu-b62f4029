import { Building2, Lock } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@live/components/ui/select";
import { useBranches } from "@live/context/BranchContext";

/**
 * Branch picker for the portal header. Owners switch branch (or "All branches" where a screen
 * allows it); branch staff see their branch as a fixed label. Renders nothing for single-branch owners.
 */
export function BranchSelector({ allowAll = false }: { allowAll?: boolean }) {
  const { branches, activeBranch, setActiveBranch, isMultiBranch, allBranches, setAllBranches, lockedBranch } = useBranches();
  if (lockedBranch)
    return (
      <div className="flex items-center gap-1.5 rounded-md border bg-secondary px-2.5 py-1.5 text-xs font-medium" title="You work at this branch">
        <Lock className="h-3.5 w-3.5 text-muted-foreground" /> <span className="truncate max-w-40">{lockedBranch.name}</span>
      </div>
    );
  if (!isMultiBranch || !activeBranch) return null;
  const value = allowAll && allBranches ? "all" : String(activeBranch.id);
  return (
    <div className="flex items-center gap-2">
      <Building2 className="h-4 w-4 text-muted-foreground" />
      <Select value={value} onValueChange={(v) => {
        if (v === "all") return setAllBranches(true);
        const b = branches.find((x) => String(x.id) === v);
        if (b) { setActiveBranch(b); setAllBranches(false); }
      }}>
        <SelectTrigger className="w-[180px]" aria-label="Branch"><SelectValue /></SelectTrigger>
        <SelectContent>
          {allowAll && <SelectItem value="all">All branches</SelectItem>}
          {branches.map((b) => <SelectItem key={b.id} value={String(b.id)}>{b.name}</SelectItem>)}
        </SelectContent>
      </Select>
    </div>
  );
}
