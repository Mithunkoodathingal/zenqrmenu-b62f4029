// Unified checkout — auto-routes based on cart mode. Keeps Dine-in on the
// existing MenuViewPage flow untouched.
import { Navigate } from "@live/router-compat";
import { useCart } from "@live/context/CartContext";
import PickupPage from "./PickupPage";
import DeliveryPage from "./DeliveryPage";

export default function CheckoutPage() {
  const cart = useCart();
  if (cart.mode === "pickup") return <PickupPage />;
  if (cart.mode === "delivery") return <DeliveryPage />;
  // Dine-in falls back to menu page (existing flow).
  return <Navigate to="/menu" replace />;
}
