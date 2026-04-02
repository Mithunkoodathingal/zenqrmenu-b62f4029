import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import {
  Plus, Trash2, Edit, ChevronDown, ChevronUp, Image as ImageIcon, Pause, Play, Loader2, Check, X
} from "lucide-react";
import { useCategories, useMenuItems, useMenuMutations } from "@/hooks/useMenuData";
import type { ApiMenuItem } from "@/lib/menuApi";

const MenuManager = () => {
  const { data: categories = [], isLoading: catsLoading } = useCategories();
  const { data: items = [], isLoading: itemsLoading } = useMenuItems();
  const { addCategory, removeCategory, addItem, editItem, removeItem } = useMenuMutations();

  const [expandedCats, setExpandedCats] = useState<Set<number>>(new Set());
  const [showAddItem, setShowAddItem] = useState(false);
  const [showAddCategory, setShowAddCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [newItem, setNewItem] = useState<Partial<ApiMenuItem & { category: number }>>({});
  const [editingItem, setEditingItem] = useState<number | null>(null);
  const [editForm, setEditForm] = useState<Partial<ApiMenuItem>>({});
  const [expandedDesc, setExpandedDesc] = useState<Set<number>>(new Set());

  const toggleCategory = (id: number) => {
    setExpandedCats((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const handleAddCategory = () => {
    if (!newCategoryName.trim()) return;
    addCategory.mutate(newCategoryName.trim(), {
      onSuccess: () => { setNewCategoryName(""); setShowAddCategory(false); },
    });
  };

  const handleAddItem = () => {
    if (!newItem.name || !newItem.price || !newItem.category) return;
    addItem.mutate({
      name: newItem.name,
      price: Number(newItem.price),
      description: newItem.description || "",
      category: newItem.category,
      is_available: true,
    }, {
      onSuccess: () => { setNewItem({}); setShowAddItem(false); },
    });
  };

  const handleTogglePause = (item: ApiMenuItem) => {
    editItem.mutate({ id: item.id, data: { is_available: !item.is_available } });
  };

  const startEdit = (item: ApiMenuItem) => {
    setEditingItem(item.id);
    setEditForm({ name: item.name, price: item.price, description: item.description, category: item.category });
  };

  const saveEdit = (id: number) => {
    editItem.mutate({ id, data: editForm }, {
      onSuccess: () => { setEditingItem(null); setEditForm({}); },
    });
  };

  if (catsLoading || itemsLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <span className="ml-3 text-muted-foreground">Loading menu...</span>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold font-heading">Manage Menu</h1>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => setShowAddCategory(true)}>
            <Plus className="h-4 w-4 mr-1" /> Category
          </Button>
          <Button variant="hero" size="sm" onClick={() => { setShowAddItem(true); setNewItem({ category: categories[0]?.id }); }}>
            <Plus className="h-4 w-4 mr-1" /> Item
          </Button>
        </div>
      </div>

      {showAddCategory && (
        <Card className="p-4 mb-4 shadow-card">
          <h3 className="font-semibold mb-3">Add Category</h3>
          <div className="flex gap-2">
            <Input value={newCategoryName} onChange={(e) => setNewCategoryName(e.target.value)} placeholder="Category name" />
            <Button variant="hero" onClick={handleAddCategory} disabled={addCategory.isPending}>
              {addCategory.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Add"}
            </Button>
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
              <Input type="number" value={newItem.price || ""} onChange={(e) => setNewItem({ ...newItem, price: Number(e.target.value) })} placeholder="e.g. 349" className="mt-1" />
            </div>
            <div className="sm:col-span-2">
              <Label>Description</Label>
              <Textarea value={newItem.description || ""} onChange={(e) => setNewItem({ ...newItem, description: e.target.value })} placeholder="Brief description..." className="mt-1" rows={2} />
            </div>
            <div>
              <Label>Category</Label>
              <select value={newItem.category || ""} onChange={(e) => setNewItem({ ...newItem, category: Number(e.target.value) })} className="mt-1 w-full rounded-md border bg-background px-3 py-2 text-sm">
                {categories.map((c) => (<option key={c.id} value={c.id}>{c.name}</option>))}
              </select>
            </div>
          </div>
          <div className="flex gap-2 mt-4">
            <Button variant="hero" onClick={handleAddItem} disabled={addItem.isPending}>
              {addItem.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : null}
              Add Item
            </Button>
            <Button variant="outline" onClick={() => setShowAddItem(false)}>Cancel</Button>
          </div>
        </Card>
      )}

      {categories.length === 0 && (
        <Card className="p-8 text-center shadow-card">
          <p className="text-muted-foreground">No categories yet. Add your first category to get started!</p>
        </Card>
      )}

      <div className="space-y-4">
        {categories.map((cat) => {
          const catItems = items.filter((i) => i.category === cat.id);
          const isExpanded = expandedCats.has(cat.id);
          return (
            <Card key={cat.id} className="shadow-card overflow-hidden">
              <div className="w-full flex items-center justify-between p-4 hover:bg-muted/50 transition-colors cursor-pointer" onClick={() => toggleCategory(cat.id)}>
                <div className="flex items-center gap-3">
                  <span className="font-semibold">{cat.name}</span>
                  <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full">{catItems.length} items</span>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost" size="icon" className="h-7 w-7 text-destructive"
                    onClick={(e) => { e.stopPropagation(); removeCategory.mutate(cat.id); }}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                  {isExpanded ? <ChevronUp className="h-4 w-4 text-muted-foreground" /> : <ChevronDown className="h-4 w-4 text-muted-foreground" />}
                </div>
              </div>
              {isExpanded && (
                <div className="border-t">
                  {catItems.length === 0 ? (
                    <p className="p-4 text-sm text-muted-foreground text-center">No items yet</p>
                  ) : (
                    catItems.map((item) => {
                      const isEditing = editingItem === item.id;
                      const descExpanded = expandedDesc.has(item.id);
                      const descTruncated = item.description && item.description.length > 60;

                      if (isEditing) {
                        return (
                          <div key={item.id} className="p-4 border-b last:border-b-0 bg-muted/20">
                            <div className="grid sm:grid-cols-2 gap-3">
                              <div>
                                <Label>Name</Label>
                                <Input value={editForm.name || ""} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} className="mt-1" />
                              </div>
                              <div>
                                <Label>Price (₹)</Label>
                                <Input type="number" value={editForm.price || ""} onChange={(e) => setEditForm({ ...editForm, price: Number(e.target.value) })} className="mt-1" />
                              </div>
                              <div className="sm:col-span-2">
                                <Label>Description</Label>
                                <Textarea value={editForm.description || ""} onChange={(e) => setEditForm({ ...editForm, description: e.target.value })} className="mt-1" rows={2} />
                              </div>
                              <div>
                                <Label>Category</Label>
                                <select value={editForm.category || ""} onChange={(e) => setEditForm({ ...editForm, category: Number(e.target.value) })} className="mt-1 w-full rounded-md border bg-background px-3 py-2 text-sm">
                                  {categories.map((c) => (<option key={c.id} value={c.id}>{c.name}</option>))}
                                </select>
                              </div>
                            </div>
                            <div className="flex gap-2 mt-3">
                              <Button size="sm" variant="hero" onClick={() => saveEdit(item.id)} disabled={editItem.isPending}>
                                <Check className="h-3.5 w-3.5 mr-1" /> Save
                              </Button>
                              <Button size="sm" variant="outline" onClick={() => setEditingItem(null)}>
                                <X className="h-3.5 w-3.5 mr-1" /> Cancel
                              </Button>
                            </div>
                          </div>
                        );
                      }

                      return (
                        <div key={item.id} className={`flex items-center justify-between p-4 border-b last:border-b-0 hover:bg-muted/30 transition-colors ${!item.is_available ? "opacity-50" : ""}`}>
                          <div className="flex items-center gap-3 flex-1 min-w-0">
                            <div className="h-10 w-10 rounded-lg bg-accent flex items-center justify-center shrink-0">
                              <ImageIcon className="h-4 w-4 text-accent-foreground" />
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <p className="font-medium text-sm">{item.name}</p>
                                {!item.is_available && <span className="text-xs bg-muted text-muted-foreground px-1.5 py-0.5 rounded">Paused</span>}
                              </div>
                              <p className="text-xs text-muted-foreground">
                                {descTruncated && !descExpanded
                                  ? <>{item.description.slice(0, 60)}... <button className="text-primary hover:underline" onClick={() => setExpandedDesc((prev) => new Set(prev).add(item.id))}>Read more</button></>
                                  : item.description}
                                {descTruncated && descExpanded && (
                                  <button className="text-primary hover:underline ml-1" onClick={() => setExpandedDesc((prev) => { const n = new Set(prev); n.delete(item.id); return n; })}>Show less</button>
                                )}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3 shrink-0">
                            <span className="font-semibold text-sm">₹{item.price}</span>
                            <Button
                              variant="ghost" size="icon"
                              className={`h-8 w-8 ${!item.is_available ? "text-primary" : "text-muted-foreground"}`}
                              onClick={() => handleTogglePause(item)}
                              title={item.is_available ? "Pause item" : "Resume item"}
                            >
                              {item.is_available ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                            </Button>
                            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => startEdit(item)}>
                              <Edit className="h-3.5 w-3.5" />
                            </Button>
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => removeItem.mutate(item.id)}>
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        </div>
                      );
                    })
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
