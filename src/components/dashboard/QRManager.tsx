import { useState } from "react";
import { Link } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { QrCode, Plus, Trash2, ExternalLink, Download } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { useRestaurantProfile } from "@/hooks/useRestaurantData";

const PUBLISHED_URL = "https://zenqrmenu.lovable.app";

const QRManager = () => {
  const [tables, setTables] = useState([1, 2, 3, 4, 5, 6]);
  const { data: profile } = useRestaurantProfile();

  // Use restaurant id/slug for the public menu URL
  const restaurantId = profile?.slug || profile?.id?.toString() || "";

  const getMenuUrl = (table: number | string) =>
    `${PUBLISHED_URL}/menu?restaurant=${restaurantId}&table=${table}`;

  const downloadQR = (tableNum: number) => {
    const svg = document.getElementById(`qr-table-${tableNum}`);
    if (!svg) return;
    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext("2d");
    const img = new Image();
    img.onload = () => {
      ctx?.drawImage(img, 0, 0, 512, 512);
      const link = document.createElement("a");
      link.download = `table-${tableNum}-qr.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    };
    img.src = "data:image/svg+xml;base64," + btoa(svgData);
  };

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

      {restaurantId && (
        <Card className="p-5 mb-6 shadow-card border-primary/20 bg-primary/5">
          <div className="flex items-center gap-4">
            <div className="h-20 w-20 bg-card rounded-xl flex items-center justify-center border shadow-sm p-2">
              <QRCodeSVG value={getMenuUrl("demo")} size={64} />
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
          <Card key={table} className="p-6 shadow-card text-center">
            <div className="mx-auto h-32 w-32 flex items-center justify-center mb-4">
              {restaurantId ? (
                <QRCodeSVG
                  id={`qr-table-${table}`}
                  value={getMenuUrl(table)}
                  size={128}
                  level="M"
                  includeMargin
                />
              ) : (
                <QrCode className="h-20 w-20 text-muted-foreground" />
              )}
            </div>
            <h3 className="font-semibold mb-1">Table {table}</h3>
            <p className="text-xs text-muted-foreground mb-4">Scan to view menu</p>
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
              <Button variant="ghost" size="sm" className="text-destructive" onClick={() => setTables(tables.filter((t) => t !== table))}>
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
