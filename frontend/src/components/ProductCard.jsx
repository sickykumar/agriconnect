// src/components/ProductCard.jsx
// A reusable card that shows one product. Clicking it opens the details page.
// It also has a heart button to add/remove the product from the wishlist.

import { Link } from "react-router-dom";
import { useWishlist } from "../context/WishlistContext";

function ProductCard({ product }) {
  const { isInWishlist, toggleWishlist } = useWishlist();
  const saved = isInWishlist(product._id);

  const image =
    product.images && product.images.length > 0
      ? product.images[0]
      : "https://via.placeholder.com/300x200?text=No+Image";

  function handleHeartClick(e) {
    e.preventDefault();
    toggleWishlist(product);
  }

  return (
    <Link
      to={`/products/${product._id}`}
      className="bg-white dark:bg-gray-800 rounded-2xl shadow-md overflow-hidden hover:shadow-lg transition block relative"
    >
      <button
        onClick={handleHeartClick}
        className="absolute top-2 right-2 bg-white/90 dark:bg-gray-900/90 rounded-full w-8 h-8 flex items-center justify-center text-lg"
        title={saved ? "Remove from wishlist" : "Add to wishlist"}
      >
        {saved ? "\u2764\uFE0F" : "\uD83E\uDD0D"}
      </button>

      <img src={image} alt={product.name} className="w-full h-40 object-cover" />

      <div className="p-4">
        <h3 className="font-semibold text-gray-800 dark:text-gray-100">{product.name}</h3>

        {product.farmer && (
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            By {product.farmer.name}
          </p>
        )}

        <div className="flex items-center justify-between mt-3">
          <span className="text-brand-dark dark:text-brand-light font-bold">
            ₹{product.price} / {product.unit}
          </span>

          {product.discount > 0 && (
            <span className="text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full">
              {product.discount}% off
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}

export default ProductCard;
