import { useState, type ReactNode } from "react";
import { Link } from "@live/router-compat";
import { type LucideIcon, PanelLeftClose, PanelLeftOpen, Menu, Search, Bell, LogOut, ChevronDown, Store } from "lucide-react";
import BrandMark from "@live/components/BrandMark";
import ThemeToggle from "@live/components/ThemeToggle";
import { Button } from "@live/components/ui/button";
import { Badge } from "@live/components/ui/badge";
import { Sheet, SheetContent, SheetTitle } from "@live/components/ui/sheet";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@live/components/ui/dropdown-menu";
import { Tooltip, TooltipContent, TooltipTrigger } from "@live/components/ui/tooltip";
import { cn } from "@live/lib/utils";

const GROUPS = [
  { name: "Overview", keys: ["overview", "analytics"] },
  { name: "Operations", keys: ["orders", "kitchen", "dispatch", "catering", "partners", "delivery"] },
  { name: "Menu & Ordering", keys: ["menu", "qr", "recipes"] },
  { name: "Inventory", keys: ["inventory"] },
  { name: "Business", keys: ["branches", "staff", "restaurant", "location"] },
  { name: "Marketing", keys: ["coupons", "marketing", "reviews", "notifications"] },
  { name: "Finance", keys: ["wallet", "payments", "payment-history", "refunds", "receipts", "subscription", "reports"] },
];

export interface PortalItem { key: string; label: string; icon: LucideIcon }
interface Props {
  items: PortalItem[]; active: string; onSelect: (key: string) => void; children: ReactNode;
  restaurantName: string; accountLabel: string; pendingCount: number; demo: boolean;
  onSearch: () => void; onLogout: () => void; branchPicker?: ReactNode;
}

export default function PortalShell({ items, active, onSelect, children, restaurantName, accountLabel, pendingCount, demo, onSearch, onLogout, branchPicker }: Props) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const select = (key: string) => { onSelect(key); setMobileOpen(false); };
  const navigation = (small: boolean) => <nav aria-label="Restaurant navigation" className="flex-1 overflow-y-auto sidebar-scroll px-3 py-4">
    {GROUPS.filter(group => group.keys.some(key => items.some(i => i.key === key))).map(group => <div key={group.name} className="mb-4">
      {!small && <p className="px-3 pb-2 text-[11px] font-semibold uppercase text-muted-foreground">{group.name}</p>}
      {group.keys.map(key => {
        const item = items.find(i => i.key === key);
        if (!item) return null;
        const control = <Button key={key} variant="ghost" onClick={() => select(key)} aria-current={active === key ? "page" : undefined}
          aria-label={item.label}
          className={cn("mb-0.5 w-full justify-start h-10 px-3", small && "justify-center px-0", active === key ? "bg-accent text-accent-foreground" : "text-muted-foreground")}>
          <item.icon className="h-4 w-4 shrink-0" />
          {!small && <><span className="truncate flex-1 text-left">{item.label}</span>{key === "orders" && pendingCount > 0 && <Badge className="px-1.5 text-[10px]">{pendingCount}</Badge>}</>}
        </Button>;
        return small ? <Tooltip key={key}><TooltipTrigger asChild>{control}</TooltipTrigger><TooltipContent side="right">{item.label}</TooltipContent></Tooltip> : control;
      })}
    </div>)}
  </nav>;

  return <div className="min-h-screen bg-background">
    <aside className={cn("hidden lg:flex fixed inset-y-0 left-0 z-40 flex-col border-r bg-card", collapsed ? "w-20" : "w-64")}>
      <Link to="/" aria-label="OrbitDine home" className="h-20 px-5 flex items-center border-b"><BrandMark compact={collapsed} /></Link>
      {navigation(collapsed)}
      <div className="border-t p-3"><Button variant="ghost" className="w-full text-muted-foreground" aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"} onClick={() => setCollapsed(!collapsed)}>
        {collapsed ? <PanelLeftOpen /> : <><PanelLeftClose /><span>Collapse sidebar</span></>}
      </Button></div>
    </aside>
    <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
      <SheetContent side="left" className="flex flex-col p-0 w-72 max-w-[90vw]">
        <SheetTitle className="p-5 border-b"><BrandMark /></SheetTitle>
        {navigation(false)}
      </SheetContent>
    </Sheet>
    <div className={cn("min-w-0", collapsed ? "lg:ml-20" : "lg:ml-64")}>
      <header className="sticky top-0 z-30 border-b bg-card">
        <div className="flex min-h-20 items-center justify-between gap-3 px-4 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <Button variant="ghost" size="icon" className="lg:hidden shrink-0" aria-label="Open restaurant navigation" onClick={() => setMobileOpen(true)}><Menu /></Button>
            <div className="min-w-0"><p className="text-xs text-muted-foreground">Restaurant portal</p><p className="font-semibold truncate max-w-[45vw] sm:max-w-xs">{restaurantName}</p></div>
            {demo && <Badge variant="outline" className="text-primary border-primary/30">Demo</Badge>}
          </div>
          <div className="flex items-center gap-1 sm:gap-2">
            <Button variant="ghost" size="icon" aria-label="Search restaurant" title="Search restaurant" onClick={onSearch}><Search /></Button>
            {items.some(i => i.key === "notifications") && <Button variant="ghost" size="icon" aria-label="Notifications" title="Notifications" onClick={() => select("notifications")}><Bell /></Button>}
            <span className="hidden sm:inline-flex"><ThemeToggle size="icon" /></span>
            <DropdownMenu><DropdownMenuTrigger asChild><Button variant="ghost" aria-label="Account menu" className="px-1.5 sm:px-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-secondary text-secondary-foreground font-semibold">{accountLabel[0]?.toUpperCase() || "O"}</span><ChevronDown className="hidden sm:block" />
            </Button></DropdownMenuTrigger><DropdownMenuContent align="end" className="w-56">
              <p className="p-2 text-xs text-muted-foreground break-all">{accountLabel}</p>
              {items.some(i => i.key === "restaurant") && <DropdownMenuItem onClick={() => select("restaurant")}><Store className="mr-2 h-4 w-4" />Restaurant settings</DropdownMenuItem>}
              {items.some(i => i.key === "subscription") && <DropdownMenuItem onClick={() => select("subscription")}>Subscription</DropdownMenuItem>}
              <DropdownMenuItem onClick={onLogout}><LogOut className="mr-2 h-4 w-4" />Log out</DropdownMenuItem>
            </DropdownMenuContent></DropdownMenu>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 lg:px-8 pb-4">
          <div className="flex items-center gap-2"><span className="text-xs text-muted-foreground">Workspace</span><span className="text-muted-foreground">/</span><span className="text-sm font-medium">{items.find(i => i.key === active)?.label}</span></div>
          {branchPicker}
        </div>
      </header>
      <main className="min-w-0 p-4 lg:p-8">{children}</main>
    </div>
  </div>;
}