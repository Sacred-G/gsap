import { create } from "zustand";

export interface CartItem {
  id: string;
  title: string;
  category: string;
  description: string;
  code: string;
  source: "gsap" | "motion" | "css";
}

interface PromptCartStore {
  items: CartItem[];
  addItem: (item: CartItem) => void;
  removeItem: (id: string) => void;
  clearCart: () => void;
  hasItem: (id: string) => boolean;
}

export const usePromptCart = create<PromptCartStore>((set, get) => ({
  items: [],
  addItem: (item) => {
    if (get().items.some((i) => i.id === item.id)) return;
    set({ items: [...get().items, item] });
  },
  removeItem: (id) => {
    set({ items: get().items.filter((i) => i.id !== id) });
  },
  clearCart: () => set({ items: [] }),
  hasItem: (id) => get().items.some((i) => i.id === id),
}));
export default usePromptCart;
