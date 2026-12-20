import type { RazorpayOrder } from "./api";

declare global {
  interface Window {
    Razorpay: new (options: Record<string, unknown>) => {
      open: () => void;
      on: (event: string, callback: () => void) => void;
    };
  }
}

import { DEMO_FORCED } from "@live/lib/runtimeConfig";

/** Demo mode stand-in for the Razorpay window: approves the payment after a short pause, no charge. */
class DemoRazorpay {
  private failed: (() => void) | null = null;
  constructor(private options: Record<string, unknown>) {}
  on(event: string, cb: () => void) { if (event === "payment.failed") this.failed = cb; }
  open() {
    const handler = this.options["handler"] as ((r: Record<string, string>) => void) | undefined;
    const orderId = String(this.options["order_id"] ?? `order_demo_${Date.now()}`);
    setTimeout(() => handler?.({ razorpay_order_id: orderId, razorpay_payment_id: `pay_demo_${Date.now()}`, razorpay_signature: "demo_signature" }), 700);
    void this.failed;
  }
}

// Load Razorpay script dynamically
export function loadRazorpayScript(): Promise<boolean> {
  if (DEMO_FORCED) {
    (window as unknown as { Razorpay: unknown }).Razorpay = DemoRazorpay;
    return Promise.resolve(true);
  }
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

interface RazorpayCallbacks {
  onSuccess: (response: {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
  }) => void;
  onFailure: (error: unknown) => void;
}

export function openRazorpayCheckout(
  order: RazorpayOrder,
  callbacks: RazorpayCallbacks,
  prefill?: { name?: string; email?: string; contact?: string }
) {
  const options = {
    key: order.key || order.razorpay_key,
    amount: order.amount,
    currency: order.currency || "INR",
    name: "OrbitDine",
    description: "Subscription Payment",
    order_id: order.order_id,
    handler: callbacks.onSuccess,
    prefill: prefill || {},
    theme: { color: "#f97316" },
    modal: {
      ondismiss: () => callbacks.onFailure("Payment cancelled"),
    },
  };

  const rzp = new window.Razorpay(options);
  rzp.open();
}
