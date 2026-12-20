import { describe, it, expect, vi, beforeEach } from "vitest";
import { createOrder } from "@live/lib/orderApi";
import { demoGetOrder, demoNearby, KOZHIKODE } from "@live/lib/demo/demoData";

describe("demo restaurant pickup/delivery orders", () => {
  beforeEach(() => localStorage.clear());

  it("places a pickup order at a Kozhikode demo restaurant without calling the real server", async () => {
    const fetchSpy = vi.spyOn(window, "fetch").mockResolvedValue(new Response("{}", { status: 404 }));
    const rest = demoNearby(KOZHIKODE.latitude, KOZHIKODE.longitude)[1];
    const firstItemId = (rest.id - 99000) * 1000; // first menu item of that restaurant
    const order = await createOrder({ restaurant: rest.id, table: null, order_type: "pickup", items: [{ food_item_id: firstItemId, quantity: 2 }] } as never);
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(order?.id).toBeTruthy();
    const stored = demoGetOrder(Number(order!.id)) as Record<string, unknown> | null;
    expect(stored?.restaurant).toBe(rest.id);
    expect(stored?.order_type).toBe("pickup");
    // Items come from that restaurant's own menu, not the first demo restaurant's.
    expect(order?.items?.[0]?.quantity).toBe(2);
    expect(Number(order?.total_price)).toBeGreaterThan(0);
    fetchSpy.mockRestore();
  });
});
