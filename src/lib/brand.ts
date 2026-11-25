/** Public identity only. Never use these values to rewrite API or storage identifiers. */
export const BRAND = {
  name: "OrbitDine",
  website: "https://orbitdine.com",
  title: "OrbitDine — Restaurants, ordering & operations",
  description: "Discover restaurants and order for pickup, delivery or catering. Manage menus, orders, kitchen, inventory and your restaurant business with OrbitDine.",
  logoUrl: null as string | null,
};

export function publicBrandText(value: string) {
  return value.replace(/ZenQR\s*Menu|Zen\s+Menu|zen menu/gi, BRAND.name);
}