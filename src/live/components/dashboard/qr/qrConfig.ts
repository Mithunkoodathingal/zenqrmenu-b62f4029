// Centralized QR customization config, defaults, and qr-code-styling options builder.
// All customizer UI reads/writes these types. Kept in one place so the renderer,
// downloader, and persistence layer stay consistent.
import type { Options } from "qr-code-styling";

export type PatternType =
  | "square"
  | "rounded"
  | "dots"
  | "classy"
  | "classy-rounded"
  | "extra-rounded";

export type EyeOuterType = "square" | "extra-rounded" | "dot";
export type EyeInnerType = "square" | "dot";
export type GradientType = "linear" | "radial";
export type FrameDesign = "none" | "simple" | "rounded" | "banner" | "pill";

export interface QRCustomConfig {
  logo: {
    enabled: boolean;
    /** If null → uses restaurant logo from profile. */
    src?: string | null;
  };
  background: {
    color: string;
  };
  pattern: {
    type: PatternType;
    mode: "single" | "gradient";
    color: string;
    gradientStart: string;
    gradientEnd: string;
    gradientType: GradientType;
  };
  eyes: {
    enabled: boolean;
    outerType: EyeOuterType;
    innerType: EyeInnerType;
    outerColor: string;
    innerColor: string;
  };
  frame: {
    design: FrameDesign;
    mode: "single" | "gradient";
    color: string;
    gradientStart: string;
    gradientEnd: string;
    gradientType: GradientType;
    text: string;
    font: string;
    textColor: string;
  };
}

export const PATTERN_OPTIONS: { value: PatternType; label: string }[] = [
  { value: "square", label: "Square" },
  { value: "rounded", label: "Rounded" },
  { value: "dots", label: "Dots" },
  { value: "classy", label: "Classy" },
  { value: "classy-rounded", label: "Classy Rounded" },
  { value: "extra-rounded", label: "Extra Rounded" },
];

export const EYE_OUTER_OPTIONS: { value: EyeOuterType; label: string }[] = [
  { value: "square", label: "Square" },
  { value: "extra-rounded", label: "Rounded" },
  { value: "dot", label: "Dot" },
];

export const EYE_INNER_OPTIONS: { value: EyeInnerType; label: string }[] = [
  { value: "square", label: "Square" },
  { value: "dot", label: "Dot" },
];

export const FRAME_DESIGN_OPTIONS: { value: FrameDesign; label: string }[] = [
  { value: "none", label: "None" },
  { value: "simple", label: "Simple" },
  { value: "rounded", label: "Rounded" },
  { value: "banner", label: "Banner" },
  { value: "pill", label: "Pill" },
];

export const FONT_OPTIONS = [
  "Plus Jakarta Sans",
  "Inter",
  "Arial",
  "Helvetica",
  "Georgia",
  "Times New Roman",
  "Courier New",
  "Verdana",
  "Tahoma",
  "Trebuchet MS",
  "Impact",
  "Comic Sans MS",
  "Palatino",
  "Garamond",
  "Lucida Console",
];

export const DEFAULT_QR_CONFIG: QRCustomConfig = {
  logo: { enabled: false, src: null },
  background: { color: "#FFFFFF" },
  pattern: {
    type: "rounded",
    mode: "single",
    color: "#EA580C",
    gradientStart: "#EA580C",
    gradientEnd: "#F97316",
    gradientType: "linear",
  },
  eyes: {
    enabled: true,
    outerType: "extra-rounded",
    innerType: "dot",
    outerColor: "#EA580C",
    innerColor: "#EA580C",
  },
  frame: {
    design: "none",
    mode: "single",
    color: "#EA580C",
    gradientStart: "#EA580C",
    gradientEnd: "#F97316",
    gradientType: "linear",
    text: "SCAN ME",
    font: "Plus Jakarta Sans",
    textColor: "#FFFFFF",
  },
};

/** Builds qr-code-styling Options from our config. */
export function buildQROptions(
  config: QRCustomConfig,
  value: string,
  size: number,
  logoUrl?: string | null,
): Options {
  const { pattern, eyes, background, logo } = config;

  const patternColor =
    pattern.mode === "single"
      ? { color: pattern.color }
      : {
          gradient: {
            type: pattern.gradientType,
            rotation: pattern.gradientType === "linear" ? Math.PI / 4 : 0,
            colorStops: [
              { offset: 0, color: pattern.gradientStart },
              { offset: 1, color: pattern.gradientEnd },
            ],
          },
        };

  const resolvedLogo = logo.enabled ? (logo.src ?? logoUrl ?? undefined) : undefined;

  return {
    type: "canvas",
    width: size,
    height: size,
    data: value,
    margin: size > 100 ? 8 : 4,
    qrOptions: { errorCorrectionLevel: size > 100 ? "H" : "L" },
    image: size > 60 ? resolvedLogo : undefined,
    imageOptions: {
      crossOrigin: "anonymous",
      margin: size > 100 ? 4 : 2,
      imageSize: 0.3,
      hideBackgroundDots: true,
    },
    backgroundOptions: { color: background.color },
    dotsOptions: { type: pattern.type, ...patternColor },
    cornersSquareOptions: eyes.enabled
      ? { type: eyes.outerType, color: eyes.outerColor }
      : { type: eyes.outerType, ...patternColor },
    cornersDotOptions: eyes.enabled
      ? { type: eyes.innerType, color: eyes.innerColor }
      : { type: eyes.innerType, ...patternColor },
  };
}

const STORAGE_KEY = "zqm.qrCustomConfig.v1";

export function loadQRConfig(): QRCustomConfig {
  if (typeof window === "undefined") return DEFAULT_QR_CONFIG;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_QR_CONFIG;
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_QR_CONFIG,
      ...parsed,
      logo: { ...DEFAULT_QR_CONFIG.logo, ...parsed.logo },
      background: { ...DEFAULT_QR_CONFIG.background, ...parsed.background },
      pattern: { ...DEFAULT_QR_CONFIG.pattern, ...parsed.pattern },
      eyes: { ...DEFAULT_QR_CONFIG.eyes, ...parsed.eyes },
      frame: { ...DEFAULT_QR_CONFIG.frame, ...parsed.frame },
    };
  } catch {
    return DEFAULT_QR_CONFIG;
  }
}

export function saveQRConfig(config: QRCustomConfig) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
  } catch {
    /* ignore */
  }
}
