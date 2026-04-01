import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import {
  QrCode, Plus, Trash2, Edit, Utensils, Settings, BarChart3, LogOut,
  ChevronDown, ChevronUp, Image as ImageIcon
} from "lucide-react";

type MenuItem = {
  id: string;
  name: string;
  description: string;
  price: string;
  category: string;
  image?: string;
};

type Category = {
  id: string;
  name: string;
  expanded: boolean;
};

const sampleCategories: Category[] = [
  { id: "1", name: "Starters", expanded: true },
  { id: "2", name: "Main Course", expanded: true },
  { id: "3", name: "Beverages", expanded: false },
  { id: "4", name: "Desserts", expanded: false },
];

const sampleItems: MenuItem[] = [
  { id: "1", name: "Paneer Tikka", description: "Grilled cottage cheese marinated in spices", price: "249", category: "1" },
  { id: "2", name: "Spring Rolls", description: "Crispy vegetable rolls with sweet chili sauce", price: "199", category: "1" },
  { id: "3", name: "Butter Chicken", description: "Tender chicken in rich creamy tomato gravy", price: "349", category: "2" },
  { id: "4", name: "Dal Makhani", description: "Slow-cooked black lentils in butter and cream", price: "279", category: "2" },
  { id: "5", name: "Masala Chai", description: "Indian spiced tea with milk", price: "49", category: "3" },
  { id: "6", name: "Gulab Jamun", description: "Deep fried milk dumplings in sugar syrup", price: "149", category: "4" },
];

const DashboardPage = () => {
  const [activeTab, setActiveTab] = useState<"menu" | "qr" | "restaurant" | "analytics">("menu");
  const [categories, setCategories] = useState(sampleCategories);
  const [items, setItems] = useState(sampleItems);
  const [showAddItem, setShowAddItem] = useState(false);
  const [showAddCategory, setShowAddCategory] = useState(false);
  const [newCategory, setNewCategory] = useState("");
  const [newItem, setNewItem] = useState<Partial<MenuItem>>({ category: "1" });
  const [tables, setTables] = useState([1, 2, 3, 4, 5, 6]);
  const [restaurantName, setRestaurantName] = useState("My Restaurant");

  const toggleCategory = (id: string) => {
    setCategories((cats) => cats.map((c) => (c.id === id ? { ...c, expanded: !c.expanded } : c)));
  };

  const addCategory = () => {
    if (!newCategory.trim()) return;
    setCategories([...categories, { id: Date.now().toString(), name: newCategory, expanded: true }]);
    setNewCategory("");
    setShowAddCategory(false);
  };

  const addItem = () => {
    if (!newItem.name || !newItem.price) return;
    setItems([...items, { ...newItem, id: Date.now().toString() } as MenuItem]);
    setNewItem({ category: categories[0]?.id || "1" });
    setShowAddItem(false);
  };

  const deleteItem = (id: string) => {
    setItems(items.filter((item) => item.id !== id));
  };

  const sidebarItems = [
    { key: "menu" as const, icon: Utensils, label: "Manage Menu" },
    { key: "qr" as const, icon: QrCode, label: "Generate QR" },
    { key: "restaurant" as const, icon: Settings, label: "Restaurant" },
    { key: "analytics" as const, icon: BarChart3, label: "Analytics" },
  ];

  return (
    <div className="min-h-screen flex">
      {/* Sidebar */}
      <aside className="w-64 border-r bg-card hidden lg:flex flex-col">
        <div className="p-4 border-b">
          <Link to="/" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg gradient-primary">
              <QrCode className="h-4 w-4 text-primary-foreground" />
            </div>
            <span className="text-lg font-bold font-heading text-gradient">zen menu</span>
          </Link>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {sidebarItems.map((item) => (
            <button
              key={item.key}
              onClick={() => setActiveTab(item.key)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                activeTab === item.key
                  ? "bg-accent text-accent-foreground"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted"
              }`}
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </button>
          ))}
        </nav>
        <div className="p-3 border-t">
          <Link to="/">
            <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted">
              <LogOut className="h-4 w-4" />
              Log Out
            </button>
          </Link>
        </div>
      </aside>

      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-50 bg-card border-b">
        <div className="flex items-center justify-between p-3">
          <Link to="/" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg gradient-primary">
              <QrCode className="h-4 w-4 text-primary-foreground" />
            </div>
            <span className="text-lg font-bold font-heading text-gradient">zen menu</span>
          </Link>
        </div>
        <div className="flex border-t overflow-x-auto">
          {sidebarItems.map((item) => (
            <button
              key={item.key}
              onClick={() => setActiveTab(item.key)}
              className={`flex-1 flex items-center justify-center gap-1.5 px-2 py-2.5 text-xs font-medium transition-colors whitespace-nowrap ${
                activeTab === item.key ? "text-primary border-b-2 border-primary" : "text-muted-foreground"
              }`}
            >
              <item.icon className="h-3.5 w-3.5" />
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main */}
      <main className="flex-1 lg:p-8 p-4 pt-28 lg:pt-8 overflow-auto">
        {/* Menu Management */}
        {activeTab === "menu" && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <h1 className="text-2xl font-bold font-heading">Manage Menu</h1>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => setShowAddCategory(true)}>
                  <Plus className="h-4 w-4 mr-1" /> Category
                </Button>
                <Button variant="hero" size="sm" onClick={() => setShowAddItem(true)}>
                  <Plus className="h-4 w-4 mr-1" /> Item
                </Button>
              </div>
            </div>

            {/* Add Category Modal */}
            {showAddCategory && (
              <Card className="p-4 mb-4 shadow-card">
                <h3 className="font-semibold mb-3">Add Category</h3>
                <div className="flex gap-2">
                  <Input
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    placeholder="Category name"
                  />
                  <Button variant="hero" onClick={addCategory}>Add</Button>
                  <Button variant="outline" onClick={() => setShowAddCategory(false)}>Cancel</Button>
                </div>
              </Card>
            )}

            {/* Add Item Modal */}
            {showAddItem && (
              <Card className="p-4 mb-4 shadow-card">
                <h3 className="font-semibold mb-3">Add Menu Item</h3>
                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <Label>Item Name</Label>
                    <Input
                      value={newItem.name || ""}
                      onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
                      placeholder="e.g. Butter Chicken"
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label>Price (₹)</Label>
                    <Input
                      value={newItem.price || ""}
                      onChange={(e) => setNewItem({ ...newItem, price: e.target.value })}
                      placeholder="e.g. 349"
                      className="mt-1"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <Label>Description</Label>
                    <Textarea
                      value={newItem.description || ""}
                      onChange={(e) => setNewItem({ ...newItem, description: e.target.value })}
                      placeholder="Brief description..."
                      className="mt-1"
                      rows={2}
                    />
                  </div>
                  <div>
                    <Label>Category</Label>
                    <select
                      value={newItem.category}
                      onChange={(e) => setNewItem({ ...newItem, category: e.target.value })}
                      className="mt-1 w-full rounded-md border bg-background px-3 py-2 text-sm"
                    >
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="flex gap-2 mt-4">
                  <Button variant="hero" onClick={addItem}>Add Item</Button>
                  <Button variant="outline" onClick={() => setShowAddItem(false)}>Cancel</Button>
                </div>
              </Card>
            )}

            {/* Categories & Items */}
            <div className="space-y-4">
              {categories.map((cat) => {
                const catItems = items.filter((i) => i.category === cat.id);
                return (
                  <Card key={cat.id} className="shadow-card overflow-hidden">
                    <button
                      onClick={() => toggleCategory(cat.id)}
                      className="w-full flex items-center justify-between p-4 hover:bg-muted/50 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <span className="font-semibold">{cat.name}</span>
                        <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
                          {catItems.length} items
                        </span>
                      </div>
                      {cat.expanded ? <ChevronUp className="h-4 w-4 text-muted-foreground" /> : <ChevronDown className="h-4 w-4 text-muted-foreground" />}
                    </button>
                    {cat.expanded && (
                      <div className="border-t">
                        {catItems.length === 0 ? (
                          <p className="p-4 text-sm text-muted-foreground text-center">No items yet</p>
                        ) : (
                          catItems.map((item) => (
                            <div key={item.id} className="flex items-center justify-between p-4 border-b last:border-b-0 hover:bg-muted/30 transition-colors">
                              <div className="flex items-center gap-3">
                                <div className="h-10 w-10 rounded-lg bg-accent flex items-center justify-center">
                                  <ImageIcon className="h-4 w-4 text-accent-foreground" />
                                </div>
                                <div>
                                  <p className="font-medium text-sm">{item.name}</p>
                                  <p className="text-xs text-muted-foreground">{item.description}</p>
                                </div>
                              </div>
                              <div className="flex items-center gap-3">
                                <span className="font-semibold text-sm">₹{item.price}</span>
                                <Button variant="ghost" size="icon" className="h-8 w-8">
                                  <Edit className="h-3.5 w-3.5" />
                                </Button>
                                <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => deleteItem(item.id)}>
                                  <Trash2 className="h-3.5 w-3.5" />
                                </Button>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    )}
                  </Card>
                );
              })}
            </div>
          </div>
        )}

        {/* QR Code Generation */}
        {activeTab === "qr" && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <h1 className="text-2xl font-bold font-heading">Generate QR Codes</h1>
              <Button variant="hero" size="sm" onClick={() => setTables([...tables, tables.length + 1])}>
                <Plus className="h-4 w-4 mr-1" /> Add Table
              </Button>
            </div>
            <p className="text-muted-foreground mb-6">
              Each table gets a unique QR code that links directly to your digital menu. 
              Print and place them on your tables.
            </p>

            <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {tables.map((table) => (
                <Card key={table} className="p-6 shadow-card text-center">
                  <div className="mx-auto h-32 w-32 bg-muted rounded-lg flex items-center justify-center mb-4">
                    <QrCode className="h-20 w-20 text-primary" />
                  </div>
                  <h3 className="font-semibold mb-1">Table {table}</h3>
                  <p className="text-xs text-muted-foreground mb-4">Scan to view menu</p>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" className="flex-1">Download</Button>
                    <Button variant="ghost" size="sm" className="text-destructive" onClick={() => setTables(tables.filter((t) => t !== table))}>
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Restaurant Settings */}
        {activeTab === "restaurant" && (
          <div className="max-w-2xl">
            <h1 className="text-2xl font-bold font-heading mb-6">Restaurant Settings</h1>
            <Card className="p-6 shadow-card">
              <div className="space-y-4">
                <div>
                  <Label>Restaurant Name</Label>
                  <Input value={restaurantName} onChange={(e) => setRestaurantName(e.target.value)} className="mt-1" />
                </div>
                <div>
                  <Label>Cuisine Type</Label>
                  <Input placeholder="e.g. Indian, Chinese, Italian" className="mt-1" />
                </div>
                <div>
                  <Label>Address</Label>
                  <Textarea placeholder="Full restaurant address" className="mt-1" rows={2} />
                </div>
                <div>
                  <Label>Phone Number</Label>
                  <Input placeholder="+91 9876543210" className="mt-1" />
                </div>
                <div>
                  <Label>Logo</Label>
                  <div className="mt-1 border-2 border-dashed rounded-lg p-6 text-center cursor-pointer hover:border-primary transition-colors">
                    <ImageIcon className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
                    <p className="text-sm text-muted-foreground">Click to upload logo</p>
                  </div>
                </div>
                <Button variant="hero" className="w-full">Save Changes</Button>
              </div>
            </Card>
          </div>
        )}

        {/* Analytics */}
        {activeTab === "analytics" && (
          <div>
            <h1 className="text-2xl font-bold font-heading mb-6">Analytics</h1>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              {[
                { label: "Total Scans", value: "1,247", change: "+12%" },
                { label: "Menu Views", value: "3,891", change: "+8%" },
                { label: "Active Tables", value: tables.length.toString(), change: "" },
                { label: "Menu Items", value: items.length.toString(), change: "" },
              ].map((stat) => (
                <Card key={stat.label} className="p-5 shadow-card">
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                  <p className="text-2xl font-bold mt-1">{stat.value}</p>
                  {stat.change && <p className="text-xs text-accent-foreground mt-1">{stat.change} this week</p>}
                </Card>
              ))}
            </div>

            <Card className="p-6 shadow-card">
              <h3 className="font-semibold mb-4">Top Viewed Items</h3>
              <div className="space-y-3">
                {items.slice(0, 5).map((item, i) => (
                  <div key={item.id} className="flex items-center justify-between py-2 border-b last:border-b-0">
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-bold text-muted-foreground w-6">{i + 1}.</span>
                      <span className="text-sm font-medium">{item.name}</span>
                    </div>
                    <span className="text-sm text-muted-foreground">{Math.floor(Math.random() * 200 + 50)} views</span>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        )}
      </main>
    </div>
  );
};

export default DashboardPage;
