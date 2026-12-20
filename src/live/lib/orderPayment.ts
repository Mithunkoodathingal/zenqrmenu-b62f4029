// Online payment for pickup/delivery orders.
// Flow: order is created first (server prices it) → server opens a Razorpay order for that exact amount →
// Razorpay checkout → server checks the signature and marks the order paid. The browser never sets the amount.
import { http } from "@live/api/client";
import { customerSession } from "@live/lib/api/planned";
import { loadRazorpayScript } from "@live/lib/razorpay";
import { demoPayOrder, isDemoOrder } from "@live/lib/demo/demoData";
import { isOwnerDemoOrder } from "@live/lib/demo/owner/db";

export type PayResult = "paid" | "cancelled" | "demo-paid";

const auth = () => {
  const t = customerSession.get()?.access;
  return { skipAuth: true, headers: t ? { Authorization: `Bearer ${t}` } : {} };
};

export async function payOrderOnline(
  order: { id: number | string; restaurant_name?: string },
  prefill: { name?: string; email?: string; contact?: string },
): Promise<PayResult> {
  const id = Number(order.id);
  // Demo orders never reach Razorpay: no money moves.
  if (isDemoOrder(id) || isOwnerDemoOrder(id)) {
    if (!demoPayOrder(id)) throw new Error("This demo order isn't set for online payment.");
    return "demo-paid";
  }
  if (!(await loadRazorpayScript())) throw new Error("The payment window couldn't load. Check your connection and try again.");
  const created = await http.post<{ key: string; amount: number; currency: string; razorpay_order_id: string }>(
    `/payments/orders/${id}/create-payment/`, {}, auth());
  return new Promise<PayResult>((resolve, reject) => {
    const rzp = new window.Razorpay({
      key: created.key, amount: created.amount, currency: created.currency || "INR",
      name: order.restaurant_name ?? "OrbitDine", description: `Order #${id}`, order_id: created.razorpay_order_id,
      prefill, theme: { color: "#f97316" },
      handler: async (r: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) => {
        try {
          const v = await http.post<{ verified?: boolean; success?: boolean }>(`/payments/orders/${id}/verify-payment/`, r, auth());
          if (v?.verified || v?.success) resolve("paid");
          else reject(new Error("We couldn't confirm this payment. If money was taken, it will be matched automatically."));
        } catch (e) { reject(e); }
      },
      modal: { ondismiss: () => resolve("cancelled") },
    });
    rzp.open();
  });
}
