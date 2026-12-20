// Themed color field: hex text input + native color swatch. Kept small so it
// composes inside the QR customizer accordion sections.
import { Input } from "@live/components/ui/input";

interface Props {
  label: string;
  value: string;
  onChange: (hex: string) => void;
}

const normalize = (v: string) => {
  const t = v.trim();
  if (!t) return "#000000";
  return t.startsWith("#") ? t : `#${t}`;
};

export function ColorField({ label, value, onChange }: Props) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-md border bg-background px-3 py-2">
      <span className="text-sm text-muted-foreground">{label}</span>
      <div className="flex items-center gap-2">
        <Input
          value={value}
          onChange={(e) => onChange(normalize(e.target.value))}
          className="h-8 w-24 font-mono text-xs uppercase"
          maxLength={7}
        />
        <label className="relative h-8 w-10 cursor-pointer overflow-hidden rounded-md border">
          <span className="block h-full w-full" style={{ background: value }} />
          <input
            type="color"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
          />
        </label>
      </div>
    </div>
  );
}
