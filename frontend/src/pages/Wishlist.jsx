// src/pages/Wishlist.jsx
// Shows all the products the user has saved to their wishlist.

import ProductCard from "../components/ProductCard";
import EmptyState from "../components/EmptyState";
import { useWishlist } from "../context/WishlistContext";

function Wishlist() {
  const { items } = useWishlist();

  return (
    <div>
      <h1 className="text-xl font-semibold text-gray-800 dark:text-gray-100 mb-4">
        My Wishlist
      </h1>

      {items.length === 0 ? (
        <EmptyState message="Your wishlist is empty. Tap the heart on a product to save it." />
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {items.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}

export default Wishlist;
