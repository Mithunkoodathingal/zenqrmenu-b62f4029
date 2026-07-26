// Config-driven QR renderer + downloader. Complements StyledQRCode preset renderer.
import { useEffect, useRef } from "react";
import QRCodeStyling from "qr-code-styling";
import { buildQROptions, type QRCustomConfig } from "./qrConfig";

interface Props {
  value: string;
  size: number;
  config: QRCustomConfig;
  logoUrl?: string | null;
  className?: string;
}

const CustomQRCode = ({ value, size, config, logoUrl, className }: Props) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current) return;
    const qr = new QRCodeStyling(buildQROptions(config, value, size, logoUrl));
    ref.current.innerHTML = "";
    qr.append(ref.current);
    return () => {
      if (ref.current) ref.current.innerHTML = "";
    };
  }, [value, size, config, logoUrl]);

  return (
    <div
      ref={ref}
      className={className}
      style={{ width: size, height: size, display: "flex", alignItems: "center", justifyContent: "center" }}
    />
  );
};

const roundRect = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) => {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
  ctx.fill();
};

const loadQRImage = async (config: QRCustomConfig, value: string, size: number, logoUrl?: string | null) => {
  const qr = new QRCodeStyling(buildQROptions(config, value, size, logoUrl));
  const blob = (await qr.getRawData("png")) as Blob | null;
  if (!blob) throw new Error("Failed to render QR");
  const url = URL.createObjectURL(blob);
  try {
    const img = new Image();
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error("Failed to load QR image"));
      img.src = url;
    });
    return img;
  } finally {
    setTimeout(() => URL.revokeObjectURL(url), 0);
  }
};

/** Composes the QR with its decorative frame + label (mirrors <QRFrame />) and downloads a PNG. */
export const downloadCustomQR = async (
  value: string,
  config: QRCustomConfig,
  filename: string,
  logoUrl?: string | null,
) => {
  const size = 512;
  const { frame, background } = config;

  if (frame.design === "none") {
    const qr = new QRCodeStyling(buildQROptions(config, value, size, logoUrl));
    await qr.download({ name: filename, extension: "png" });
    return;
  }

  const img = await loadQRImage(config, value, size, logoUrl);

  const pad = Math.max(10, Math.round(size * 0.06));
  const labelPx = Math.max(12, Math.round(size * 0.09));
  const radius =
    frame.design === "simple" ? 6 : frame.design === "rounded" ? 18 : frame.design === "banner" ? 8 : 32;
  const isBanner = frame.design === "banner";
  const innerPad = 6;
  const bannerPadY = isBanner ? pad * 0.15 : 0;

  const innerW = size + innerPad * 2;
  const labelBlockH = labelPx * 1.3 + bannerPadY * 2;
  const width = innerW + pad * 2;
  const height = pad + innerW + pad * 0.5 + labelBlockH + pad;

  const canvas = document.createElement("canvas");
  canvas.width = Math.round(width);
  canvas.height = Math.round(height);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unsupported");

  // Frame fill (single or gradient)
  if (frame.mode === "single") {
    ctx.fillStyle = frame.color;
  } else if (frame.gradientType === "linear") {
    const g = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    g.addColorStop(0, frame.gradientStart);
    g.addColorStop(1, frame.gradientEnd);
    ctx.fillStyle = g;
  } else {
    const g = ctx.createRadialGradient(
      canvas.width / 2,
      canvas.height / 2,
      0,
      canvas.width / 2,
      canvas.height / 2,
      Math.max(canvas.width, canvas.height) / 2,
    );
    g.addColorStop(0, frame.gradientStart);
    g.addColorStop(1, frame.gradientEnd);
    ctx.fillStyle = g;
  }
  roundRect(ctx, 0, 0, canvas.width, canvas.height, radius);

  // Inner white (background) card
  ctx.fillStyle = background.color;
  roundRect(ctx, pad, pad, innerW, innerW, Math.max(4, radius - 6));

  ctx.drawImage(img, pad + innerPad, pad + innerPad, size, size);

  // Label
  const labelTop = pad + innerW + pad * 0.5;
  if (isBanner) {
    ctx.fillStyle = "rgba(0,0,0,0.15)";
    const textW = (() => {
      ctx.font = `700 ${labelPx}px "${frame.font}", sans-serif`;
      return ctx.measureText(frame.text).width + labelPx * 0.08 * frame.text.length + pad;
    })();
    roundRect(ctx, (canvas.width - textW) / 2, labelTop, textW, labelBlockH, 4);
  }
  ctx.font = `700 ${labelPx}px "${frame.font}", sans-serif`;
  ctx.fillStyle = frame.textColor;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  // emulate letter-spacing 0.08em
  const spacing = labelPx * 0.08;
  const chars = [...frame.text];
  const widths = chars.map((c) => ctx.measureText(c).width);
  const totalW = widths.reduce((a, b) => a + b, 0) + spacing * Math.max(0, chars.length - 1);
  let x = canvas.width / 2 - totalW / 2;
  const y = labelTop + labelBlockH / 2;
  ctx.textAlign = "left";
  chars.forEach((c, i) => {
    ctx.fillText(c, x, y);
    x += widths[i] + spacing;
  });

  const dataUrl = canvas.toDataURL("image/png");
  const a = document.createElement("a");
  a.href = dataUrl;
  a.download = `${filename}.png`;
  document.body.appendChild(a);
  a.click();
  a.remove();
};


export default CustomQRCode;
