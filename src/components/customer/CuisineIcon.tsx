import { Soup, Coffee, Fish, CakeSlice, Pizza, Sandwich, Leaf, Flame, Utensils, Croissant } from "lucide-react";
export function CuisineIcon({ cuisine }: { cuisine: string }) {
  const key = cuisine.toLowerCase();
  const Icon = /cafe|beverage/.test(key) ? Coffee : /seafood/.test(key) ? Fish : /bakery/.test(key) ? Croissant : /dessert/.test(key) ? CakeSlice : /pizza|italian/.test(key) ? Pizza : /fast|burger|sandwich/.test(key) ? Sandwich : /veg/.test(key) ? Leaf : /arabian|barbecue/.test(key) ? Flame : /biryani|indian|kerala|chinese/.test(key) ? Soup : Utensils;
  return <Icon className="h-6 w-6 text-primary" strokeWidth={1.5} />;
}