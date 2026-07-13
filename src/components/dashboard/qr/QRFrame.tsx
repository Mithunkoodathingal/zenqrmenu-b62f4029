// Wraps a QR with a decorative frame + optional bottom label.
// Frame color supports single or gradient. Pure CSS/HTML — download flow re-runs
// this via html2canvas in a future pass (for now download uses raw QR only).
import type { ReactNode } from "react";
import type { QRCustomConfig } from "./qrConfig";

interface Props {
  config: QRCustomConfig;
  children: ReactNode;
  /** Base square size of the QR (px). Frame adds padding + label. */
  size: number;
}

export function QRFrame({ config, children, size }: Props) {
  const { frame, background } = config;
  if (frame.design === "none") {
    return <div style={{ background: background.color }} className="rounded-lg p-2">{children}</div>;
  }

  const gradient =
    frame.gradientType === "linear"
      ? `linear-gradient(135deg, ${frame.gradientStart}, ${frame.gradientEnd})`
      : `radial-gradient(circle, ${frame.gradientStart}, ${frame.gradientEnd})`;
  const frameFill = frame.mode === "single" ? frame.color : gradient;

  const labelPx = Math.max(12, Math.round(size * 0.09));
  const padPx = Math.max(10, Math.round(size * 0.06));

  const radius =
    frame.design === "simple" ? 6
    : frame.design === "rounded" ? 18
    : frame.design === "banner" ? 8
    : /* pill */ 32;

  const isBanner = frame.design === "banner";

  return (
    <div
      style={{
        background: frameFill,
        padding: padPx,
        borderRadius: radius,
        display: "inline-block",
      }}
    >
      <div
        style={{
          background: background.color,
          borderRadius: Math.max(4, radius - 6),
          padding: 6,
          display: "flex",
          justifyContent: "center",
        }}
      >
        {children}
      </div>
      <div
        style={{
          marginTop: padPx * 0.5,
          textAlign: "center",
          color: frame.textColor,
          fontFamily: `"${frame.font}", sans-serif`,
          fontSize: labelPx,
          fontWeight: 700,
          letterSpacing: "0.08em",
          background: isBanner ? "rgba(0,0,0,0.15)" : "transparent",
          borderRadius: isBanner ? 4 : 0,
          padding: isBanner ? `${padPx * 0.15}px ${padPx * 0.5}px` : 0,
        }}
      >
        {frame.text}
      </div>
    </div>
  );
}
