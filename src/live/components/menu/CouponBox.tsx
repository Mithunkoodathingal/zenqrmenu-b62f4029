import { Link, useLocation } from "@live/router-compat";
import { customerSession } from "@live/lib/api/planned";
import { canUseCustomerBenefits } from "@live/lib/customerRules";
import { useEffect, useRef, useState } from "react";
import { Button } from "@live/components/ui/button";
import { Input } from "@live/components/ui/input";
import { Loader2, Tag, X } from "lucide-react";
import { couponsApi } from "@live/lib/api/coupons";

export interface AppliedCoupon {
  code: string;
  discount: number;
  /** Order amount the backend validated against. */
  amount: number;
}

interface Props {
  restaurantId: number | string;
  orderAmount: number;
  orderType?: "dinein" | "pickup" | "delivery";
  customerPhone?: string;
  applied: AppliedCoupon | null;
  onChange: (c: AppliedCoupon | null) => void;
}

/**
 * Coupon entry for checkout. Validation is always done by the backend
 * (POST /api/restaurants/<id>/coupons/validate/). When the cart total changes,
 * the applied coupon is re-validated; if the backend rejects it, it is removed.
 */
export function CouponBox({ restaurantId, orderAmount, orderType = "dinein", customerPhone, applied, onChange }: Props) {
  const location = useLocation();
  const eligible = canUseCustomerBenefits(customerSession.get());
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const reqId = useRef(0);

  const validate = async (rawCode: string) => {
    if (!eligible) { onChange(null); return; }
    const c = rawCode.trim().toUpperCase();
    if (!c) { setError("Enter a coupon code."); return; }
    if (c.length > 50) { setError("Coupon code is too long."); return; }
    const id = ++reqId.current;
    setBusy(true);
    setError(null);
    try {
      const r = await couponsApi.validate(c, orderAmount, restaurantId, {
        order_type: orderType,
        customer_phone: customerPhone?.trim() || undefined,
      });
      if (id !== reqId.current) return; // stale response
      if (r.valid) {
        onChange({ code: c, discount: Math.min(r.discount ?? 0, orderAmount), amount: orderAmount });
        setCode("");
      } else {
        onChange(null);
        setError(r.reason || "This coupon can't be applied.");
      }
    } catch (e) {
      if (id !== reqId.current) return;
      setError(e instanceof Error ? e.message : "Couldn't check the coupon. Please try again.");
    } finally {
      if (id === reqId.current) setBusy(false);
    }
  };

  // Re-validate when the cart total changes.
  useEffect(() => {
    if (!applied || applied.amount === orderAmount) return;
    if (orderAmount <= 0) { onChange(null); return; }
    validate(applied.code);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderAmount]);

  if (!eligible) return <Button asChild variant="outline" className="mb-3 w-full"><Link to={`/account/login?next=${encodeURIComponent(location.pathname + location.search)}`}><Tag className="h-4 w-4 mr-2" />Sign in to use coupons</Link></Button>;

  if (applied) {
    return (
      <div className="mb-3 flex items-center justify-between rounded-lg border border-primary/30 bg-primary/10 px-3 py-2 text-sm">
        <span className="flex items-center gap-2 font-medium">
          <Tag className="h-4 w-4 text-primary" />
          {applied.code}
          {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
        </span>
        <span className="flex items-center gap-2">
          <span className="text-primary font-semibold">−₹{applied.discount.toFixed(2)}</span>
          <Button size="icon" variant="ghost" className="h-6 w-6" aria-label="Remove coupon" onClick={() => { reqId.current++; onChange(null); setError(null); }}>
            <X className="h-3.5 w-3.5" />
          </Button>
        </span>
      </div>
    );
  }

  return (
    <div className="mb-3">
      <form
        className="flex gap-2"
        onSubmit={(e) => { e.preventDefault(); validate(code); }}
      >
        <Input
          aria-label="Coupon code"
          placeholder="Coupon code"
          value={code}
          maxLength={50}
          onChange={(e) => { setCode(e.target.value); setError(null); }}
          className="h-9 text-sm uppercase"
        />
        <Button type="submit" variant="outline" className="h-9" disabled={busy || !code.trim()}>
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : "Apply"}
        </Button>
      </form>
      {error && <p className="mt-1.5 text-xs text-destructive" role="alert">{error}</p>}
    </div>
  );
}
