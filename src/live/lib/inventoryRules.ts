// Stock rules shared by the demo server and its tests. When the Django backend
// ships, the same rules must hold there (approved decision):
//   confirmed  → reserve recipe ingredients at the order's branch
//   completed  → deduct (reserved stock is consumed)
//   cancelled  → release the reservation back to available stock
// Stock is tracked per ingredient *per branch*: on_hand and reserved.

export interface StockLevel { on_hand: number; reserved: number }
export interface RecipeUse { ingredient_id: number; quantity: number }
export type ReservationState = "reserved" | "deducted" | "released";
export interface Reservation { order_id: number; branch_id: number; lines: RecipeUse[]; state: ReservationState }

export type StockMap = Record<string, StockLevel>;
export const stockKey = (ingredientId: number, branchId: number) => `${ingredientId}:${branchId}`;

const r3 = (n: number) => Math.round(n * 1000) / 1000;

export function level(stock: StockMap, ingredientId: number, branchId: number): StockLevel {
  return stock[stockKey(ingredientId, branchId)] ?? { on_hand: 0, reserved: 0 };
}

export const available = (l: StockLevel) => r3(l.on_hand - l.reserved);

export function stockStatus(l: StockLevel, threshold: number): "in_stock" | "low_stock" | "out_of_stock" {
  const a = available(l);
  if (a <= 0) return "out_of_stock";
  if (a <= threshold) return "low_stock";
  return "in_stock";
}

/** Total ingredient use for an order: recipe quantity × ordered quantity. */
export function orderUsage(
  items: { food_item: number; quantity: number }[],
  recipes: { food_item: number; lines: { inventory_item: number; quantity: number }[] }[],
): RecipeUse[] {
  const totals = new Map<number, number>();
  for (const it of items) {
    const recipe = recipes.find((r) => r.food_item === it.food_item);
    if (!recipe) continue;
    for (const l of recipe.lines) totals.set(l.inventory_item, r3((totals.get(l.inventory_item) ?? 0) + l.quantity * it.quantity));
  }
  return [...totals.entries()].map(([ingredient_id, quantity]) => ({ ingredient_id, quantity }));
}

export class StockError extends Error {}

/** Returns the shortfalls (empty when everything can be reserved). */
export function shortfalls(stock: StockMap, branchId: number, lines: RecipeUse[]) {
  return lines
    .map((l) => ({ ...l, available: available(level(stock, l.ingredient_id, branchId)) }))
    .filter((l) => l.available < l.quantity);
}

function put(stock: StockMap, id: number, branch: number, l: StockLevel): StockMap {
  return { ...stock, [stockKey(id, branch)]: { on_hand: r3(l.on_hand), reserved: r3(Math.max(0, l.reserved)) } };
}

export function reserve(stock: StockMap, branchId: number, lines: RecipeUse[]): StockMap {
  const short = shortfalls(stock, branchId, lines);
  if (short.length) throw new StockError(`Not enough stock for ${short.length} ingredient(s)`);
  return lines.reduce((s, l) => {
    const cur = level(s, l.ingredient_id, branchId);
    return put(s, l.ingredient_id, branchId, { on_hand: cur.on_hand, reserved: cur.reserved + l.quantity });
  }, stock);
}

export function release(stock: StockMap, branchId: number, lines: RecipeUse[]): StockMap {
  return lines.reduce((s, l) => {
    const cur = level(s, l.ingredient_id, branchId);
    return put(s, l.ingredient_id, branchId, { on_hand: cur.on_hand, reserved: cur.reserved - l.quantity });
  }, stock);
}

export function deduct(stock: StockMap, branchId: number, lines: RecipeUse[]): StockMap {
  return lines.reduce((s, l) => {
    const cur = level(s, l.ingredient_id, branchId);
    return put(s, l.ingredient_id, branchId, { on_hand: cur.on_hand - l.quantity, reserved: cur.reserved - l.quantity });
  }, stock);
}

const HOLDING = ["confirmed", "preparing", "ready"];

/**
 * Applies an order status change to stock. Returns the new stock, the new
 * reservation (or null) and the ledger kind written, if any.
 */
export function applyOrderStatus(
  stock: StockMap,
  reservation: Reservation | null,
  order: { id: number; branch_id: number; usage: RecipeUse[] },
  nextStatus: string,
): { stock: StockMap; reservation: Reservation | null; kind: "reserve" | "deduct" | "release" | null } {
  const held = reservation?.state === "reserved";
  if (HOLDING.includes(nextStatus)) {
    if (held || reservation?.state === "deducted") return { stock, reservation, kind: null };
    const s = reserve(stock, order.branch_id, order.usage);
    return { stock: s, reservation: { order_id: order.id, branch_id: order.branch_id, lines: order.usage, state: "reserved" }, kind: "reserve" };
  }
  if (nextStatus === "completed") {
    if (reservation?.state === "deducted") return { stock, reservation, kind: null };
    // Completed straight from "pending": reserve first so the shortfall check still applies.
    const base = held ? stock : reserve(stock, order.branch_id, order.usage);
    const lines = held ? reservation!.lines : order.usage;
    return { stock: deduct(base, order.branch_id, lines), reservation: { order_id: order.id, branch_id: order.branch_id, lines, state: "deducted" }, kind: "deduct" };
  }
  if (nextStatus === "cancelled") {
    if (!held) return { stock, reservation, kind: null };
    return { stock: release(stock, reservation!.branch_id, reservation!.lines), reservation: { ...reservation!, state: "released" }, kind: "release" };
  }
  return { stock, reservation, kind: null };
}

/** How many portions of a dish a branch can still make (Infinity when no recipe). */
export function portionsAvailable(stock: StockMap, branchId: number, recipe?: { lines: { inventory_item: number; quantity: number }[] }) {
  if (!recipe || !recipe.lines.length) return Infinity;
  return Math.min(...recipe.lines.map((l) => (l.quantity > 0 ? Math.floor(available(level(stock, l.inventory_item, branchId)) / l.quantity) : Infinity)));
}
