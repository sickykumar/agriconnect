// src/components/ProductCard.jsx
// A reusable card that shows one product. Clicking it opens the details page.

import { Link } from "react-router-dom";

function ProductCard({ product }) {
  // Use the first image if there is one, otherwise a placeholder
  const image =
    product.images && product.images.length > 0
      ? product.images[0]
      : "https://via.placeholder.com/300x200?text=No+Image";

  return (
    <Link
      to={`/products/${product._id}`}
      className="bg-white rounded-2xl shadow-md overflow-hidden hover:shadow-lg transition block"
    >
      <img
        src={image}
        alt={product.name}
        className="w-full h-40 object-cover"
      />

      <div className="p-4">
        <h3 className="font-semibold text-gray-800">{product.name}</h3>

        {/* Show the farmer name if it was sent by the backend */}
        {product.farmer && (
          <p className="text-xs text-gray-500 mt-1">
            By {product.farmer.name}
          </p>
        )}

        <div className="flex items-center justify-between mt-3">
          <span className="text-brand-dark font-bold">
            ₹{product.price} / {product.unit}
          </span>

          {product.isOrganic && (
            <span className="text-xs bg-green-100 text-brand-dark px-2 py-0.5 rounded-full">
              Organic
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}

export default ProductCard;
