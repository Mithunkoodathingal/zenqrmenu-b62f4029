// Checkout orchestration on top of the centralized API layer.
// Flow: Create Payment -> Create Razorpay Order -> Launch Checkout ->
//       Verify Payment -> (OTP for pickup/delivery) -> Order Success.
import { paymentsApi } from "./payments";
import { loadRazorpayScript } from "@live/lib/razorpay";

export interface CheckoutOrder {
  order_id: number | string;
  amount: number;
  currency?: string;
  customer_name?: string;
  customer_email?: string;
  customer_phone?: string;
  order_type: "dinein" | "pickup" | "delivery";
  restaurant_name?: string;
}

export interface CheckoutResult {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
  verified: boolean;
}

export async function runCheckout(order: CheckoutOrder): Promise<CheckoutResult> {
  const loaded = await loadRazorpayScript();
  if (!loaded) throw new Error("Razorpay SDK failed to load");

  // Amount/currency are owned by the backend order — never sent from the client.
  const created = (await paymentsApi.createRazorpayOrder({
    order_id: order.order_id,
  })) as any;


  return await new Promise<CheckoutResult>((resolve, reject) => {
    const opts = {
      key: created.key ?? created.razorpay_key,
      amount: created.amount ?? Math.round(order.amount * 100),
      currency: created.currency ?? order.currency ?? "INR",
      name: order.restaurant_name ?? "OrbitDine",
      description: `Order #${order.order_id}`,
      order_id: created.order_id ?? created.razorpay_order_id,
      prefill: {
        name: order.customer_name ?? "",
        email: order.customer_email ?? "",
        contact: order.customer_phone ?? "",
      },
      theme: { color: "#f97316" },
      handler: async (resp: any) => {
        try {
          const verified = (await paymentsApi.verify({
            razorpay_order_id: resp.razorpay_order_id,
            razorpay_payment_id: resp.razorpay_payment_id,
            razorpay_signature: resp.razorpay_signature,
            order_id: order.order_id,
          })) as any;
          resolve({
            razorpay_order_id: resp.razorpay_order_id,
            razorpay_payment_id: resp.razorpay_payment_id,
            razorpay_signature: resp.razorpay_signature,
            verified: Boolean(verified?.verified ?? verified?.success ?? true),
          });
        } catch (e) {
          reject(e);
        }
      },
      modal: {
        ondismiss: () => reject(new Error("Payment cancelled")),
      },
    };
    const rzp = new (window as any).Razorpay(opts);
    rzp.open();
  });
}

/** Convenience: whether an order type requires OTP verification. */
export function orderTypeRequiresOtp(type: "dinein" | "pickup" | "delivery") {
  return type !== "dinein";
}
