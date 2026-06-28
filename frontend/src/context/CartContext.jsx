// src/context/CartContext.jsx
// This keeps track of the shopping cart for the whole app.
// The cart is saved in localStorage so it stays after a page refresh.

import { createContext, useContext, useState, useEffect } from "react";

const CartContext = createContext();

export function CartProvider({ children }) {
  // Read any saved cart from localStorage when the app starts
  const savedCart = localStorage.getItem("cart:v1");
  const [items, setItems] = useState(savedCart ? JSON.parse(savedCart) : []);

  // Whenever the cart changes, save it to localStorage
  useEffect(() => {
    localStorage.setItem("cart:v1", JSON.stringify(items));
  }, [items]);

  // Add a product to the cart (or increase its quantity if already there)
  function addToCart(product, quantity = 1) {
    setItems((current) => {
      const existing = current.find((item) => item._id === product._id);

      if (existing) {
        // Already in cart -> just increase the quantity
        return current.map((item) =>
          item._id === product._id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }

      // Not in cart yet -> add it with the chosen quantity
      return [...current, { ...product, quantity }];
    });
  }

  // Change the quantity of one item
  function updateQuantity(productId, quantity) {
    if (quantity < 1) return; // do not allow less than 1
    setItems((current) =>
      current.map((item) =>
        item._id === productId ? { ...item, quantity } : item
      )
    );
  }

  // Remove one item from the cart
  function removeFromCart(productId) {
    setItems((current) => current.filter((item) => item._id !== productId));
  }

  // Empty the whole cart
  function clearCart() {
    setItems([]);
  }

  // The total price of everything in the cart
  const total = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  // The total number of items (used for the cart badge)
  const count = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        total,
        count,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

// Helper hook: const { items, addToCart } = useCart();
export function useCart() {
  return useContext(CartContext);
}
