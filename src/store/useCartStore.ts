import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export type CartItem = {
  id: string;
  name: string;
  priceCents: number; // Manejo financiero estricto (centavos)
  quantity: number;
};

interface CartState {
  items: CartItem[];
  referralCode: string | null;
  referralDiscount: number; // In cents
  surgeDiscount: number; // Percentage (0 to 1)
  addItem: (item: Omit<CartItem, 'quantity'>) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  getTotal: () => number;
  getShippingCost: () => number;
  getFinalTotal: () => number;
  setReferralCode: (code: string | null, discount?: number) => void;
  setSurgeDiscount: (discount: number) => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      referralCode: null,
      referralDiscount: 0,
      surgeDiscount: 0,
      
      addItem: (newItem) => set((state) => {
        const existingItem = state.items.find((i) => i.id === newItem.id);
        if (existingItem) {
          return {
            items: state.items.map((i) =>
              i.id === newItem.id ? { ...i, quantity: i.quantity + 1 } : i
            ),
          };
        }
        return { items: [...state.items, { ...newItem, quantity: 1 }] };
      }),

      removeItem: (id) => set((state) => ({
        items: state.items.filter((i) => i.id !== id),
      })),

      updateQuantity: (id, quantity) => set((state) => ({
        items: quantity <= 0 
          ? state.items.filter((i) => i.id !== id)
          : state.items.map((i) => (i.id === id ? { ...i, quantity } : i)),
      })),

      clearCart: () => set({ items: [], referralCode: null, referralDiscount: 0, surgeDiscount: 0 }),

      getTotal: () => get().items.reduce((total, item) => total + (item.priceCents * item.quantity), 0),

      getShippingCost: () => {
        const total = get().getTotal();
        if (total === 0) return 0;
        return total >= 50000 ? 0 : 1500; // $500 USD threshold, $15 USD shipping
      },

      getFinalTotal: () => {
        const total = get().getTotal();
        const shipping = get().getShippingCost();
        const referral = get().referralDiscount;
        const surge = Math.floor(total * get().surgeDiscount);
        return Math.max(0, total + shipping - referral - surge);
      },

      setReferralCode: (code, discount = 0) => set({ referralCode: code, referralDiscount: discount }),
      setSurgeDiscount: (discount) => set({ surgeDiscount: discount }),
    }),
    { 
      name: 'genesis-engine-cart-storage', // Namespace aislado
      storage: createJSONStorage(() => localStorage),
      skipHydration: true, // Prevención de errores de hidratación en Next.js/SSR
    }
  )
);
