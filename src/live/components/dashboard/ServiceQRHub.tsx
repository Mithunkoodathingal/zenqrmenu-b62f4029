import { Link } from "@live/router-compat";
import { Download, ExternalLink, Bike, ShoppingBag } from "lucide-react";
import { Button } from "@live/components/ui/button";
import { serviceMenuPath } from "@live/lib/serviceQr";
import { useRestaurantProfile, useTables } from "@live/hooks/useRestaurantData";
import CustomQRCode, { downloadCustomQR } from "./qr/CustomQRCode";
import { DEFAULT_QR_CONFIG } from "./qr/qrConfig";
export default function ServiceQRHub() {
  const { data: profile } = useRestaurantProfile(); const { data: tables } = useTables(); const table = tables?.[0];
  if (!profile?.id || !table) return null;
  return <section className="mb-8 border-b pb-6"><h2 className="text-lg font-semibold mb-4">Pickup & delivery QR codes</h2><div className="grid sm:grid-cols-2 gap-4">{(["pickup", "delivery"] as const).map(mode => {
    const path = serviceMenuPath(Number(profile.id), mode, Number(table.id)); const url = `${window.location.origin}${path}`; const Icon = mode === "pickup" ? ShoppingBag : Bike;
    return <article key={mode} className="flex flex-wrap items-center gap-4 p-4 rounded-lg border bg-card"><CustomQRCode value={url} size={112} config={DEFAULT_QR_CONFIG} /><div className="flex-1 min-w-36 space-y-3"><h3 className="flex gap-2 items-center font-semibold"><Icon className="h-4 w-4 text-primary" />{mode === "pickup" ? "Pickup counter" : "Delivery orders"}</h3><div className="flex gap-2"><Button asChild size="sm" variant="outline"><Link to={path} target="_blank"><ExternalLink className="h-4 w-4 mr-1" />Preview</Link></Button><Button size="sm" variant="outline" aria-label={`Download ${mode} QR`} onClick={() => downloadCustomQR(url, DEFAULT_QR_CONFIG, `${profile.name}-${mode}-qr`, null)}><Download className="h-4 w-4" /></Button></div></div></article>;
  })}</div></section>;
}