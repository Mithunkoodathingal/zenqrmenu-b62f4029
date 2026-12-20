import { useState } from "react";
import { Button } from "@live/components/ui/button";
import { ChevronDown, ChevronRight, Copy } from "lucide-react";
import { notify } from "@live/lib/notify";

interface Props {
  data: unknown;
  title?: string;
  collapsible?: boolean;
  defaultOpen?: boolean;
}

export function JsonViewer({ data, title = "Technical Details", collapsible = true, defaultOpen = false }: Props) {
  const [open, setOpen] = useState(defaultOpen);
  const json = JSON.stringify(data ?? {}, null, 2);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(json);
      notify.success("Copied to clipboard");
    } catch {
      notify.error("Copy failed");
    }
  };

  return (
    <div className="rounded-lg border bg-muted/30">
      <div className="flex items-center justify-between px-3 py-2 border-b">
        {collapsible ? (
          <button onClick={() => setOpen(!open)} className="flex items-center gap-2 text-sm font-medium">
            {open ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
            {title}
          </button>
        ) : (
          <span className="text-sm font-medium">{title}</span>
        )}
        {(open || !collapsible) && (
          <Button size="sm" variant="ghost" onClick={copy}>
            <Copy className="h-3.5 w-3.5 mr-1" /> Copy
          </Button>
        )}
      </div>
      {(open || !collapsible) && (
        <pre className="text-xs p-3 overflow-auto max-h-80 font-mono leading-relaxed">{json}</pre>
      )}
    </div>
  );
}
