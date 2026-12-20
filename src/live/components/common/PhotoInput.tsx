import { useEffect, useId, useRef, useState } from "react";
import { Camera, Loader2, X } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@live/components/ui/avatar";
import { Button } from "@live/components/ui/button";
import { compressImage, LOGO_PRESET } from "@live/lib/imageCompression";

export const PHOTO_MAX_BYTES = 5 * 1024 * 1024;
const TYPES = ["image/jpeg", "image/png", "image/webp"];

/** Validates a picked profile photo. Returns an error message or null. */
export function photoError(file: File): string | null {
  if (!TYPES.includes(file.type)) return "Use a JPG, PNG or WebP photo.";
  if (file.size > PHOTO_MAX_BYTES) return "Photo must be under 5 MB.";
  return null;
}

interface Props {
  /** Current saved photo URL, if any. */
  currentUrl?: string | null;
  name?: string;
  onChange: (file: File | null) => void;
  label?: string;
}

/** Profile photo picker: preview, type/size checks, and resize before upload. */
export function PhotoInput({ currentUrl, name, onChange, label = "Profile photo" }: Props) {
  const id = useId();
  const ref = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  const pick = async (file?: File) => {
    if (!file) return;
    const err = photoError(file);
    if (err) { setError(err); return; }
    setError(null); setBusy(true);
    try {
      const small = await compressImage(file, LOGO_PRESET).catch(() => file);
      setPreview(URL.createObjectURL(small));
      onChange(small);
    } finally { setBusy(false); if (ref.current) ref.current.value = ""; }
  };

  const shown = preview ?? currentUrl ?? null;
  const initials = (name ?? "").split(/\s+/).map((p) => p[0]).filter(Boolean).slice(0, 2).join("").toUpperCase() || "?";
  return (
    <div className="flex items-center gap-3">
      <Avatar className="h-14 w-14">
        {shown && <AvatarImage src={shown} alt={name ? `${name} photo` : "Photo"} className="object-cover" />}
        <AvatarFallback className="bg-primary/10 text-primary font-semibold">{initials}</AvatarFallback>
      </Avatar>
      <div className="space-y-1">
        <label htmlFor={id} className="text-sm font-medium">{label}</label>
        <div className="flex gap-2">
          <Button type="button" size="sm" variant="outline" onClick={() => ref.current?.click()} disabled={busy}>
            {busy ? <Loader2 className="h-3.5 w-3.5 mr-1 animate-spin" /> : <Camera className="h-3.5 w-3.5 mr-1" />}
            {shown ? "Change photo" : "Add photo"}
          </Button>
          {preview && (
            <Button type="button" size="sm" variant="ghost" onClick={() => { setPreview(null); onChange(null); }} aria-label="Remove new photo">
              <X className="h-3.5 w-3.5" />
            </Button>
          )}
        </div>
        <input id={id} ref={ref} type="file" accept={TYPES.join(",")} className="sr-only" onChange={(e) => pick(e.target.files?.[0])} />
        {error ? <p className="text-xs text-destructive">{error}</p> : <p className="text-xs text-muted-foreground">JPG, PNG or WebP, up to 5 MB.</p>}
      </div>
    </div>
  );
}
