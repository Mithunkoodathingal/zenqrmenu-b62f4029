import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import {
  fetchCategories,
  fetchMenuItems,
  createCategory,
  updateCategory,
  deleteCategory,
  createMenuItem,
  updateMenuItem,
  deleteMenuItem,
  type ApiCategory,
  type ApiMenuItem,
  type MenuItemInput,
} from "@/lib/menuApi";

export function useCategories() {
  return useQuery<ApiCategory[]>({
    queryKey: ["categories"],
    queryFn: fetchCategories,
    retry: (count, error) => error.message !== "LOGIN_REQUIRED" && count < 2,
  });
}

export function useMenuItems() {
  return useQuery<ApiMenuItem[]>({
    queryKey: ["menuItems"],
    queryFn: fetchMenuItems,
    retry: (count, error) => error.message !== "LOGIN_REQUIRED" && count < 2,
  });
}

export function useMenuMutations() {
  const qc = useQueryClient();
  const { toast } = useToast();

  const onSuccess = (msg: string, keys: string[]) => {
    keys.forEach((k) => qc.invalidateQueries({ queryKey: [k] }));
    qc.invalidateQueries({ queryKey: ["publicMenu"] });
    toast({ title: msg });
  };
  const onError = (msg: string) => {
    toast({
      title: "Error",
      description: msg === "LOGIN_REQUIRED" ? "Please log in again and retry." : msg,
      variant: "destructive",
    });
  };

  const addCategory = useMutation({
    mutationFn: (name: string) => createCategory(name),
    onSuccess: () => onSuccess("Category added", ["categories"]),
    onError: (e) => onError(e.message),
  });

  const editCategory = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<ApiCategory> }) => updateCategory(id, data),
    onSuccess: () => onSuccess("Category updated", ["categories"]),
    onError: (e) => onError(e.message),
  });

  const removeCategory = useMutation({
    mutationFn: (id: number) => deleteCategory(id),
    onSuccess: () => onSuccess("Category deleted", ["categories", "menuItems"]),
    onError: (e) => onError(e.message),
  });

  const addItem = useMutation({
    mutationFn: (data: MenuItemInput) => createMenuItem(data),
    onSuccess: () => onSuccess("Item added", ["menuItems"]),
    onError: (e) => onError(e.message),
  });

  const editItem = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<MenuItemInput> }) => updateMenuItem(id, data),
    onSuccess: () => onSuccess("Item updated", ["menuItems"]),
    onError: (e) => onError(e.message),
  });

  const removeItem = useMutation({
    mutationFn: (id: number) => deleteMenuItem(id),
    onSuccess: () => onSuccess("Item deleted", ["menuItems"]),
    onError: (e) => onError(e.message),
  });

  return { addCategory, editCategory, removeCategory, addItem, editItem, removeItem };
}
