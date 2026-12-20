// Full QR customization panel — Logo / Pattern / Eyes / Colors / Frame.
// Emits a QRCustomConfig upward; layout & spacing match the app's card + accordion style.
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@live/components/ui/accordion";
import { Switch } from "@live/components/ui/switch";
import { RadioGroup, RadioGroupItem } from "@live/components/ui/radio-group";
import { Label } from "@live/components/ui/label";
import { Input } from "@live/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@live/components/ui/select";
import { Image as ImageIcon, Grid3x3, Target, SlidersHorizontal, Frame as FrameIcon } from "lucide-react";
import { ColorField } from "./ColorField";
import {
  EYE_INNER_OPTIONS,
  EYE_OUTER_OPTIONS,
  FONT_OPTIONS,
  FRAME_DESIGN_OPTIONS,
  PATTERN_OPTIONS,
  type EyeInnerType,
  type EyeOuterType,
  type FrameDesign,
  type PatternType,
  type QRCustomConfig,
} from "./qrConfig";

interface Props {
  config: QRCustomConfig;
  onChange: (next: QRCustomConfig) => void;
  restaurantLogoUrl?: string | null;
}

// Small preview swatch that mimics a pattern/eye/frame choice.
const SwatchButton = ({
  active,
  onClick,
  children,
  title,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
  title?: string;
}) => (
  <button
    type="button"
    title={title}
    onClick={onClick}
    className={
      "relative flex h-12 w-12 items-center justify-center rounded-md border transition-all " +
      (active
        ? "border-primary ring-2 ring-primary/40 bg-primary/5"
        : "border-border hover:border-primary/40 bg-background")
    }
  >
    {children}
  </button>
);

const patternPreview = (t: PatternType) => {
  // Tiny visual hint per pattern.
  const dotShape =
    t === "dots" ? "rounded-full"
    : t === "rounded" || t === "extra-rounded" ? "rounded-[3px]"
    : t === "classy-rounded" ? "rounded-tl-[4px] rounded-br-[4px]"
    : t === "classy" ? "rounded-tl-sm rounded-br-sm"
    : "";
  return (
    <div className="grid grid-cols-3 gap-[2px]">
      {Array.from({ length: 9 }).map((_, i) => (
        <span key={i} className={`h-2 w-2 bg-foreground ${dotShape}`} />
      ))}
    </div>
  );
};

const eyeOuterPreview = (t: EyeOuterType) => (
  <div
    className={
      "h-7 w-7 border-2 border-foreground " +
      (t === "extra-rounded" ? "rounded-lg" : t === "dot" ? "rounded-full" : "")
    }
  />
);

const eyeInnerPreview = (t: EyeInnerType) => (
  <div className={"h-4 w-4 bg-foreground " + (t === "dot" ? "rounded-full" : "")} />
);

const framePreview = (t: FrameDesign) => {
  const radius =
    t === "none" ? "" : t === "simple" ? "rounded-sm" : t === "rounded" ? "rounded-lg" : t === "banner" ? "rounded" : "rounded-2xl";
  return (
    <div className={`flex h-9 w-9 flex-col items-center justify-center border-2 border-foreground ${radius}`}>
      <div className="h-3 w-3 border border-foreground" />
      <span className="mt-[2px] text-[6px] font-bold">ME</span>
    </div>
  );
};

export function QRCustomizerPanel({ config, onChange, restaurantLogoUrl }: Props) {
  const set = <K extends keyof QRCustomConfig>(key: K, patch: Partial<QRCustomConfig[K]>) =>
    onChange({ ...config, [key]: { ...config[key], ...patch } });

  return (
    <Accordion type="multiple" defaultValue={["logo", "pattern", "eyes", "colors", "frame"]} className="space-y-3">
      {/* ---------- Logo ---------- */}
      <AccordionItem value="logo" className="rounded-lg border bg-card px-4">
        <AccordionTrigger className="hover:no-underline">
          <span className="flex items-center gap-2 text-sm font-semibold">
            <ImageIcon className="h-4 w-4 text-primary" /> Logo
          </span>
        </AccordionTrigger>
        <AccordionContent className="pt-2">
          <div className="flex items-center justify-between rounded-md border bg-background px-3 py-2">
            <div>
              <Label className="text-sm">Show logo in center</Label>
              <p className="text-xs text-muted-foreground">Uses your restaurant logo</p>
            </div>
            <Switch
              checked={config.logo.enabled}
              onCheckedChange={(v) => set("logo", { enabled: v })}
            />
          </div>
          {config.logo.enabled && (
            <div className="mt-3 flex items-center gap-3 rounded-md border bg-background px-3 py-2">
              <div className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-md border bg-muted">
                {restaurantLogoUrl ? (
                  <img src={restaurantLogoUrl} alt="Restaurant logo" className="h-full w-full object-cover" />
                ) : (
                  <ImageIcon className="h-6 w-6 text-muted-foreground" />
                )}
              </div>
              <p className="text-xs text-muted-foreground">
                {restaurantLogoUrl
                  ? "Restaurant logo will appear at the center of the QR."
                  : "Upload a logo in Restaurant Settings to display it here."}
              </p>
            </div>
          )}
        </AccordionContent>
      </AccordionItem>

      {/* ---------- Pattern ---------- */}
      <AccordionItem value="pattern" className="rounded-lg border bg-card px-4">
        <AccordionTrigger className="hover:no-underline">
          <span className="flex items-center gap-2 text-sm font-semibold">
            <Grid3x3 className="h-4 w-4 text-primary" /> Pattern
          </span>
        </AccordionTrigger>
        <AccordionContent className="pt-2">
          <div className="flex flex-wrap gap-2">
            {PATTERN_OPTIONS.map((p) => (
              <SwatchButton
                key={p.value}
                active={config.pattern.type === p.value}
                onClick={() => set("pattern", { type: p.value })}
                title={p.label}
              >
                {patternPreview(p.value)}
              </SwatchButton>
            ))}
          </div>
        </AccordionContent>
      </AccordionItem>

      {/* ---------- Eyes ---------- */}
      <AccordionItem value="eyes" className="rounded-lg border bg-card px-4">
        <AccordionTrigger className="hover:no-underline">
          <span className="flex items-center gap-2 text-sm font-semibold">
            <Target className="h-4 w-4 text-primary" /> Eyes
          </span>
        </AccordionTrigger>
        <AccordionContent className="space-y-4 pt-2">
          <div>
            <Label className="mb-2 block text-xs uppercase tracking-wide text-muted-foreground">Outer shape</Label>
            <div className="flex flex-wrap gap-2">
              {EYE_OUTER_OPTIONS.map((o) => (
                <SwatchButton
                  key={o.value}
                  active={config.eyes.outerType === o.value}
                  onClick={() => set("eyes", { outerType: o.value })}
                  title={o.label}
                >
                  {eyeOuterPreview(o.value)}
                </SwatchButton>
              ))}
            </div>
          </div>
          <div>
            <Label className="mb-2 block text-xs uppercase tracking-wide text-muted-foreground">Inner shape</Label>
            <div className="flex flex-wrap gap-2">
              {EYE_INNER_OPTIONS.map((o) => (
                <SwatchButton
                  key={o.value}
                  active={config.eyes.innerType === o.value}
                  onClick={() => set("eyes", { innerType: o.value })}
                  title={o.label}
                >
                  {eyeInnerPreview(o.value)}
                </SwatchButton>
              ))}
            </div>
          </div>
        </AccordionContent>
      </AccordionItem>

      {/* ---------- Colors ---------- */}
      <AccordionItem value="colors" className="rounded-lg border bg-card px-4">
        <AccordionTrigger className="hover:no-underline">
          <span className="flex items-center gap-2 text-sm font-semibold">
            <SlidersHorizontal className="h-4 w-4 text-primary" /> Colors
          </span>
        </AccordionTrigger>
        <AccordionContent className="space-y-4 pt-2">
          {/* Background */}
          <div className="rounded-md border p-3">
            <Label className="mb-2 block text-xs uppercase tracking-wide text-muted-foreground">Background</Label>
            <ColorField
              label="Background color"
              value={config.background.color}
              onChange={(c) => set("background", { color: c })}
            />
          </div>

          {/* Pattern colors */}
          <div className="rounded-md border p-3 space-y-3">
            <Label className="block text-xs uppercase tracking-wide text-muted-foreground">Pattern</Label>
            <RadioGroup
              value={config.pattern.mode}
              onValueChange={(v) => set("pattern", { mode: v as "single" | "gradient" })}
              className="flex gap-4"
            >
              <div className="flex items-center gap-2">
                <RadioGroupItem value="single" id="pat-single" />
                <Label htmlFor="pat-single" className="text-sm">Single</Label>
              </div>
              <div className="flex items-center gap-2">
                <RadioGroupItem value="gradient" id="pat-gradient" />
                <Label htmlFor="pat-gradient" className="text-sm">Gradient</Label>
              </div>
            </RadioGroup>
            {config.pattern.mode === "single" ? (
              <ColorField
                label="Pattern color"
                value={config.pattern.color}
                onChange={(c) => set("pattern", { color: c })}
              />
            ) : (
              <div className="space-y-2">
                <Select
                  value={config.pattern.gradientType}
                  onValueChange={(v) => set("pattern", { gradientType: v as "linear" | "radial" })}
                >
                  <SelectTrigger className="h-9">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="linear">Linear</SelectItem>
                    <SelectItem value="radial">Radial</SelectItem>
                  </SelectContent>
                </Select>
                <ColorField
                  label="Start color"
                  value={config.pattern.gradientStart}
                  onChange={(c) => set("pattern", { gradientStart: c })}
                />
                <ColorField
                  label="End color"
                  value={config.pattern.gradientEnd}
                  onChange={(c) => set("pattern", { gradientEnd: c })}
                />
              </div>
            )}
          </div>

          {/* Eye colors */}
          <div className="rounded-md border p-3 space-y-3">
            <div className="flex items-center justify-between">
              <Label className="block text-xs uppercase tracking-wide text-muted-foreground">Eye color</Label>
              <Switch
                checked={config.eyes.enabled}
                onCheckedChange={(v) => set("eyes", { enabled: v })}
              />
            </div>
            {config.eyes.enabled && (
              <>
                <ColorField
                  label="Inner color"
                  value={config.eyes.innerColor}
                  onChange={(c) => set("eyes", { innerColor: c })}
                />
                <ColorField
                  label="Outer color"
                  value={config.eyes.outerColor}
                  onChange={(c) => set("eyes", { outerColor: c })}
                />
              </>
            )}
          </div>
        </AccordionContent>
      </AccordionItem>

      {/* ---------- Frame ---------- */}
      <AccordionItem value="frame" className="rounded-lg border bg-card px-4">
        <AccordionTrigger className="hover:no-underline">
          <span className="flex items-center gap-2 text-sm font-semibold">
            <FrameIcon className="h-4 w-4 text-primary" /> Frame
          </span>
        </AccordionTrigger>
        <AccordionContent className="space-y-4 pt-2">
          <div>
            <Label className="mb-2 block text-xs uppercase tracking-wide text-muted-foreground">Design</Label>
            <div className="flex flex-wrap gap-2">
              {FRAME_DESIGN_OPTIONS.map((f) => (
                <SwatchButton
                  key={f.value}
                  active={config.frame.design === f.value}
                  onClick={() => set("frame", { design: f.value })}
                  title={f.label}
                >
                  {framePreview(f.value)}
                </SwatchButton>
              ))}
            </div>
          </div>

          {config.frame.design !== "none" && (
            <>
              {/* Frame color */}
              <div className="rounded-md border p-3 space-y-3">
                <Label className="block text-xs uppercase tracking-wide text-muted-foreground">Frame color</Label>
                <RadioGroup
                  value={config.frame.mode}
                  onValueChange={(v) => set("frame", { mode: v as "single" | "gradient" })}
                  className="flex gap-4"
                >
                  <div className="flex items-center gap-2">
                    <RadioGroupItem value="single" id="frm-single" />
                    <Label htmlFor="frm-single" className="text-sm">Single</Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <RadioGroupItem value="gradient" id="frm-gradient" />
                    <Label htmlFor="frm-gradient" className="text-sm">Gradient</Label>
                  </div>
                </RadioGroup>
                {config.frame.mode === "single" ? (
                  <ColorField
                    label="Color"
                    value={config.frame.color}
                    onChange={(c) => set("frame", { color: c })}
                  />
                ) : (
                  <div className="space-y-2">
                    <Select
                      value={config.frame.gradientType}
                      onValueChange={(v) => set("frame", { gradientType: v as "linear" | "radial" })}
                    >
                      <SelectTrigger className="h-9">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="linear">Linear</SelectItem>
                        <SelectItem value="radial">Radial</SelectItem>
                      </SelectContent>
                    </Select>
                    <ColorField
                      label="Start color"
                      value={config.frame.gradientStart}
                      onChange={(c) => set("frame", { gradientStart: c })}
                    />
                    <ColorField
                      label="End color"
                      value={config.frame.gradientEnd}
                      onChange={(c) => set("frame", { gradientEnd: c })}
                    />
                  </div>
                )}
              </div>

              {/* Text */}
              <div className="rounded-md border p-3 space-y-3">
                <Label className="block text-xs uppercase tracking-wide text-muted-foreground">Text</Label>
                <div className="space-y-2">
                  <div>
                    <Label className="text-xs text-muted-foreground">Label</Label>
                    <Input
                      value={config.frame.text}
                      onChange={(e) => set("frame", { text: e.target.value.slice(0, 24) })}
                      placeholder="SCAN ME"
                      className="h-9"
                    />
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Font</Label>
                    <Select
                      value={config.frame.font}
                      onValueChange={(v) => set("frame", { font: v })}
                    >
                      <SelectTrigger className="h-9">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {FONT_OPTIONS.map((f) => (
                          <SelectItem key={f} value={f} style={{ fontFamily: `"${f}", sans-serif` }}>
                            {f}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <ColorField
                    label="Text color"
                    value={config.frame.textColor}
                    onChange={(c) => set("frame", { textColor: c })}
                  />
                </div>
              </div>
            </>
          )}
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
