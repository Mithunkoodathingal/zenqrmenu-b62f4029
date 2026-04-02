import { useState, useRef } from "react";
import { Link } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { QrCode, Plus, Trash2, ExternalLink, Download, Sparkles } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { useRestaurantProfile } from "@/hooks/useRestaurantData";
import zenLogo from "@/assets/zen-logo.png";

const PUBLISHED_URL = "https://zenqrmenu.lovable.app";

type QRStyle = "minimal" | "dark" | "instagram" | "gold";

const QR_STYLES: { key: QRStyle; label: string; desc: string }[] = [
  { key: "minimal", label: "Minimal", desc: "Clean & simple" },
  { key: "dark", label: "Dark", desc: "Sleek dark mode" },
  { key: "instagram", label: "Instagram", desc: "Gradient vibes" },
  { key: "gold", label: "Premium Gold", desc: "Luxury feel" },
];

const getQRColors = (style: QRStyle) => {
  switch (style) {
    case "minimal":
      return { fg: "#EA580C", bg: "#FFF7ED" };
    case "dark":
      return { fg: "#38BDF8", bg: "#0C0A1A" };
    case "instagram":
      return { fg: "#833ab4", bg: "#ffffff" };
    case "gold":
      return { fg: "#FFD700", bg: "#111111" };
  }
};

const getCardStyle = (style: QRStyle) => {
  switch (style) {
    case "minimal":
      return "bg-[#FFF7ED] border-primary/20 shadow-card text-[#9A3412]";
    case "dark":
      return "bg-[#0C0A1A] border-[#1E1B3A] text-[#E0E7FF] shadow-[0_0_20px_rgba(56,189,248,0.08)]";
    case "instagram":
      return "bg-gradient-to-br from-[#f9ce34] via-[#ee2a7b] to-[#6228d7] border-none shadow-lg text-white";
    case "gold":
      return "bg-[#111111] border-[#FFD700]/30 shadow-[0_0_40px_rgba(255,215,0,0.1)] text-[#FFF8DC]";
  }
};

const getQRWrapper = (style: QRStyle) => {
  switch (style) {
    case "minimal":
      return "bg-white rounded-2xl p-3 shadow-sm";
    case "dark":
      return "bg-[#0C0A1A] rounded-2xl p-3 ring-1 ring-[#38BDF8]/10";
    case "instagram":
      return "bg-white rounded-2xl p-3 shadow-inner";
    case "gold":
      return "bg-[#111111] rounded-2xl p-3 ring-1 ring-[#FFD700]/20";
  }
};

const getStylePreviewClass = (style: QRStyle, isActive: boolean) => {
  const base = "relative flex flex-col items-center gap-1.5 px-4 py-3 rounded-xl cursor-pointer border-2 transition-all duration-200 ";
  const active = isActive ? "ring-2 ring-primary ring-offset-2 scale-[1.03] " : "hover:scale-[1.02] ";
  switch (style) {
    case "minimal":
      return base + active + (isActive ? "border-primary bg-[#FFF7ED]" : "border-primary/20 bg-[#FFF7ED]/60");
    case "dark":
      return base + active + (isActive ? "border-[#38BDF8] bg-[#0C0A1A] text-[#E0E7FF]" : "border-[#1E1B3A] bg-[#0C0A1A] text-[#94A3B8]");
    case "instagram":
      return base + active + (isActive ? "border-primary bg-gradient-to-br from-[#f9ce34] via-[#ee2a7b] to-[#6228d7] text-white" : "border-[#ee2a7b]/30 bg-gradient-to-br from-[#f9ce34]/20 via-[#ee2a7b]/20 to-[#6228d7]/20 text-foreground");
    case "gold":
      return base + active + (isActive ? "border-[#FFD700] bg-[#111111] text-[#FFF8DC]" : "border-[#FFD700]/20 bg-[#111111]/80 text-[#FFD700]/50");
  }
};

const getSubtextClass = (style: QRStyle) => {
  switch (style) {
    case "minimal": return "text-[#EA580C]/60";
    case "dark": return "text-[#64748b]";
    case "instagram": return "text-white/70";
    case "gold": return "text-[#FFD700]/50";
  }
};

const getDeleteClass = (style: QRStyle) => {
  switch (style) {
    case "dark": return "text-red-400 hover:text-red-300";
    case "instagram": return "text-white/80 hover:text-white";
    case "gold": return "text-red-400 hover:text-red-300";
    default: return "text-destructive";
  }
};

const QRManager = () => {
  const [tables, setTables] = useState([1, 2, 3, 4, 5, 6]);
  const [qrStyle, setQrStyle] = useState<QRStyle>("minimal");
  const { data: profile } = useRestaurantProfile();

  const restaurantId = profile?.slug || profile?.id?.toString() || "";
  const restaurantName = profile?.name || "Restaurant";

  const getMenuUrl = (table: number | string) =>
    `${PUBLISHED_URL}/menu?restaurant=${restaurantId}&table=${table}`;

  const getTableLabel = (table: number | string) =>
    `${restaurantName}-${table}`;

  const downloadQR = (tableNum: number) => {
    const colors = getQRColors(qrStyle);
    const svg = document.getElementById(`qr-table-${tableNum}`);
    if (!svg) return;
    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement("canvas");
    const size = 512;
    const padding = 48;
    const total = size + padding * 2;
    canvas.width = total;
    canvas.height = total + 40;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Background
    if (qrStyle === "instagram") {
      const grad = ctx.createLinearGradient(0, 0, total, total + 40);
      grad.addColorStop(0, "#f9ce34");
      grad.addColorStop(0.5, "#ee2a7b");
      grad.addColorStop(1, "#6228d7");
      ctx.fillStyle = grad;
    } else {
      ctx.fillStyle = colors.bg;
    }
    ctx.beginPath();
    ctx.roundRect(0, 0, total, total + 40, 32);
    ctx.fill();

    // Gold border
    if (qrStyle === "gold") {
      ctx.strokeStyle = "#FFD700";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(8, 8, total - 16, total + 40 - 16, 28);
      ctx.stroke();
    }

    // Minimal accent border
    if (qrStyle === "minimal") {
      ctx.strokeStyle = "#EA580C";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(6, 6, total - 12, total + 40 - 12, 28);
      ctx.stroke();
    }

    const qrImg = new Image();
    const logoImg = new Image();
    let loaded = 0;

    const onBothLoaded = () => {
      loaded++;
      if (loaded < 2) return;

      // Draw QR
      ctx.drawImage(qrImg, padding, padding, size, size);

      // Draw logo in center on matching background
      const logoSize = 72;
      const logoPad = 10;
      const lx = total / 2 - logoSize / 2;
      const ly = padding + size / 2 - logoSize / 2;
      const radius = 14;
      // Background matching QR bg
      ctx.fillStyle = qrStyle === "instagram" ? "#ffffff" : colors.bg;
      ctx.beginPath();
      ctx.roundRect(lx - logoPad, ly - logoPad, logoSize + logoPad * 2, logoSize + logoPad * 2, radius + 4);
      ctx.fill();
      // Clip logo to rounded rect
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(lx, ly, logoSize, logoSize, radius);
      ctx.clip();
      ctx.drawImage(logoImg, lx, ly, logoSize, logoSize);
      ctx.restore();

      // Label
      ctx.font = "bold 24px 'Plus Jakarta Sans', system-ui, sans-serif";
      ctx.fillStyle = qrStyle === "dark" ? "#38BDF8" : qrStyle === "instagram" ? "#ffffff" : qrStyle === "gold" ? "#FFD700" : "#EA580C";
      ctx.textAlign = "center";
      ctx.fillText(getTableLabel(tableNum), total / 2, total + 20);

      const link = document.createElement("a");
      link.download = `${restaurantName}-table-${tableNum}-${qrStyle}-qr.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    };

    qrImg.onload = onBothLoaded;
    logoImg.onload = onBothLoaded;
    qrImg.src = "data:image/svg+xml;base64," + btoa(unescape(encodeURIComponent(svgData)));
    logoImg.src = zenLogo;
  };

  const colors = getQRColors(qrStyle);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold font-heading">Generate QR Codes</h1>
        <div className="flex gap-2">
          {restaurantId && (
            <Link to={`/menu?restaurant=${restaurantId}&table=demo`} target="_blank">
              <Button variant="outline" size="sm">
                <ExternalLink className="h-4 w-4 mr-1" /> Preview Menu
              </Button>
            </Link>
          )}
          <Button variant="hero" size="sm" onClick={() => setTables([...tables, tables.length + 1])}>
            <Plus className="h-4 w-4 mr-1" /> Add Table
          </Button>
        </div>
      </div>

      {!restaurantId && (
        <Card className="p-5 mb-6 border-destructive/20 bg-destructive/5">
          <p className="text-sm text-muted-foreground">
            Please set up your restaurant profile first in the <strong>Restaurant</strong> tab so QR codes can link to your menu.
          </p>
        </Card>
      )}

      {/* Style Picker */}
      <div className="mb-6">
        <h2 className="text-sm font-semibold mb-3 flex items-center gap-1.5">
          <Sparkles className="h-4 w-4 text-primary" /> Choose QR Style
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {QR_STYLES.map((s) => (
            <button
              key={s.key}
              onClick={() => setQrStyle(s.key)}
              className={getStylePreviewClass(s.key, qrStyle === s.key)}
            >
              <div className={getQRWrapper(s.key) + " mb-1"}>
                <QRCodeSVG
                  value="https://zenqrmenu.lovable.app"
                  size={40}
                  fgColor={getQRColors(s.key).fg}
                  bgColor={s.key === "instagram" ? "#ffffff" : getQRColors(s.key).bg}
                  level="L"
                />
              </div>
              <span className="text-xs font-semibold">{s.label}</span>
              <span className="text-[10px] opacity-60">{s.desc}</span>
            </button>
          ))}
        </div>
      </div>

      {restaurantId && (
        <Card className="p-5 mb-6 shadow-card border-primary/20 bg-primary/5">
          <div className="flex items-center gap-4">
            <div className={"h-20 w-20 rounded-xl flex items-center justify-center border shadow-sm p-2 " + (qrStyle === "dark" ? "bg-[#0C0A1A] border-[#1E1B3A]" : qrStyle === "gold" ? "bg-[#111111] border-[#FFD700]/30" : qrStyle === "minimal" ? "bg-white border-primary/20" : "bg-card")}>
              <QRCodeSVG value={getMenuUrl("demo")} size={64} fgColor={colors.fg} bgColor={qrStyle === "instagram" ? "#ffffff" : colors.bg} />
            </div>
            <div className="flex-1">
              <h3 className="font-bold text-sm mb-1">Demo QR – Try Your Menu</h3>
              <p className="text-xs text-muted-foreground mb-2">
                Scan or click to see how your customers will experience the digital menu.
              </p>
              <Link to={`/menu?restaurant=${restaurantId}&table=demo`} target="_blank">
                <Button size="sm" variant="hero">
                  <ExternalLink className="h-3.5 w-3.5 mr-1" /> Open Demo Menu
                </Button>
              </Link>
            </div>
          </div>
        </Card>
      )}

      <p className="text-muted-foreground mb-6">
        Each table gets a unique QR code linking to your digital menu. Print and place them on your tables.
      </p>

      <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {tables.map((table) => (
          <Card key={table} className={"p-6 text-center transition-all " + getCardStyle(qrStyle)}>
            <div className={"mx-auto h-36 w-36 flex items-center justify-center mb-4 " + getQRWrapper(qrStyle)}>
              {restaurantId ? (
                <div className="relative">
                  <QRCodeSVG
                    id={`qr-table-${table}`}
                    value={getMenuUrl(table)}
                    size={120}
                    level="H"
                    includeMargin
                    fgColor={colors.fg}
                    bgColor={qrStyle === "instagram" ? "#ffffff" : colors.bg}
                  />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className={"rounded-lg overflow-hidden p-1.5 " + (qrStyle === "dark" ? "bg-[#0C0A1A]" : qrStyle === "gold" ? "bg-[#111111]" : qrStyle === "instagram" ? "bg-white" : "bg-[#FFF7ED]")}>
                      <img src={zenLogo} alt="Logo" className="h-6 w-6 rounded-md object-contain" />
                    </div>
                  </div>
                </div>
              ) : (
                <QrCode className="h-20 w-20 text-muted-foreground" />
              )}
            </div>
            <h3 className="font-semibold mb-1">{getTableLabel(table)}</h3>
            <p className={"text-xs mb-4 " + getSubtextClass(qrStyle)}>Scan to view menu</p>
            <div className="flex gap-2">
              {restaurantId && (
                <>
                  <Link to={`/menu?restaurant=${restaurantId}&table=${table}`} target="_blank" className="flex-1">
                    <Button variant="outline" size="sm" className="w-full">Preview</Button>
                  </Link>
                  <Button variant="outline" size="sm" onClick={() => downloadQR(table)}>
                    <Download className="h-3.5 w-3.5" />
                  </Button>
                </>
              )}
              <Button variant="ghost" size="sm" className={getDeleteClass(qrStyle)} onClick={() => setTables(tables.filter((t) => t !== table))}>
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default QRManager;
