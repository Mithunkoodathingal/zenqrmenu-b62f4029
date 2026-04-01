import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { QrCode, ShoppingCart, Plus, Minus, X, Send } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

type CartItem = {
  id: string;
  name: string;
  price: number;
  quantity: number;
};

const categories = [
  { id: "1", name: "Starters" },
  { id: "2", name: "Main Course" },
  { id: "3", name: "Beverages" },
  { id: "4", name: "Desserts" },
];

const menuItems = [
  { id: "1", name: "Paneer Tikka", description: "Grilled cottage cheese marinated in aromatic spices and yogurt", price: 249, category: "1", veg: true },
  { id: "2", name: "Spring Rolls", description: "Crispy vegetable rolls served with sweet chili sauce", price: 199, category: "1", veg: true },
  { id: "3", name: "Chicken Seekh Kebab", description: "Minced chicken skewers with herbs and spices", price: 299, category: "1", veg: false },
  { id: "4", name: "Butter Chicken", description: "Tender chicken in rich creamy tomato gravy", price: 349, category: "2", veg: false },
  { id: "5", name: "Dal Makhani", description: "Slow-cooked black lentils in butter and cream", price: 279, category: "2", veg: true },
  { id: "6", name: "Paneer Butter Masala", description: "Cottage cheese cubes in a velvety tomato-cashew gravy", price: 299, category: "2", veg: true },
  { id: "7", name: "Biryani", description: "Fragrant basmati rice with aromatic spices and herbs", price: 329, category: "2", veg: false },
  { id: "8", name: "Masala Chai", description: "Indian spiced tea with milk", price: 49, category: "3", veg: true },
  { id: "9", name: "Mango Lassi", description: "Creamy yogurt drink blended with alphonso mango", price: 99, category: "3", veg: true },
  { id: "10", name: "Fresh Lime Soda", description: "Refreshing lime with soda, sweet or salted", price: 69, category: "3", veg: true },
  { id: "11", name: "Gulab Jamun", description: "Deep fried milk dumplings soaked in rose sugar syrup", price: 149, category: "4", veg: true },
  { id: "12", name: "Rasmalai", description: "Soft cottage cheese discs in chilled saffron milk", price: 169, category: "4", veg: true },
];

const MenuViewPage = () => {
  const [searchParams] = useSearchParams();
  const table = searchParams.get("table") || "1";
  const [activeCategory, setActiveCategory] = useState("1");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [showCart, setShowCart] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);

  const addToCart = (item: typeof menuItems[0]) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.id === item.id);
      if (existing) return prev.map((c) => c.id === item.id ? { ...c, quantity: c.quantity + 1 } : c);
      return [...prev, { id: item.id, name: item.name, price: item.price, quantity: 1 }];
    });
  };

  const updateQuantity = (id: string, delta: number) => {
    setCart((prev) =>
      prev.map((c) => c.id === id ? { ...c, quantity: Math.max(0, c.quantity + delta) } : c).filter((c) => c.quantity > 0)
    );
  };

  const getItemQty = (id: string) => cart.find((c) => c.id === id)?.quantity || 0;
  const totalItems = cart.reduce((s, c) => s + c.quantity, 0);
  const totalPrice = cart.reduce((s, c) => s + c.price * c.quantity, 0);

  const placeOrder = () => {
    setOrderPlaced(true);
    setTimeout(() => {
      setCart([]);
      setShowCart(false);
      setOrderPlaced(false);
    }, 3000);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-card border-b shadow-sm">
        <div className="max-w-lg mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg gradient-primary">
                <QrCode className="h-4 w-4 text-primary-foreground" />
              </div>
              <div>
                <span className="text-lg font-bold font-heading text-gradient">zen menu</span>
                <p className="text-xs text-muted-foreground -mt-0.5">My Restaurant</p>
              </div>
            </div>
            <Badge variant="outline" className="text-xs font-medium">
              Table {table}
            </Badge>
          </div>
        </div>

        {/* Category Tabs */}
        <div className="max-w-lg mx-auto px-4 pb-2">
          <div className="flex gap-2 overflow-x-auto scrollbar-hide">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                  activeCategory === cat.id
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground hover:bg-muted/80"
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Menu Items */}
      <main className="max-w-lg mx-auto px-4 py-4 pb-24">
        <div className="space-y-3">
          {menuItems
            .filter((item) => item.category === activeCategory)
            .map((item) => {
              const qty = getItemQty(item.id);
              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <Card className="p-4 shadow-card">
                    <div className="flex justify-between gap-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className={`h-3.5 w-3.5 rounded-sm border-2 flex items-center justify-center ${item.veg ? 'border-green-600' : 'border-red-600'}`}>
                            <span className={`h-1.5 w-1.5 rounded-full ${item.veg ? 'bg-green-600' : 'bg-red-600'}`} />
                          </span>
                          <h3 className="font-semibold text-sm">{item.name}</h3>
                        </div>
                        <p className="text-xs text-muted-foreground mb-2 leading-relaxed">{item.description}</p>
                        <span className="font-bold text-sm">₹{item.price}</span>
                      </div>
                      <div className="flex flex-col items-center justify-end">
                        {qty === 0 ? (
                          <Button
                            size="sm"
                            variant="outline"
                            className="border-primary text-primary hover:bg-primary hover:text-primary-foreground font-semibold px-5"
                            onClick={() => addToCart(item)}
                          >
                            ADD
                          </Button>
                        ) : (
                          <div className="flex items-center gap-2 bg-primary rounded-lg px-1">
                            <Button size="icon" variant="ghost" className="h-7 w-7 text-primary-foreground hover:bg-primary/80" onClick={() => updateQuantity(item.id, -1)}>
                              <Minus className="h-3.5 w-3.5" />
                            </Button>
                            <span className="text-sm font-bold text-primary-foreground w-4 text-center">{qty}</span>
                            <Button size="icon" variant="ghost" className="h-7 w-7 text-primary-foreground hover:bg-primary/80" onClick={() => updateQuantity(item.id, 1)}>
                              <Plus className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        )}
                      </div>
                    </div>
                  </Card>
                </motion.div>
              );
            })}
        </div>
      </main>

      {/* Cart Bar */}
      {totalItems > 0 && !showCart && (
        <motion.div
          initial={{ y: 100 }}
          animate={{ y: 0 }}
          className="fixed bottom-0 left-0 right-0 z-50 p-4"
        >
          <div className="max-w-lg mx-auto">
            <Button
              variant="hero"
              className="w-full py-6 text-base shadow-xl"
              onClick={() => setShowCart(true)}
            >
              <ShoppingCart className="h-5 w-5 mr-2" />
              {totalItems} item{totalItems > 1 ? "s" : ""} · ₹{totalPrice}
              <span className="ml-auto text-sm opacity-80">View Cart →</span>
            </Button>
          </div>
        </motion.div>
      )}

      {/* Cart Drawer */}
      <AnimatePresence>
        {showCart && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black z-50"
              onClick={() => setShowCart(false)}
            />
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="fixed bottom-0 left-0 right-0 z-50 bg-card rounded-t-2xl max-h-[80vh] overflow-auto"
            >
              <div className="max-w-lg mx-auto p-5">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-bold font-heading">Your Order</h2>
                  <Button size="icon" variant="ghost" onClick={() => setShowCart(false)}>
                    <X className="h-5 w-5" />
                  </Button>
                </div>

                {orderPlaced ? (
                  <motion.div
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="text-center py-8"
                  >
                    <div className="h-16 w-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
                      <Send className="h-8 w-8 text-green-600" />
                    </div>
                    <h3 className="text-xl font-bold mb-1">Order Placed!</h3>
                    <p className="text-muted-foreground text-sm">Your order has been sent to the kitchen</p>
                  </motion.div>
                ) : (
                  <>
                    <div className="space-y-3 mb-4">
                      {cart.map((item) => (
                        <div key={item.id} className="flex items-center justify-between py-2 border-b last:border-0">
                          <div>
                            <p className="font-medium text-sm">{item.name}</p>
                            <p className="text-xs text-muted-foreground">₹{item.price} each</p>
                          </div>
                          <div className="flex items-center gap-3">
                            <div className="flex items-center gap-1.5 bg-muted rounded-lg px-1">
                              <Button size="icon" variant="ghost" className="h-6 w-6" onClick={() => updateQuantity(item.id, -1)}>
                                <Minus className="h-3 w-3" />
                              </Button>
                              <span className="text-sm font-semibold w-4 text-center">{item.quantity}</span>
                              <Button size="icon" variant="ghost" className="h-6 w-6" onClick={() => updateQuantity(item.id, 1)}>
                                <Plus className="h-3 w-3" />
                              </Button>
                            </div>
                            <span className="font-semibold text-sm w-14 text-right">₹{item.price * item.quantity}</span>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="flex items-center justify-between py-3 border-t font-bold">
                      <span>Total</span>
                      <span>₹{totalPrice}</span>
                    </div>

                    <Button variant="hero" className="w-full py-6 text-base mt-2" onClick={placeOrder}>
                      <Send className="h-5 w-5 mr-2" /> Place Order
                    </Button>
                  </>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

export default MenuViewPage;
