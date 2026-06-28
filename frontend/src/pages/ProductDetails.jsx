// src/pages/ProductDetails.jsx
// Shows the full details of one product and lets the user add it to the cart.

import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../api/axios";
import Loader from "../components/Loader";
import EmptyState from "../components/EmptyState";
import { useCart } from "../context/CartContext";

function ProductDetails() {
  // Read the product id from the URL, e.g. /products/123
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);

  // Load this one product when the page opens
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
    <div className="bg-white rounded-3xl shadow-md p-6 grid md:grid-cols-2 gap-8">
      {/* Image */}
      <img
        src={image}
        alt={product.name}
        className="w-full h-72 object-cover rounded-2xl"
      />

      {/* Details */}
      <div>
        <h1 className="text-2xl font-bold text-gray-800">{product.name}</h1>

        {product.farmer && (
          <p className="text-sm text-gray-500 mt-1">By {product.farmer.name}</p>
        )}
        {product.location && (
          <p className="text-sm text-gray-500">From {product.location}</p>
        )}

        <p className="text-gray-600 mt-4">{product.description}</p>

        <p className="text-2xl font-bold text-brand-dark mt-4">
          ₹{product.price} / {product.unit}
        </p>

        <p className="text-sm text-gray-500 mt-1">
          In stock: {product.stock}
        </p>

        {product.isOrganic && (
          <span className="inline-block mt-2 text-xs bg-green-100 text-brand-dark px-2 py-0.5 rounded-full">
            Organic
          </span>
        )}

        {/* Quantity picker */}
        <div className="flex items-center gap-3 mt-6">
          <label className="text-sm text-gray-700">Quantity</label>
          <input
            type="number"
            min="1"
            value={quantity}
            onChange={(e) => setQuantity(Number(e.target.value))}
            className="w-20 border border-gray-300 rounded-lg px-2 py-1"
          />
        </div>

        <div className="flex gap-3 mt-6">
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
        </div>
      </div>
    </div>
  );
}

export default ProductDetails;
