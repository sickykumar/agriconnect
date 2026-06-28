import { Link } from "react-router-dom";
import { m } from "framer-motion";
import { Heart, MapPin, Leaf } from "lucide-react";
import { useWishlist } from "../context/WishlistContext";

function ProductCard({ product }) {
  const { isInWishlist, toggleWishlist } = useWishlist();
  const saved = isInWishlist(product._id);

  // Set default placeholder image if no image uploaded
  const image =
    product.images && product.images.length > 0
      ? product.images[0]
      : "https://images.unsplash.com/photo-1542838132-92c53300491e?w=500&auto=format&fit=crop&q=60"; // realistic marketplace photo

  function handleHeartClick(e) {
    e.preventDefault();
    toggleWishlist(product);
  }

  // Calculate final discounted price
  const hasDiscount = product.discount > 0;
  const finalPrice = hasDiscount 
    ? (product.price - (product.price * product.discount) / 100).toFixed(0) 
    : product.price;

  return (
    <m.div
      whileHover={{ y: -6 }}
      transition={{ duration: 0.2 }}
      className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-md rounded-3xl shadow-lg border border-gray-150/40 dark:border-gray-700/40 overflow-hidden hover:shadow-xl transition-shadow relative group flex flex-col h-full"
    >
      {/* Product Image Link */}
      <Link to={`/products/${product._id}`} className="block overflow-hidden relative">
        <img
          src={image}
          alt={product.name}
          className="w-full h-44 object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
        />

        {/* Organic Badge */}
        {product.isOrganic && (
          <span className="absolute top-3 left-3 bg-emerald-600/90 text-white text-[10px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1 backdrop-blur-sm shadow-md">
            <Leaf className="w-3 h-3 shrink-0" />
            <span>Organic</span>
          </span>
        )}

        {/* Discount Badge */}
        {hasDiscount && (
          <span className="absolute top-3 right-3 bg-rose-500/95 text-white text-[10px] font-extrabold px-2.5 py-1 rounded-full shadow-md">
            -{product.discount}% OFF
          </span>
        )}
      </Link>

      {/* Wishlist Button */}
      <button
        type="button"
        onClick={handleHeartClick}
        className="absolute top-[148px] right-4 bg-white dark:bg-gray-900 text-gray-500 dark:text-gray-400 p-2 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-800 hover:text-rose-500 dark:hover:text-rose-450 hover:scale-110 active:scale-95 transition-all duration-200 cursor-pointer z-10"
        title={saved ? "Remove from wishlist" : "Add to wishlist"}
      >
        <Heart className={`w-4 h-4 ${saved ? "fill-rose-500 text-rose-500" : ""}`} />
      </button>

      {/* Details Container */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          {/* Category/Location row */}
          <div className="flex items-center gap-1 text-[10px] text-gray-400 dark:text-gray-500 font-semibold mb-1 uppercase tracking-wide">
            {product.category?.name || "produce"}
            {product.location && (
              <>
                <span>•</span>
                <span className="flex items-center gap-0.5 truncate">
                  <MapPin className="w-2.5 h-2.5" />
                  {product.location.split(",")[0]}
                </span>
              </>
            )}
          </div>

          {/* Product Name */}
          <Link to={`/products/${product._id}`}>
            <h3 className="font-bold text-gray-800 dark:text-gray-150 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors line-clamp-1">
              {product.name}
            </h3>
          </Link>

          {/* Farmer name */}
          {product.farmer && (
            <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5">
              By <span className="font-semibold text-gray-700 dark:text-gray-300">{product.farmer.name}</span>
            </p>
          )}
        </div>

        {/* Pricing & Stock row */}
        <div className="mt-4 pt-3 border-t border-gray-100 dark:border-gray-750 flex items-center justify-between">
          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-lg font-black text-emerald-600 dark:text-emerald-400">
                ₹{finalPrice}
              </span>
              {hasDiscount && (
                <span className="text-xs text-gray-400 line-through">
                  ₹{product.price}
                </span>
              )}
            </div>
            <span className="text-[10px] text-gray-400 font-medium block -mt-1">
              per {product.unit || "kg"}
            </span>
          </div>

          {/* Stock display */}
          <div className="text-right">
            {product.stock > 0 ? (
              <span className="text-[10px] bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 px-2 py-0.5 rounded-full font-bold">
                {product.stock} left
              </span>
            ) : (
              <span className="text-[10px] bg-rose-50 dark:bg-rose-950/30 text-rose-500 px-2 py-0.5 rounded-full font-bold">
                Out of Stock
              </span>
            )}
          </div>
        </div>
      </div>
    </m.div>
  );
}

export default ProductCard;
