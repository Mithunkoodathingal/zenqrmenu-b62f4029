import { useCallback, useMemo, useRef, useState } from "react";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@live/components/ui/dialog";
import { Button } from "@live/components/ui/button";
import { Input } from "@live/components/ui/input";
import { Label } from "@live/components/ui/label";
import { Textarea } from "@live/components/ui/textarea";
import { Card } from "@live/components/ui/card";
import { Progress } from "@live/components/ui/progress";
import { useToast } from "@live/hooks/use-toast";
import { Loader2, Sparkles, Upload, Trash2, RefreshCw, ImageIcon, FileText, Check, ArrowLeft } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { createCategory, createMenuItem, type MenuItemInput } from "@live/lib/menuApi";
import { extractMenuFromFile, fetchImageForItem, FOOD_PLACEHOLDER, type ExtractedItem } from "@live/lib/aiMenuImport";

type Stage =
  | "upload"
  | "uploading"
  | "reading"
  | "extracting"
  | "fetching-images"
  | "review"
  | "creating"
  | "done";

const ACCEPTED = ".pdf,.png,.jpg,.jpeg,.webp,application/pdf,image/png,image/jpeg,image/webp";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDone: () => void;
}

export default function AIMenuImportDialog({ open, onOpenChange, onDone }: Props) {
  const { toast } = useToast();
  const qc = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [stage, setStage] = useState<Stage>("upload");
  const [file, setFile] = useState<File | null>(null);
  const [items, setItems] = useState<ExtractedItem[]>([]);
  const [progress, setProgress] = useState(0);
  const [createMsg, setCreateMsg] = useState("");

  const reset = useCallback(() => {
    setStage("upload");
    setFile(null);
    setItems([]);
    setProgress(0);
    setCreateMsg("");
  }, []);

  const handleClose = (next: boolean) => {
    if (!next && (stage === "creating")) return; // block close while creating
    if (!next) reset();
    onOpenChange(next);
  };

  const handlePickFile = (f: File | null) => {
    if (!f) return;
    const ok = /\.(pdf|png|jpe?g|webp)$/i.test(f.name);
    if (!ok) {
      toast({ title: "Unsupported file", description: "Upload a PDF, PNG, JPG or WEBP file.", variant: "destructive" });
      return;
    }
    if (f.size > 15 * 1024 * 1024) {
      toast({ title: "File too large", description: "Maximum size is 15 MB.", variant: "destructive" });
      return;
    }
    setFile(f);
  };

  const runPipeline = async () => {
    if (!file) return;
    try {
      setStage("uploading");
      setProgress(10);

      setStage("extracting");
      setProgress(30);
      let extracted: ExtractedItem[];
      try {
        extracted = await extractMenuFromFile(file);
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Unable to read menu. Please try another image or PDF.";
        toast({
          title: "Extraction failed",
          description: msg === "LOGIN_REQUIRED" ? "Please log in again and retry." : msg,
          variant: "destructive",
        });
        setStage("upload");
        return;
      }

      setStage("fetching-images");
      setProgress(60);
      const withImages: ExtractedItem[] = [...extracted];
      const concurrency = 4;
      let idx = 0;
      const workers = Array.from({ length: concurrency }).map(async () => {
        while (idx < withImages.length) {
          const my = idx++;
          const it = withImages[my];
          try {
            const img = await fetchImageForItem(it);
            withImages[my] = { ...it, ...img };
          } catch {
            withImages[my] = { ...it, image_url: FOOD_PLACEHOLDER, image_file: null };
          }
          setProgress((p) => Math.min(95, p + 35 / withImages.length));
        }
      });
      await Promise.all(workers);

      setItems(withImages);
      setProgress(100);
      setStage("review");
    } catch (e) {
      toast({ title: "Something went wrong", description: e instanceof Error ? e.message : "Try again", variant: "destructive" });
      setStage("upload");
    }
  };

  // ─── Review screen helpers ───
  const updateItem = (id: string, patch: Partial<ExtractedItem>) =>
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, ...patch } : i)));
  const deleteItem = (id: string) => setItems((prev) => prev.filter((i) => i.id !== id));

  const categoriesInReview = useMemo(() => {
    const set = new Set<string>();
    items.forEach((i) => set.add(i.category || "Uncategorized"));
    return Array.from(set);
  }, [items]);

  const mergeCategory = (from: string, to: string) => {
    if (!to || from === to) return;
    setItems((prev) => prev.map((i) => (i.category === from ? { ...i, category: to } : i)));
  };

  const renameCategory = (from: string, to: string) => {
    const target = to.trim();
    if (!target || from === target) return;
    setItems((prev) => prev.map((i) => (i.category === from ? { ...i, category: target } : i)));
  };

  const refreshImage = async (id: string) => {
    const target = items.find((i) => i.id === id);
    if (!target) return;
    const img = await fetchImageForItem(target);
    updateItem(id, { image_url: img.image_url, image_file: img.image_file });
  };

  const handleCreate = async () => {
    if (items.length === 0) {
      toast({ title: "Nothing to create", description: "Add at least one item.", variant: "destructive" });
      return;
    }
    // Validate prices — highlight + require explicit confirmation if any missing.
    const missingCount = items.filter((i) => i.price === null || isNaN(Number(i.price))).length;
    if (missingCount > 0) {
      const ok = window.confirm(
        `${missingCount} item${missingCount > 1 ? "s are" : " is"} missing a price (highlighted in red). Import anyway with price set to 0?`,
      );
      if (!ok) return;
    }

    try {
      setStage("creating");
      setCreateMsg("Creating categories…");
      setProgress(5);

      const uniqueCats = Array.from(new Set(items.map((i) => i.category || "Uncategorized")));
      const catIdByName: Record<string, number> = {};
      for (let i = 0; i < uniqueCats.length; i++) {
        const name = uniqueCats[i];
        try {
          const created = await createCategory(name);
          catIdByName[name] = created.id;
        } catch (e) {
          // If duplicate / exists, try to keep going by refetching
          console.warn("Category create failed", name, e);
        }
        setProgress(5 + Math.round(((i + 1) / uniqueCats.length) * 25));
      }

      // Refresh categories list to pick up any pre-existing names
      await qc.invalidateQueries({ queryKey: ["categories"] });
      const fresh = qc.getQueryData<{ id: number; name: string }[]>(["categories"]) || [];
      fresh.forEach((c) => {
        if (catIdByName[c.name] === undefined) catIdByName[c.name] = c.id;
      });

      setCreateMsg("Adding menu items…");
      for (let i = 0; i < items.length; i++) {
        const it = items[i];
        const categoryId = catIdByName[it.category || "Uncategorized"];
        if (!categoryId) continue;
        const payload: MenuItemInput = {
          name: it.name,
          price: Number.isFinite(Number(it.price)) ? Number(it.price) : 0,
          description: it.description,
          category: categoryId,
          is_paused: false,
          is_veg: it.is_veg,
          ...(it.image_file ? { image: it.image_file } : {}),
        };
        try {
          await createMenuItem(payload);
        } catch (e) {
          // Retry once without image if upload was rejected
          if (it.image_file) {
            try {
              await createMenuItem({ ...payload, image: null });
            } catch (e2) {
              console.warn("Item create failed", it.name, e2);
            }
          } else {
            console.warn("Item create failed", it.name, e);
          }
        }
        setProgress(30 + Math.round(((i + 1) / items.length) * 65));
      }

      await Promise.all([
        qc.invalidateQueries({ queryKey: ["categories"] }),
        qc.invalidateQueries({ queryKey: ["menuItems"] }),
        qc.invalidateQueries({ queryKey: ["publicMenu"] }),
      ]);

      setProgress(100);
      setStage("done");
      toast({ title: "Menu created", description: `${items.length} items added.` });
      setTimeout(() => {
        onDone();
        handleClose(false);
      }, 900);
    } catch (e) {
      toast({ title: "Failed to create menu", description: e instanceof Error ? e.message : "Try again", variant: "destructive" });
      setStage("review");
    }
  };

  const stageLabel: Record<Stage, string> = {
    upload: "Upload menu",
    uploading: "Uploading file…",
    reading: "Reading your menu…",
    extracting: "AI extracting items…",
    "fetching-images": "Fetching food photos…",
    review: "Review & edit",
    creating: createMsg || "Creating menu…",
    done: "All done!",
  };

  const isWorking = ["uploading", "reading", "extracting", "fetching-images", "creating"].includes(stage);

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent
        className="max-w-5xl w-[96vw] sm:w-[92vw] h-[92vh] sm:h-[88vh] p-0 overflow-hidden flex flex-col gap-0"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b bg-gradient-to-r from-primary/10 via-primary/5 to-transparent px-4 sm:px-6 py-3 sm:py-4">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <div className="flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-lg bg-primary/15 text-primary">
              <Sparkles className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <DialogTitle className="text-base sm:text-lg truncate">Create Menu with AI</DialogTitle>
              <DialogDescription className="text-xs sm:text-sm truncate">
                {stageLabel[stage]}
              </DialogDescription>
            </div>
          </div>
        </div>

        {/* Progress bar for work stages */}
        {isWorking && (
          <div className="px-4 sm:px-6 pt-3">
            <Progress value={progress} className="h-1.5" />
          </div>
        )}

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 sm:py-5">
          {stage === "upload" && (
            <UploadStep
              file={file}
              onPick={handlePickFile}
              onChooseClick={() => fileInputRef.current?.click()}
              fileInputRef={fileInputRef}
            />
          )}

          {isWorking && stage !== "creating" && (
            <WorkingStep stage={stage} stageLabel={stageLabel[stage]} />
          )}

          {stage === "creating" && (
            <WorkingStep stage={stage} stageLabel={createMsg || "Creating menu…"} />
          )}

          {stage === "done" && (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-green-500/15 text-green-600 mb-4">
                <Check className="h-8 w-8" />
              </div>
              <h3 className="text-lg font-semibold">Menu created!</h3>
              <p className="text-sm text-muted-foreground mt-1">Redirecting back to Manage Menu…</p>
            </div>
          )}

          {stage === "review" && (
            <ReviewStep
              items={items}
              categories={categoriesInReview}
              onUpdate={updateItem}
              onDelete={deleteItem}
              onMergeCategory={mergeCategory}
              onRenameCategory={renameCategory}
              onRefreshImage={refreshImage}
            />
          )}
        </div>

        {/* Footer */}
        <div className="border-t bg-muted/30 px-4 sm:px-6 py-3 flex items-center justify-between gap-2">
          {stage === "review" ? (
            <Button variant="outline" size="sm" onClick={reset} disabled={stage !== "review"}>
              <ArrowLeft className="mr-1 h-4 w-4" /> Start over
            </Button>
          ) : <span />}

          <div className="flex gap-2">
            {stage === "upload" && (
              <>
                <Button variant="outline" onClick={() => handleClose(false)}>Cancel</Button>
                <Button variant="hero" disabled={!file} onClick={runPipeline}>
                  <Sparkles className="mr-1 h-4 w-4" /> Extract menu
                </Button>
              </>
            )}
            {stage === "review" && (
              <Button variant="hero" onClick={handleCreate} disabled={items.length === 0}>
                <Check className="mr-1 h-4 w-4" /> Create Menu ({items.length})
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ─── Steps ───

function UploadStep({
  file,
  onPick,
  onChooseClick,
  fileInputRef,
}: {
  file: File | null;
  onPick: (f: File | null) => void;
  onChooseClick: () => void;
  fileInputRef: React.RefObject<HTMLInputElement>;
}) {
  const [dragOver, setDragOver] = useState(false);
  return (
    <div className="mx-auto max-w-2xl">
      <div className="text-center mb-5">
        <h2 className="text-xl sm:text-2xl font-bold font-heading">Turn your menu into a digital one</h2>
        <p className="text-sm text-muted-foreground mt-1">
          Upload a photo or PDF of your menu. Our AI extracts categories, items, prices and pairs them with food photos.
        </p>
      </div>

      <Card
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          onPick(e.dataTransfer.files?.[0] ?? null);
        }}
        onClick={onChooseClick}
        className={`cursor-pointer border-2 border-dashed transition-colors ${dragOver ? "border-primary bg-primary/5" : "border-border hover:border-primary/60"} p-8 sm:p-12 text-center`}
      >
        <div className="flex flex-col items-center gap-3">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Upload className="h-7 w-7" />
          </div>
          {file ? (
            <>
              <p className="font-medium break-all">{file.name}</p>
              <p className="text-xs text-muted-foreground">{(file.size / 1024).toFixed(1)} KB · click to replace</p>
            </>
          ) : (
            <>
              <p className="font-medium">Click or drag your file here</p>
              <p className="text-xs text-muted-foreground">Supports PDF, PNG, JPG, WEBP · up to 15 MB</p>
            </>
          )}
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept={ACCEPTED}
          className="hidden"
          onChange={(e) => onPick(e.target.files?.[0] ?? null)}
        />
      </Card>

      <div className="mt-5 grid gap-2 sm:grid-cols-3 text-xs text-muted-foreground">
        <FeaturePill icon={<FileText className="h-3.5 w-3.5" />} label="OCR + AI extraction" />
        <FeaturePill icon={<ImageIcon className="h-3.5 w-3.5" />} label="Auto-fetched dish photos" />
        <FeaturePill icon={<Sparkles className="h-3.5 w-3.5" />} label="Editable before publishing" />
      </div>
    </div>
  );
}

function FeaturePill({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <div className="flex items-center gap-2 rounded-md border bg-card px-3 py-2">
      <span className="text-primary">{icon}</span>
      <span>{label}</span>
    </div>
  );
}

function WorkingStep({ stage, stageLabel }: { stage: Stage; stageLabel: string }) {
  const steps: { key: Stage; label: string }[] = [
    { key: "uploading", label: "Uploading" },
    { key: "reading", label: "Reading menu" },
    { key: "extracting", label: "AI extracting" },
    { key: "fetching-images", label: "Fetching photos" },
    { key: "creating", label: "Creating menu" },
  ];
  const currentIdx = steps.findIndex((s) => s.key === stage);
  return (
    <div className="flex flex-col items-center justify-center py-10">
      <div className="relative flex h-20 w-20 items-center justify-center rounded-full bg-primary/10 text-primary mb-4">
        <Loader2 className="h-10 w-10 animate-spin" />
        <Sparkles className="absolute h-5 w-5 text-primary" />
      </div>
      <p className="font-medium">{stageLabel}</p>
      <p className="text-xs text-muted-foreground mt-1">This usually takes 10–30 seconds.</p>

      <ol className="mt-6 flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-xs">
        {steps.map((s, i) => {
          const active = i === currentIdx;
          const done = i < currentIdx;
          return (
            <li key={s.key} className={`flex items-center gap-1.5 rounded-full px-3 py-1 border ${active ? "border-primary bg-primary/10 text-primary" : done ? "border-green-500/40 bg-green-500/10 text-green-600" : "border-border text-muted-foreground"}`}>
              {done ? <Check className="h-3 w-3" /> : active ? <Loader2 className="h-3 w-3 animate-spin" /> : <span className="h-1.5 w-1.5 rounded-full bg-current" />}
              {s.label}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function ReviewStep({
  items,
  categories,
  onUpdate,
  onDelete,
  onMergeCategory,
  onRenameCategory,
  onRefreshImage,
}: {
  items: ExtractedItem[];
  categories: string[];
  onUpdate: (id: string, patch: Partial<ExtractedItem>) => void;
  onDelete: (id: string) => void;
  onMergeCategory: (from: string, to: string) => void;
  onRenameCategory: (from: string, to: string) => void;
  onRefreshImage: (id: string) => void;
}) {
  const [imageEditFor, setImageEditFor] = useState<string | null>(null);
  return (
    <div className="space-y-5">
      {/* Categories control */}
      <Card className="p-3 sm:p-4">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-semibold">Categories ({categories.length})</h3>
          <p className="text-xs text-muted-foreground">Rename or merge categories</p>
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          {categories.map((c) => (
            <div key={c} className="flex items-center gap-2 rounded-md border bg-card p-2">
              <Input
                defaultValue={c}
                className="h-8 text-sm"
                onBlur={(e) => onRenameCategory(c, e.target.value)}
              />
              <select
                className="h-8 rounded-md border bg-background px-2 text-xs"
                defaultValue=""
                onChange={(e) => {
                  if (e.target.value) {
                    onMergeCategory(c, e.target.value);
                    e.currentTarget.value = "";
                  }
                }}
              >
                <option value="">Merge into…</option>
                {categories.filter((o) => o !== c).map((o) => (
                  <option key={o} value={o}>{o}</option>
                ))}
              </select>
            </div>
          ))}
        </div>
      </Card>

      {/* Items table — responsive cards on mobile, table on sm+ */}
      <div className="space-y-3">
        {items.length === 0 && (
          <Card className="p-6 text-center text-sm text-muted-foreground">No items left.</Card>
        )}
        {items.map((it) => (
          <Card key={it.id} className={`p-3 sm:p-4 ${it.price === null || isNaN(Number(it.price)) ? "border-destructive ring-1 ring-destructive/40" : ""}`}>
            <div className="flex flex-col sm:flex-row gap-3">
              {/* Image */}
              <div className="shrink-0">
                <div className="relative h-24 w-24 sm:h-20 sm:w-20 overflow-hidden rounded-lg border bg-muted">
                  {it.image_url ? (
                    <img src={it.image_url} alt={it.name} className="h-full w-full object-cover" loading="lazy" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                      <ImageIcon className="h-6 w-6" />
                    </div>
                  )}
                </div>
                <div className="mt-1 flex items-center gap-1">
                  <Button size="sm" variant="ghost" className="h-7 px-2 text-xs" onClick={() => onRefreshImage(it.id)}>
                    <RefreshCw className="h-3 w-3 mr-1" /> Auto
                  </Button>
                  <Button size="sm" variant="ghost" className="h-7 px-2 text-xs" onClick={() => setImageEditFor(imageEditFor === it.id ? null : it.id)}>
                    URL
                  </Button>
                </div>
                {imageEditFor === it.id && (
                  <Input
                    className="mt-1 h-8 w-40 text-xs"
                    placeholder="Image URL"
                    defaultValue={it.image_url || ""}
                    onBlur={(e) => { onUpdate(it.id, { image_url: e.target.value.trim() }); setImageEditFor(null); }}
                  />
                )}
              </div>

              {/* Fields */}
              <div className="flex-1 grid gap-2 sm:grid-cols-12">
                <div className="sm:col-span-5">
                  <Label className="text-xs">Item name</Label>
                  <Input value={it.name} onChange={(e) => onUpdate(it.id, { name: e.target.value })} className="mt-1 h-9" />
                </div>
                <div className="sm:col-span-4">
                  <Label className="text-xs">Category</Label>
                  <Input
                    list={`cats-${it.id}`}
                    value={it.category}
                    onChange={(e) => onUpdate(it.id, { category: e.target.value })}
                    className="mt-1 h-9"
                  />
                  <datalist id={`cats-${it.id}`}>
                    {categories.map((c) => <option key={c} value={c} />)}
                  </datalist>
                </div>
                <div className="sm:col-span-3">
                  <Label className="text-xs">Price (₹)</Label>
                  <Input
                    type="number"
                    min="0"
                    value={it.price ?? ""}
                    onChange={(e) => onUpdate(it.id, { price: e.target.value === "" ? null : Number(e.target.value) })}
                    className={`mt-1 h-9 ${it.price === null ? "border-destructive" : ""}`}
                    placeholder="Required"
                  />
                </div>
                <div className="sm:col-span-9">
                  <Label className="text-xs">Description</Label>
                  <Textarea
                    value={it.description}
                    onChange={(e) => onUpdate(it.id, { description: e.target.value })}
                    rows={2}
                    className="mt-1 text-sm"
                  />
                </div>
                <div className="sm:col-span-3">
                  <Label className="text-xs">Type</Label>
                  <div className="mt-1 flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => onUpdate(it.id, { is_veg: true })}
                      className={`flex-1 flex items-center justify-center gap-1 px-2 py-1.5 rounded-md border text-xs font-medium ${it.is_veg ? "border-green-600 bg-green-50 text-green-700" : "border-border text-muted-foreground"}`}
                    >
                      <span className="h-2.5 w-2.5 rounded-sm border-2 border-green-600 flex items-center justify-center"><span className="h-1 w-1 rounded-full bg-green-600" /></span>
                      Veg
                    </button>
                    <button
                      type="button"
                      onClick={() => onUpdate(it.id, { is_veg: false })}
                      className={`flex-1 flex items-center justify-center gap-1 px-2 py-1.5 rounded-md border text-xs font-medium ${!it.is_veg ? "border-red-600 bg-red-50 text-red-700" : "border-border text-muted-foreground"}`}
                    >
                      <span className="h-2.5 w-2.5 rounded-sm border-2 border-red-600 flex items-center justify-center"><span className="h-1 w-1 rounded-full bg-red-600" /></span>
                      Non
                    </button>
                  </div>
                </div>
              </div>

              {/* Delete */}
              <div className="shrink-0 flex sm:flex-col items-start justify-end">
                <Button size="icon" variant="ghost" className="h-8 w-8 text-destructive" onClick={() => onDelete(it.id)} title="Delete item">
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
