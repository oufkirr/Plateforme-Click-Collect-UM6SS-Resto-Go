import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Meal, TimeSlot, Order, UserProfile, OrderStatus } from '@/types';
import { INITIAL_MEALS, INITIAL_TIME_SLOTS, INITIAL_ORDERS } from '@/lib/data/mock-data';

interface AppStore {
  user: UserProfile;
  meals: Meal[];
  timeSlots: TimeSlot[];
  orders: Order[];

  // User Actions
  switchRole: (role: 'student' | 'admin') => void;
  rechargeWallet: (amount: number) => void;

  // Meal Admin Actions
  toggleMealAvailability: (mealId: string) => void;
  updateMealStock: (mealId: string, deltaOrExact: number, isAbsolute?: boolean) => void;
  saveMeal: (meal: Meal) => void;
  deleteMeal: (mealId: string) => void;

  // Order Actions
  createOrder: (data: {
    timeSlotId: string;
    items: { meal: Meal; quantity: number }[];
  }) => { success: boolean; orderId?: string; error?: string };
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  validateQRScan: (qrHash: string) => { success: boolean; order?: Order; error?: string };
  resetToDefaults: () => void;
}

export const useAppStore = create<AppStore>()(
  persist(
    (set, get) => ({
      user: {
        id: 'usr-student-01',
        email: 'etudiant@univ.fr',
        role: 'student',
        wallet_balance: 28.50,
      },
      meals: INITIAL_MEALS,
      timeSlots: INITIAL_TIME_SLOTS,
      orders: INITIAL_ORDERS,

      switchRole: (role) => {
        set((state) => ({
          user: {
            ...state.user,
            role,
            email: role === 'admin' ? 'chef.cuisine@univ.fr' : 'etudiant@univ.fr',
          },
        }));
      },

      rechargeWallet: (amount) => {
        set((state) => ({
          user: {
            ...state.user,
            wallet_balance: Number((state.user.wallet_balance + amount).toFixed(2)),
          },
        }));
      },

      toggleMealAvailability: (mealId) => {
        set((state) => ({
          meals: state.meals.map((m) =>
            m.id === mealId ? { ...m, is_available: !m.is_available } : m
          ),
        }));
      },

      updateMealStock: (mealId, deltaOrExact, isAbsolute = false) => {
        set((state) => ({
          meals: state.meals.map((m) => {
            if (m.id !== mealId) return m;
            const newStock = isAbsolute ? deltaOrExact : Math.max(0, m.stock_count + deltaOrExact);
            return { ...m, stock_count: newStock, is_available: newStock > 0 };
          }),
        }));
      },

      saveMeal: (meal) => {
        set((state) => {
          const index = state.meals.findIndex((m) => m.id === meal.id);
          if (index >= 0) {
            const nextMeals = [...state.meals];
            nextMeals[index] = meal;
            return { meals: nextMeals };
          }
          return { meals: [meal, ...state.meals] };
        });
      },

      deleteMeal: (mealId) => {
        set((state) => ({
          meals: state.meals.filter((m) => m.id !== mealId),
        }));
      },

      createOrder: ({ timeSlotId, items }) => {
        const state = get();
        const slot = state.timeSlots.find((s) => s.id === timeSlotId);

        if (!slot) {
          return { success: false, error: 'Créneau horaire invalide.' };
        }

        if (slot.current_bookings >= slot.max_capacity) {
          return { success: false, error: 'Ce créneau est désormais complet !' };
        }

        // Calcul du total
        const totalPrice = items.reduce(
          (sum, i) => sum + i.meal.price * i.quantity,
          0
        );

        if (state.user.wallet_balance < totalPrice) {
          return {
            success: false,
            error: `Solde insuffisant (${totalPrice.toFixed(2)} € requis, solde actuel : ${state.user.wallet_balance.toFixed(2)} €). Rechargez votre Wallet.`,
          };
        }

        // Vérification des stocks
        for (const item of items) {
          const currentMeal = state.meals.find((m) => m.id === item.meal.id);
          if (!currentMeal || !currentMeal.is_available || currentMeal.stock_count < item.quantity) {
            return {
              success: false,
              error: `Stock insuffisant pour le plat : ${item.meal.name}`,
            };
          }
        }

        const newOrderId = `ord-${Date.now()}`;
        const qrHash = `CROUS-ORDER-${newOrderId.toUpperCase()}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

        const newOrder: Order = {
          id: newOrderId,
          user_id: state.user.id,
          user_email: state.user.email,
          time_slot_id: timeSlotId,
          time_slot: slot,
          total_price: Number(totalPrice.toFixed(2)),
          status: 'pending',
          qr_code_hash: qrHash,
          created_at: new Date().toISOString(),
          items: items.map((i, idx) => ({
            id: `item-${newOrderId}-${idx}`,
            order_id: newOrderId,
            meal_id: i.meal.id,
            quantity: i.quantity,
            unit_price: i.meal.price,
            meal: i.meal,
          })),
        };

        // Déduction solde + mise à jour stock + incrément créneau
        set((s) => ({
          user: {
            ...s.user,
            wallet_balance: Number((s.user.wallet_balance - totalPrice).toFixed(2)),
          },
          timeSlots: s.timeSlots.map((ts) =>
            ts.id === timeSlotId
              ? { ...ts, current_bookings: ts.current_bookings + 1 }
              : ts
          ),
          meals: s.meals.map((meal) => {
            const purchased = items.find((i) => i.meal.id === meal.id);
            if (!purchased) return meal;
            const updatedStock = Math.max(0, meal.stock_count - purchased.quantity);
            return {
              ...meal,
              stock_count: updatedStock,
              is_available: updatedStock > 0,
            };
          }),
          orders: [newOrder, ...s.orders],
        }));

        return { success: true, orderId: newOrderId };
      },

      updateOrderStatus: (orderId, status) => {
        set((state) => ({
          orders: state.orders.map((o) =>
            o.id === orderId ? { ...o, status } : o
          ),
        }));
      },

      validateQRScan: (qrHash) => {
        const state = get();
        const trimmed = qrHash.trim();
        const found = state.orders.find(
          (o) => o.qr_code_hash === trimmed || o.id === trimmed
        );

        if (!found) {
          return { success: false, error: 'Aucune commande ne correspond à ce QR Code.' };
        }

        if (found.status === 'completed') {
          return { success: false, order: found, error: 'Cette commande a déjà été récupérée !' };
        }

        if (found.status === 'cancelled') {
          return { success: false, order: found, error: 'Cette commande a été annulée.' };
        }

        // Valider la commande
        set((s) => ({
          orders: s.orders.map((o) =>
            o.id === found.id ? { ...o, status: 'completed' } : o
          ),
        }));

        return {
          success: true,
          order: { ...found, status: 'completed' },
        };
      },

      resetToDefaults: () => {
        set({
          meals: INITIAL_MEALS,
          timeSlots: INITIAL_TIME_SLOTS,
          orders: INITIAL_ORDERS,
          user: {
            id: 'usr-student-01',
            email: 'etudiant@univ.fr',
            role: 'student',
            wallet_balance: 28.50,
          },
        });
      },
    }),
    {
      name: 'crous-app-storage',
    }
  )
);
