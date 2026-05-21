// Client-side image compression using canvas. No external deps.
// Resizes and re-encodes to JPEG/WebP to reduce upload payload size.

export interface CompressOptions {
  maxWidth: number;
  maxHeight: number;
  maxBytes: number;
  mimeType?: "image/jpeg" | "image/webp";
  initialQuality?: number;
  minQuality?: number;
}

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = (e) => {
      URL.revokeObjectURL(url);
      reject(new Error("Failed to decode image"));
    };
    img.src = url;
  });
}

function canvasToBlob(canvas: HTMLCanvasElement, type: string, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("toBlob failed"))),
      type,
      quality
    );
  });
}

export async function compressImage(file: File, opts: CompressOptions): Promise<File> {
  // Skip already-small files of supported types
  if (
    file.size <= opts.maxBytes &&
    (file.type === "image/jpeg" || file.type === "image/webp")
  ) {
    return file;
  }

  let img: HTMLImageElement;
  try {
    img = await loadImage(file);
  } catch (e) {
    console.warn("[compressImage] decode failed, uploading original", e);
    return file;
  }

  const mime = opts.mimeType || "image/jpeg";
  const ratio = Math.min(opts.maxWidth / img.width, opts.maxHeight / img.height, 1);
  const targetW = Math.max(1, Math.round(img.width * ratio));
  const targetH = Math.max(1, Math.round(img.height * ratio));

  const canvas = document.createElement("canvas");
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext("2d");
  if (!ctx) return file;
  // White background for JPEG (handles PNG transparency)
  if (mime === "image/jpeg") {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, targetW, targetH);
  }
  ctx.drawImage(img, 0, 0, targetW, targetH);

  let quality = opts.initialQuality ?? 0.85;
  const minQ = opts.minQuality ?? 0.5;
  let blob = await canvasToBlob(canvas, mime, quality);
  while (blob.size > opts.maxBytes && quality > minQ) {
    quality = Math.max(minQ, quality - 0.1);
    blob = await canvasToBlob(canvas, mime, quality);
  }

  const ext = mime === "image/webp" ? "webp" : "jpg";
  const baseName = file.name.replace(/\.[^.]+$/, "") || "image";
  const out = new File([blob], `${baseName}.${ext}`, { type: mime });
  console.log(
    `[compressImage] ${file.name} ${file.size}B -> ${out.name} ${out.size}B (q=${quality.toFixed(2)}, ${targetW}x${targetH})`
  );
  return out;
}

export const LOGO_PRESET: CompressOptions = {
  maxWidth: 300,
  maxHeight: 300,
  maxBytes: 100 * 1024,
  mimeType: "image/jpeg",
  initialQuality: 0.85,
};

export const COVER_PRESET: CompressOptions = {
  maxWidth: 1200,
  maxHeight: 1200,
  maxBytes: 300 * 1024,
  mimeType: "image/jpeg",
  initialQuality: 0.85,
};
