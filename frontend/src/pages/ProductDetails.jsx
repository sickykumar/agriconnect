// src/pages/ProductDetails.jsx
// Shows the full details of one product, lets the user add it to the cart
// or wishlist, and shows reviews.

import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../api/axios";
import Loader from "../components/Loader";
import EmptyState from "../components/EmptyState";
import Reviews from "../components/Reviews";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";

function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    async function loadProduct() {
      try {
        const res = await api.get(`/products/${id}`);
        setProduct(res.data);
      } catch (error) {
        setProduct(null);
      } finally {
        setLoading(false);
      }
    }
    loadProduct();
  }, [id]);

  function handleAddToCart() {
    addToCart(product, quantity);
    toast.success("Added to cart");
  }

  if (loading) return <Loader />;
  if (!product) return <EmptyState message="Product not found." />;

  const image =
    product.images && product.images.length > 0
      ? product.images[0]
      : "https://via.placeholder.com/500x350?text=No+Image";

  return (
    <div>
      <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-md p-6 grid md:grid-cols-2 gap-8">
        <img src={image} alt={product.name} className="w-full h-72 object-cover rounded-2xl" />

        <div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">{product.name}</h1>

          {product.farmer && (
            <p className="text-sm text-gray-500 mt-1">By {product.farmer.name}</p>
          )}
          {product.location && (
            <p className="text-sm text-gray-500">From {product.location}</p>
          )}

          <p className="text-gray-600 dark:text-gray-300 mt-4">{product.description}</p>

          <p className="text-2xl font-bold text-brand-dark dark:text-brand-light mt-4">
            ₹{product.price} / {product.unit}
          </p>

          {product.discount > 0 && (
            <span className="inline-block mt-2 text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full">
              {product.discount}% off
            </span>
          )}

          <p className="text-sm text-gray-500 mt-1">In stock: {product.stock}</p>

          {product.isOrganic && (
            <span className="inline-block mt-2 ml-2 text-xs bg-green-100 text-brand-dark px-2 py-0.5 rounded-full">
              Organic
            </span>
          )}

          <div className="flex items-center gap-3 mt-6">
            <label className="text-sm text-gray-700 dark:text-gray-300">Quantity</label>
            <input
              type="number"
              min="1"
              value={quantity}
              onChange={(e) => setQuantity(Number(e.target.value))}
              className="w-20 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100 rounded-lg px-2 py-1"
            />
          </div>

          <div className="flex flex-wrap gap-3 mt-6">
            <button
              onClick={handleAddToCart}
              className="bg-brand text-white px-6 py-2 rounded-lg hover:bg-brand-dark transition"
            >
              Add to Cart
            </button>
            <button
              onClick={() => navigate("/cart")}
              className="bg-white text-brand-dark border border-brand px-6 py-2 rounded-lg hover:bg-green-100 transition"
            >
              Go to Cart
            </button>
            <button
              onClick={() => toggleWishlist(product)}
              className="border border-gray-300 dark:border-gray-600 px-6 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition text-gray-700 dark:text-gray-200"
            >
              {isInWishlist(product._id) ? "\u2764\uFE0F Saved" : "\uD83E\uDD0D Wishlist"}
            </button>
          </div>
        </div>
      </div>

      <Reviews productId={product._id} />
    </div>
  );
}

export default ProductDetails;
