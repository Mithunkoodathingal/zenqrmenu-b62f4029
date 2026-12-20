import { Orbit } from "lucide-react";
import { BRAND } from "@live/lib/brand";
import { cn } from "@live/lib/utils";

export default function BrandMark({ compact = false, className }: { compact?: boolean; className?: string }) {
  return <span className={cn("inline-flex items-center gap-2.5 shrink-0", className)}>
    {BRAND.logoUrl ? <img src={BRAND.logoUrl} alt="" className="h-9 w-9 object-contain" /> :
      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground"><Orbit className="h-6 w-6" strokeWidth={1.8} /></span>}
    <span className={cn("text-xl font-extrabold text-foreground", compact && "sr-only")}>{BRAND.name}</span>
  </span>;
}