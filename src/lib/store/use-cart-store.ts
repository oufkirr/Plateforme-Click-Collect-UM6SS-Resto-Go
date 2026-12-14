import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Meal } from '@/types';

export interface CartItem {
  meal: Meal;
  quantity: number;
}

interface CartStore {
  items: CartItem[];
  selectedSlotId: string | null;
  addItem: (meal: Meal) => void;
  removeItem: (mealId: string) => void;
  updateQuantity: (mealId: string, quantity: number) => void;
  setSelectedSlotId: (slotId: string | null) => void;
  clearCart: () => void;
  getTotalCount: () => number;
  getTotalPrice: () => number;
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      selectedSlotId: null,

      addItem: (meal: Meal) => {
        const currentItems = get().items;
        const existing = currentItems.find((item) => item.meal.id === meal.id);

        if (existing) {
          if (existing.quantity >= meal.stock_count) return;
          set({
            items: currentItems.map((item) =>
              item.meal.id === meal.id
                ? { ...item, quantity: item.quantity + 1 }
                : item
            ),
          });
        } else {
          set({ items: [...currentItems, { meal, quantity: 1 }] });
        }
      },

      removeItem: (mealId: string) => {
        set({
          items: get().items.filter((item) => item.meal.id !== mealId),
        });
      },

      updateQuantity: (mealId: string, quantity: number) => {
        if (quantity <= 0) {
          get().removeItem(mealId);
          return;
        }

        set({
          items: get().items.map((item) => {
            if (item.meal.id === mealId) {
              const safeQty = Math.min(quantity, item.meal.stock_count);
              return { ...item, quantity: safeQty };
            }
            return item;
          }),
        });
      },

      setSelectedSlotId: (slotId: string | null) => {
        set({ selectedSlotId: slotId });
      },

      clearCart: () => {
        set({ items: [], selectedSlotId: null });
      },

      getTotalCount: () => {
        return get().items.reduce((total, item) => total + item.quantity, 0);
      },

      getTotalPrice: () => {
        return get().items.reduce(
          (total, item) => total + item.meal.price * item.quantity,
          0
        );
      },
    }),
    {
      name: 'crous-cart-storage',
    }
  )
);
