import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import {
  Plus, Trash2, Edit, ChevronDown, ChevronUp, Image as ImageIcon, Pause, Play
} from "lucide-react";

export type MenuItem = {
  id: string;
  name: string;
  description: string;
  price: string;
  category: string;
  image?: string;
  paused?: boolean;
};

export type Category = {
  id: string;
  name: string;
  expanded: boolean;
};

export const sampleCategories: Category[] = [
  { id: "1", name: "Starters", expanded: true },
  { id: "2", name: "Main Course", expanded: true },
  { id: "3", name: "Beverages", expanded: false },
  { id: "4", name: "Desserts", expanded: false },
];

export const sampleItems: MenuItem[] = [
  { id: "1", name: "Paneer Tikka", description: "Grilled cottage cheese marinated in spices", price: "249", category: "1" },
  { id: "2", name: "Spring Rolls", description: "Crispy vegetable rolls with sweet chili sauce", price: "199", category: "1" },
  { id: "3", name: "Butter Chicken", description: "Tender chicken in rich creamy tomato gravy", price: "349", category: "2" },
  { id: "4", name: "Dal Makhani", description: "Slow-cooked black lentils in butter and cream", price: "279", category: "2" },
  { id: "5", name: "Masala Chai", description: "Indian spiced tea with milk", price: "49", category: "3" },
  { id: "6", name: "Mango Lassi", description: "Creamy yogurt drink blended with alphonso mango", price: "99", category: "3" },
  { id: "7", name: "Gulab Jamun", description: "Deep fried milk dumplings in sugar syrup", price: "149", category: "4" },
  { id: "8", name: "Rasmalai", description: "Soft cottage cheese discs in saffron milk", price: "169", category: "4" },
];

type Props = {
  categories: Category[];
  setCategories: React.Dispatch<React.SetStateAction<Category[]>>;
  items: MenuItem[];
  setItems: React.Dispatch<React.SetStateAction<MenuItem[]>>;
};

const MenuManager = ({ categories, setCategories, items, setItems }: Props) => {
  const [showAddItem, setShowAddItem] = useState(false);
  const [showAddCategory, setShowAddCategory] = useState(false);
  const [newCategory, setNewCategory] = useState("");
  const [newItem, setNewItem] = useState<Partial<MenuItem>>({ category: "1" });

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

  return (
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

      {showAddCategory && (
        <Card className="p-4 mb-4 shadow-card">
          <h3 className="font-semibold mb-3">Add Category</h3>
          <div className="flex gap-2">
            <Input value={newCategory} onChange={(e) => setNewCategory(e.target.value)} placeholder="Category name" />
            <Button variant="hero" onClick={addCategory}>Add</Button>
            <Button variant="outline" onClick={() => setShowAddCategory(false)}>Cancel</Button>
          </div>
        </Card>
      )}

      {showAddItem && (
        <Card className="p-4 mb-4 shadow-card">
          <h3 className="font-semibold mb-3">Add Menu Item</h3>
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <Label>Item Name</Label>
              <Input value={newItem.name || ""} onChange={(e) => setNewItem({ ...newItem, name: e.target.value })} placeholder="e.g. Butter Chicken" className="mt-1" />
            </div>
            <div>
              <Label>Price (₹)</Label>
              <Input value={newItem.price || ""} onChange={(e) => setNewItem({ ...newItem, price: e.target.value })} placeholder="e.g. 349" className="mt-1" />
            </div>
            <div className="sm:col-span-2">
              <Label>Description</Label>
              <Textarea value={newItem.description || ""} onChange={(e) => setNewItem({ ...newItem, description: e.target.value })} placeholder="Brief description..." className="mt-1" rows={2} />
            </div>
            <div>
              <Label>Category</Label>
              <select value={newItem.category} onChange={(e) => setNewItem({ ...newItem, category: e.target.value })} className="mt-1 w-full rounded-md border bg-background px-3 py-2 text-sm">
                {categories.map((c) => (<option key={c.id} value={c.id}>{c.name}</option>))}
              </select>
            </div>
          </div>
          <div className="flex gap-2 mt-4">
            <Button variant="hero" onClick={addItem}>Add Item</Button>
            <Button variant="outline" onClick={() => setShowAddItem(false)}>Cancel</Button>
          </div>
        </Card>
      )}

      <div className="space-y-4">
        {categories.map((cat) => {
          const catItems = items.filter((i) => i.category === cat.id);
          return (
            <Card key={cat.id} className="shadow-card overflow-hidden">
              <button onClick={() => toggleCategory(cat.id)} className="w-full flex items-center justify-between p-4 hover:bg-muted/50 transition-colors">
                <div className="flex items-center gap-3">
                  <span className="font-semibold">{cat.name}</span>
                  <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full">{catItems.length} items</span>
                </div>
                {cat.expanded ? <ChevronUp className="h-4 w-4 text-muted-foreground" /> : <ChevronDown className="h-4 w-4 text-muted-foreground" />}
              </button>
              {cat.expanded && (
                <div className="border-t">
                  {catItems.length === 0 ? (
                    <p className="p-4 text-sm text-muted-foreground text-center">No items yet</p>
                  ) : (
                    catItems.map((item) => (
                      <div key={item.id} className={`flex items-center justify-between p-4 border-b last:border-b-0 hover:bg-muted/30 transition-colors ${item.paused ? "opacity-50" : ""}`}>
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-lg bg-accent flex items-center justify-center">
                            <ImageIcon className="h-4 w-4 text-accent-foreground" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <p className="font-medium text-sm">{item.name}</p>
                              {item.paused && <span className="text-xs bg-muted text-muted-foreground px-1.5 py-0.5 rounded">Paused</span>}
                            </div>
                            <p className="text-xs text-muted-foreground">{item.description}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-semibold text-sm">₹{item.price}</span>
                          <Button
                            variant="ghost"
                            size="icon"
                            className={`h-8 w-8 ${item.paused ? "text-primary" : "text-muted-foreground"}`}
                            onClick={() => setItems(items.map((i) => i.id === item.id ? { ...i, paused: !i.paused } : i))}
                            title={item.paused ? "Resume item" : "Pause item"}
                          >
                            {item.paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
                          </Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8"><Edit className="h-3.5 w-3.5" /></Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => deleteItem(item.id)}><Trash2 className="h-3.5 w-3.5" /></Button>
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
  );
};

export default MenuManager;
