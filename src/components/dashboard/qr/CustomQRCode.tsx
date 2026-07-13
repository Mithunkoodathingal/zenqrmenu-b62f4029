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

export const downloadCustomQR = async (
  value: string,
  config: QRCustomConfig,
  filename: string,
  logoUrl?: string | null,
) => {
  const qr = new QRCodeStyling(buildQROptions(config, value, 512, logoUrl));
  await qr.download({ name: filename, extension: "png" });
};

export default CustomQRCode;
