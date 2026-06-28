// src/context/WishlistContext.jsx
// This keeps track of the user's wishlist (saved/favorite products)
// for the whole app. It is saved in localStorage so it stays after refresh.

import { createContext, useContext, useState, useEffect } from "react";

const WishlistContext = createContext();

export function WishlistProvider({ children }) {
  // Read any saved wishlist when the app starts
  const saved = localStorage.getItem("wishlist:v1");
  const [items, setItems] = useState(saved ? JSON.parse(saved) : []);

  // Save the wishlist whenever it changes
  useEffect(() => {
    localStorage.setItem("wishlist:v1", JSON.stringify(items));
  }, [items]);

  // Check if a product is already in the wishlist
  function isInWishlist(productId) {
    return items.some((item) => item._id === productId);
  }

  // Add or remove a product (toggle)
  function toggleWishlist(product) {
    setItems((current) => {
      if (current.some((item) => item._id === product._id)) {
        // Already there -> remove it
        return current.filter((item) => item._id !== product._id);
      }
      // Not there -> add it
      return [...current, product];
    });
  }

  // Remove one product
  function removeFromWishlist(productId) {
    setItems((current) => current.filter((item) => item._id !== productId));
  }

  return (
    <WishlistContext.Provider
      value={{ items, isInWishlist, toggleWishlist, removeFromWishlist }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  return useContext(WishlistContext);
}
