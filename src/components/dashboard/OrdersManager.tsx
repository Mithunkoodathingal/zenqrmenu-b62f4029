import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Check, Clock, ChefHat, Eye } from "lucide-react";

export type OrderItem = {
  name: string;
  quantity: number;
  price: string;
};

export type Order = {
  id: string;
  tableNumber: number;
  items: OrderItem[];
  status: "pending" | "preparing" | "completed";
  time: string;
  total: string;
};

const initialOrders: Order[] = [
  {
    id: "ORD-001",
    tableNumber: 3,
    items: [
      { name: "Butter Chicken", quantity: 2, price: "349" },
      { name: "Naan", quantity: 4, price: "49" },
      { name: "Masala Chai", quantity: 2, price: "49" },
    ],
    status: "pending",
    time: "2 mins ago",
    total: "992",
  },
  {
    id: "ORD-002",
    tableNumber: 1,
    items: [
      { name: "Paneer Tikka", quantity: 1, price: "249" },
      { name: "Dal Makhani", quantity: 1, price: "279" },
      { name: "Mango Lassi", quantity: 2, price: "99" },
    ],
    status: "pending",
    time: "5 mins ago",
    total: "726",
  },
  {
    id: "ORD-003",
    tableNumber: 5,
    items: [
      { name: "Spring Rolls", quantity: 2, price: "199" },
      { name: "Gulab Jamun", quantity: 3, price: "149" },
    ],
    status: "preparing",
    time: "12 mins ago",
    total: "845",
  },
  {
    id: "ORD-004",
    tableNumber: 2,
    items: [
      { name: "Butter Chicken", quantity: 1, price: "349" },
      { name: "Rasmalai", quantity: 2, price: "169" },
    ],
    status: "completed",
    time: "25 mins ago",
    total: "687",
  },
];

const statusConfig = {
  pending: { label: "New Order", color: "bg-orange-100 text-orange-700 border-orange-200", icon: Clock },
  preparing: { label: "Preparing", color: "bg-blue-100 text-blue-700 border-blue-200", icon: ChefHat },
  completed: { label: "Completed", color: "bg-green-100 text-green-700 border-green-200", icon: Check },
};

const OrdersManager = () => {
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [filter, setFilter] = useState<"all" | "pending" | "preparing" | "completed">("all");
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);

  const updateStatus = (orderId: string, newStatus: Order["status"]) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
    );
  };

  const filteredOrders = filter === "all" ? orders : orders.filter((o) => o.status === filter);

  const counts = {
    all: orders.length,
    pending: orders.filter((o) => o.status === "pending").length,
    preparing: orders.filter((o) => o.status === "preparing").length,
    completed: orders.filter((o) => o.status === "completed").length,
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold font-heading">View Orders</h1>
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">
            {counts.pending} pending
          </span>
          {counts.pending > 0 && (
            <span className="h-2.5 w-2.5 rounded-full bg-primary animate-pulse" />
          )}
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
        {(["all", "pending", "preparing", "completed"] as const).map((f) => (
          <Button
            key={f}
            variant={filter === f ? "hero" : "outline"}
            size="sm"
            onClick={() => setFilter(f)}
            className="capitalize"
          >
            {f === "all" ? "All Orders" : statusConfig[f].label}
            <span className="ml-1.5 text-xs opacity-70">({counts[f]})</span>
          </Button>
        ))}
      </div>

      {/* Orders List */}
      <div className="space-y-4">
        {filteredOrders.length === 0 ? (
          <Card className="p-8 text-center shadow-card">
            <p className="text-muted-foreground">No orders to show</p>
          </Card>
        ) : (
          filteredOrders.map((order) => {
            const config = statusConfig[order.status];
            const StatusIcon = config.icon;
            const isExpanded = expandedOrder === order.id;

            return (
              <Card key={order.id} className="shadow-card overflow-hidden">
                {/* Order Header */}
                <div
                  className="flex items-center justify-between p-4 cursor-pointer hover:bg-muted/30 transition-colors"
                  onClick={() => setExpandedOrder(isExpanded ? null : order.id)}
                >
                  <div className="flex items-center gap-4">
                    <div className="flex flex-col items-center">
                      <span className="text-xs text-muted-foreground">Table</span>
                      <span className="text-lg font-bold text-primary">{order.tableNumber}</span>
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-sm">{order.id}</span>
                        <Badge variant="outline" className={`text-xs ${config.color}`}>
                          <StatusIcon className="h-3 w-3 mr-1" />
                          {config.label}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {order.items.length} items · ₹{order.total} · {order.time}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Eye className="h-4 w-4 text-muted-foreground" />
                  </div>
                </div>

                {/* Expanded Details */}
                {isExpanded && (
                  <div className="border-t px-4 pb-4">
                    <div className="py-3 space-y-2">
                      {order.items.map((item, i) => (
                        <div key={i} className="flex items-center justify-between text-sm">
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-muted-foreground">{item.quantity}×</span>
                            <span>{item.name}</span>
                          </div>
                          <span className="text-muted-foreground">₹{Number(item.price) * item.quantity}</span>
                        </div>
                      ))}
                    </div>
                    <div className="flex items-center justify-between pt-3 border-t">
                      <span className="font-semibold">Total: ₹{order.total}</span>
                      <div className="flex gap-2">
                        {order.status === "pending" && (
                          <Button size="sm" variant="hero" onClick={() => updateStatus(order.id, "preparing")}>
                            <ChefHat className="h-3.5 w-3.5 mr-1" /> Start Preparing
                          </Button>
                        )}
                        {order.status === "preparing" && (
                          <Button size="sm" variant="hero" onClick={() => updateStatus(order.id, "completed")}>
                            <Check className="h-3.5 w-3.5 mr-1" /> Mark Complete
                          </Button>
                        )}
                        {order.status === "completed" && (
                          <span className="text-sm text-green-600 font-medium flex items-center gap-1">
                            <Check className="h-4 w-4" /> Done
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
};

export default OrdersManager;
