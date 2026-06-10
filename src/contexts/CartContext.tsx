import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { trackAddToCart } from "@/components/TrackingScripts";
import { trackEvent } from "@/hooks/useAnalyticsTracker";

export interface CartItemTag {
  name: string;
  icon: string;
  color: string;
}

export interface CartItem {
  id: string;
  name: string;
  price: number;
  oldPrice: number | null;
  image: string;
  quantity: number;
  shortDescription?: string | null;
  tags?: CartItemTag[];
  variationId?: string | null;
  variationName?: string | null;
}

interface CartContextType {
  items: CartItem[];
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addItem: (item: Omit<CartItem, "quantity">) => void;
  removeItem: (id: string, variationId?: string | null) => void;
  updateQuantity: (id: string, quantity: number, variationId?: string | null) => void;
  clearCart: () => void;
  totalItems: number;
  totalPrice: number;
}

const CART_STORAGE_KEY = "cart-items";

function loadCartFromStorage(): CartItem[] {
  try {
    const stored = localStorage.getItem(CART_STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(loadCartFromStorage);
  const [isOpen, setIsOpen] = useState(false);

  // Persist cart to localStorage
  useEffect(() => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const openCart = () => {
    setIsOpen(true);
    document.body.style.overflow = "hidden";
  };
  const closeCart = () => {
    setIsOpen(false);
    document.body.style.overflow = "";
  };

  const getCartKey = (id: string, variationId?: string | null) => variationId ? `${id}::${variationId}` : id;

  const addItem = (newItem: Omit<CartItem, "quantity">) => {
    const key = getCartKey(newItem.id, newItem.variationId);
    setItems((prev) => {
      const existing = prev.find((i) => getCartKey(i.id, i.variationId) === key);
      if (existing) {
        return prev.map((i) =>
          getCartKey(i.id, i.variationId) === key ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prev, { ...newItem, quantity: 1 }];
    });
    // Fire AddToCart tracking event
    trackAddToCart(newItem.id, newItem.price);
    trackEvent("add_to_cart", { productId: newItem.id, productName: newItem.name });
  };

  const removeItem = (id: string, variationId?: string | null) => {
    const key = getCartKey(id, variationId);
    setItems((prev) => prev.filter((i) => getCartKey(i.id, i.variationId) !== key));
  };

  const updateQuantity = (id: string, quantity: number, variationId?: string | null) => {
    if (quantity <= 0) {
      removeItem(id, variationId);
      return;
    }
    const key = getCartKey(id, variationId);
    setItems((prev) =>
      prev.map((i) => (getCartKey(i.id, i.variationId) === key ? { ...i, quantity } : i))
    );
  };

  const clearCart = () => setItems([]);

  const totalItems = items.reduce((sum, i) => sum + i.quantity, 0);
  const totalPrice = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        isOpen,
        openCart,
        closeCart,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        totalItems,
        totalPrice,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used within CartProvider");
  return context;
}
