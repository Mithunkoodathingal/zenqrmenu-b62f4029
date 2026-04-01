import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import {
  QrCode, Plus, Trash2, Utensils, Settings, BarChart3, LogOut,
  Image as ImageIcon, ClipboardList, ExternalLink
} from "lucide-react";
import MenuManager, { sampleCategories, sampleItems, type Category, type MenuItem } from "@/components/dashboard/MenuManager";
import OrdersManager from "@/components/dashboard/OrdersManager";

const DashboardPage = () => {
  const [activeTab, setActiveTab] = useState<"menu" | "orders" | "qr" | "restaurant" | "analytics">("menu");
  const [categories, setCategories] = useState<Category[]>(sampleCategories);
  const [items, setItems] = useState<MenuItem[]>(sampleItems);
  const [tables, setTables] = useState([1, 2, 3, 4, 5, 6]);
  const [restaurantName, setRestaurantName] = useState("My Restaurant");

  const sidebarItems = [
    { key: "menu" as const, icon: Utensils, label: "Manage Menu" },
    { key: "orders" as const, icon: ClipboardList, label: "View Orders" },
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
              {item.key === "orders" && (
                <span className="ml-auto h-5 w-5 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center font-bold">2</span>
              )}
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
        {activeTab === "menu" && (
          <MenuManager categories={categories} setCategories={setCategories} items={items} setItems={setItems} />
        )}

        {activeTab === "orders" && <OrdersManager />}

        {/* QR Code Generation */}
        {activeTab === "qr" && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <h1 className="text-2xl font-bold font-heading">Generate QR Codes</h1>
              <div className="flex gap-2">
                <Link to="/menu?table=demo" target="_blank">
                  <Button variant="outline" size="sm">
                    <ExternalLink className="h-4 w-4 mr-1" /> Preview Menu
                  </Button>
                </Link>
                <Button variant="hero" size="sm" onClick={() => setTables([...tables, tables.length + 1])}>
                  <Plus className="h-4 w-4 mr-1" /> Add Table
                </Button>
              </div>
            </div>

            {/* Demo QR Banner */}
            <Card className="p-5 mb-6 shadow-card border-primary/20 bg-primary/5">
              <div className="flex items-center gap-4">
                <div className="h-20 w-20 bg-card rounded-xl flex items-center justify-center border shadow-sm">
                  <QrCode className="h-14 w-14 text-primary" />
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-sm mb-1">Demo QR – Try Your Menu</h3>
                  <p className="text-xs text-muted-foreground mb-2">
                    Scan or click to see how your customers will experience the digital menu.
                  </p>
                  <Link to="/menu?table=demo" target="_blank">
                    <Button size="sm" variant="hero">
                      <ExternalLink className="h-3.5 w-3.5 mr-1" /> Open Demo Menu
                    </Button>
                  </Link>
                </div>
              </div>
            </Card>

            <p className="text-muted-foreground mb-6">
              Each table gets a unique QR code linking to your digital menu. Print and place them on your tables.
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
                    <Link to={`/menu?table=${table}`} target="_blank" className="flex-1">
                      <Button variant="outline" size="sm" className="w-full">Preview</Button>
                    </Link>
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
