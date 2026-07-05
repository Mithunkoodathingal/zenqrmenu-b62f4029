import { Building2 } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useBranches } from "@/context/BranchContext";

/** Renders only when the tenant has multiple branches. Safe no-op otherwise. */
export function BranchSelector() {
  const { branches, activeBranch, setActiveBranch, isMultiBranch } = useBranches();
  if (!isMultiBranch || !activeBranch) return null;
  return (
    <div className="flex items-center gap-2">
      <Building2 className="h-4 w-4 text-muted-foreground" />
      <Select value={String(activeBranch.id)} onValueChange={(v) => {
        const b = branches.find((x) => String(x.id) === v);
        if (b) setActiveBranch(b);
      }}>
        <SelectTrigger className="w-[180px]"><SelectValue /></SelectTrigger>
        <SelectContent>
          {branches.map((b) => <SelectItem key={b.id} value={String(b.id)}>{b.name}</SelectItem>)}
        </SelectContent>
      </Select>
    </div>
  );
}
