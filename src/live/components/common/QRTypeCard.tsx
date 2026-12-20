import { Card } from "@live/components/ui/card";
import { Button } from "@live/components/ui/button";
import { Download, Printer } from "lucide-react";
import { OrderTypeBadge, type OrderType } from "./OrderType";
import StyledQRCode from "@live/components/dashboard/StyledQRCode";

export interface QRSpec {
  type: OrderType;
  url: string;
  title: string;
  subtitle?: string;
}

interface Props {
  spec: QRSpec;
  size?: number;
  onDownload?: (format: "png" | "svg" | "pdf") => void;
  onPrint?: () => void;
}

export function QRTypeCard({ spec, size = 200, onDownload, onPrint }: Props) {
  return (
    <Card className="p-4 shadow-card space-y-3">
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="font-semibold text-foreground">{spec.title}</div>
          {spec.subtitle && <div className="text-xs text-muted-foreground">{spec.subtitle}</div>}
        </div>
        <OrderTypeBadge type={spec.type} />
      </div>
      <div className="flex justify-center py-2">
        <StyledQRCode value={spec.url} size={size} style="minimal" />
      </div>
      <p className="text-[10px] text-muted-foreground break-all text-center">{spec.url}</p>
      <div className="flex flex-wrap gap-2 justify-center">
        {onDownload && (
          <>
            <Button size="sm" variant="outline" onClick={() => onDownload("png")}>
              <Download className="h-3.5 w-3.5 mr-1" /> PNG
            </Button>
            <Button size="sm" variant="outline" onClick={() => onDownload("svg")}>
              <Download className="h-3.5 w-3.5 mr-1" /> SVG
            </Button>
            <Button size="sm" variant="outline" onClick={() => onDownload("pdf")}>
              <Download className="h-3.5 w-3.5 mr-1" /> PDF
            </Button>
          </>
        )}
        {onPrint && (
          <Button size="sm" variant="outline" onClick={onPrint}>
            <Printer className="h-3.5 w-3.5 mr-1" /> Print
          </Button>
        )}
      </div>
    </Card>
  );
}
