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

async function decodeImage(file: File): Promise<{ width: number; height: number; draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void; close?: () => void }> {
  // Prefer createImageBitmap — it decodes off the main thread and is dramatically
  // faster than HTMLImageElement for multi-MB phone photos.
  if (typeof createImageBitmap === "function") {
    try {
      const bitmap = await createImageBitmap(file);
      return {
        width: bitmap.width,
        height: bitmap.height,
        draw: (ctx, w, h) => ctx.drawImage(bitmap, 0, 0, w, h),
        close: () => bitmap.close(),
      };
    } catch (e) {
      // Fall through to HTMLImageElement (e.g. HEIC in browsers without bitmap support)
    }
  }
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      resolve({
        width: img.naturalWidth,
        height: img.naturalHeight,
        draw: (ctx, w, h) => ctx.drawImage(img, 0, 0, w, h),
        close: () => URL.revokeObjectURL(url),
      });
    };
    img.onerror = () => {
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

  let decoded: Awaited<ReturnType<typeof decodeImage>>;
  try {
    decoded = await decodeImage(file);
  } catch (e) {
    console.warn("[compressImage] decode failed, uploading original", e);
    return file;
  }

  const mime = opts.mimeType || "image/jpeg";
  const ratio = Math.min(opts.maxWidth / decoded.width, opts.maxHeight / decoded.height, 1);
  const targetW = Math.max(1, Math.round(decoded.width * ratio));
  const targetH = Math.max(1, Math.round(decoded.height * ratio));

  const canvas = document.createElement("canvas");
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    decoded.close?.();
    return file;
  }
  // White background for JPEG (handles PNG transparency)
  if (mime === "image/jpeg") {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, targetW, targetH);
  }
  decoded.draw(ctx, targetW, targetH);
  decoded.close?.();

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
  maxBytes: 80 * 1024,
  mimeType: "image/jpeg",
  initialQuality: 0.8,
};

export const COVER_PRESET: CompressOptions = {
  maxWidth: 1280,
  maxHeight: 720,
  maxBytes: 250 * 1024,
  mimeType: "image/jpeg",
  initialQuality: 0.78,
};

export const ITEM_PRESET: CompressOptions = {
  maxWidth: 800,
  maxHeight: 800,
  maxBytes: 150 * 1024,
  mimeType: "image/jpeg",
  initialQuality: 0.8,
};
