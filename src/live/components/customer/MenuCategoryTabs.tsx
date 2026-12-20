// Sticky category tabs — auto-highlights based on scroll or manual click.
import { useEffect, useRef, useState } from "react";
import { cn } from "@live/lib/utils";

interface Category { id: string | number; name: string; count?: number }

interface Props {
  categories: Category[];
  activeId?: string | number;
  onSelect: (id: string | number) => void;
  className?: string;
}

export function MenuCategoryTabs({ categories, activeId, onSelect, className }: Props) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [pinned, setPinned] = useState(false);

  useEffect(() => {
    const el = scrollerRef.current?.parentElement;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => setPinned(e.intersectionRatio < 1),
      { threshold: [1] }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  // Scroll active tab into view.
  useEffect(() => {
    const active = scrollerRef.current?.querySelector<HTMLElement>(`[data-cat="${activeId}"]`);
    active?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  }, [activeId]);

  return (
    <div className={cn(
      "sticky top-0 z-20 -mx-4 px-4 border-b bg-background/95 backdrop-blur transition-shadow",
      pinned && "shadow-sm",
      className,
    )}>
      <div ref={scrollerRef} className="flex gap-1 overflow-x-auto no-scrollbar py-2">
        {categories.map((c) => {
          const active = String(c.id) === String(activeId);
          return (
            <button
              key={c.id}
              data-cat={c.id}
              onClick={() => onSelect(c.id)}
              className={cn(
                "shrink-0 px-3 py-1.5 rounded-full text-sm font-medium transition-colors border",
                active ? "bg-primary text-primary-foreground border-primary" : "bg-background border-border text-muted-foreground hover:text-foreground"
              )}
            >
              {c.name}
              {c.count != null && <span className="ml-1 opacity-70">({c.count})</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}
