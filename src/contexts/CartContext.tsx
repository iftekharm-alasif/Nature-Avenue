
"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";

export interface CartProduct {
  _id: string;
  name: string;
  image?: string;
  rating: number;
  category: string;
  discount: number;
  storeName: string;
  price: number;
  discountPrice: number | null;
  unit: string;
  availability?: boolean;
  stock?: number;
  shortDescription: string;
}

export interface CartItem {
  product: CartProduct;
  quantity: number;
}

interface CartContextType {
  cartItems: CartItem[];
  addToCart: (product: CartProduct, quantity?: number) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  cartCount: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const { data: session, isPending } = authClient.useSession();

  const user = session?.user as
    | (typeof session.user & {
        role?: string;
      })
    | undefined;

  const isCustomer = !isPending && user?.role === "customer";

  const storageKey =
    isCustomer && user?.id
      ? `nature-avenue-cart-${user.id}`
      : null;

  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [cartOwner, setCartOwner] = useState<string | null>(null);

  // Load the logged-in customer's cart.
  useEffect(() => {
    if (isPending) return;

    setCartItems([]);
    setIsLoaded(false);
    setCartOwner(null);

    // Remove old shared cart storage.
    localStorage.removeItem("nature-avenue-cart");

    if (!storageKey) {
      setIsLoaded(true);
      return;
    }

    try {
      const savedCart = localStorage.getItem(storageKey);

      if (savedCart) {
        const parsedCart = JSON.parse(savedCart);

        if (Array.isArray(parsedCart)) {
          setCartItems(parsedCart);
        }
      }
    } catch (error) {
      console.error("Failed to load customer cart:", error);
      localStorage.removeItem(storageKey);
    }

    setCartOwner(storageKey);
    setIsLoaded(true);
  }, [isPending, storageKey]);

  // Save only to the current customer's cart.
  useEffect(() => {
    if (
      !isLoaded ||
      !storageKey ||
      cartOwner !== storageKey ||
      !isCustomer
    ) {
      return;
    }

    localStorage.setItem(storageKey, JSON.stringify(cartItems));
  }, [cartItems, isLoaded, storageKey, cartOwner, isCustomer]);

  // Add product - Recently added products appear first.
  const addToCart = (product: CartProduct, quantity = 1) => {
    if (!isCustomer || !storageKey || cartOwner !== storageKey) {
      toast.error("Only customers can add products to the cart.");
      return;
    }

    // Legacy products without availability are treated as available.
    if (product.availability === false) {
      toast.error("This product is currently out of stock.");
      return;
    }

    if (!Number.isInteger(quantity) || quantity <= 0) {
      toast.error("Please select a valid quantity.");
      return;
    }

    setCartItems((previousItems) => {
      const existingItem = previousItems.find(
        (item) => item.product._id === product._id,
      );

      // Existing product: update quantity and move it to the top.
      if (existingItem) {
        return [
          {
            product,
            quantity: existingItem.quantity + quantity,
          },
          ...previousItems.filter(
            (item) => item.product._id !== product._id,
          ),
        ];
      }

      // New product: add it to the top.
      return [
        {
          product,
          quantity,
        },
        ...previousItems,
      ];
    });

    toast.success("Product added to cart!", {
      description: `${product.name} has been added to your shopping cart.`,
      duration: 2500,
    });
  };

  // Remove product.
  const removeFromCart = (productId: string) => {
    if (!isCustomer || !storageKey || cartOwner !== storageKey) return;

    setCartItems((previousItems) =>
      previousItems.filter(
        (item) => item.product._id !== productId,
      ),
    );

    toast.success("Product removed from cart.");
  };

  // Update quantity.
  const updateQuantity = (productId: string, quantity: number) => {
    if (!isCustomer || !storageKey || cartOwner !== storageKey) return;

    if (!Number.isInteger(quantity) || quantity < 1) return;

    setCartItems((previousItems) =>
      previousItems.map((item) =>
        item.product._id === productId
          ? {
              ...item,
              quantity,
            }
          : item,
      ),
    );
  };

  // Clear cart.
  const clearCart = () => {
    if (!isCustomer || !storageKey || cartOwner !== storageKey) return;

    setCartItems([]);
    localStorage.removeItem(storageKey);

    toast.success("Your cart has been cleared.");
  };

  // Total quantity.
  const cartCount =
    isCustomer && cartOwner === storageKey
      ? cartItems.reduce(
          (total, item) => total + item.quantity,
          0,
        )
      : 0;

  const visibleCartItems =
    isCustomer && cartOwner === storageKey ? cartItems : [];

  return (
    <CartContext.Provider
      value={{
        cartItems: visibleCartItems,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        cartCount,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCart must be used inside CartProvider");
  }

  return context;
}
