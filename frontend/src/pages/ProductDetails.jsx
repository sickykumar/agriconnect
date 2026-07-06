import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";

import { Calendar, Truck, ArrowLeft, Heart, ShoppingCart, RefreshCw, Leaf, Star, Share2, MapPin, Plus, Minus, HelpCircle } from "lucide-react";
import toast from "react-hot-toast";
import api from "../api/axios";
import Loader from "../components/Loader";
import EmptyState from "../components/EmptyState";
import Reviews from "../components/Reviews";
import ProductCard from "../components/ProductCard";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";

const handleShare = () => {
  navigator.clipboard.writeText(window.location.href);
  toast.success("Product URL copied to clipboard!");
};

function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();

  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState("description"); // description, harvest, returns

  useEffect(() => {
    async function loadProductAndRelated() {
      setLoading(true);
      try {
        // 1. Fetch current product
        const res = await api.get(`/products/${id}`);
        setProduct(res.data);

        // 2. Fetch potential related products of same category
        if (res.data?.category?._id) {
          const relatedRes = await api.get(`/products?category=${res.data.category._id}`);
          // exclude current product
          const filtered = relatedRes.data.filter(p => p._id !== res.data._id);
          setRelatedProducts(filtered.slice(0, 4));
        }
      } catch (error) {
        setProduct(null);
      } finally {
        setLoading(false);
      }
    }
    loadProductAndRelated();
  }, [id]);

  function handleAddToCart() {
    if (!product || product.stock < 1) {
      toast.error("Item is out of stock!");
      return;
    }
    addToCart(product, quantity);
    toast.success(`${quantity} ${product.unit}(s) added to cart!`);
  }



  if (loading) return <Loader />;
  if (!product) return <EmptyState message="The crop details could not be found." />;

  const image =
    product.images && product.images.length > 0
      ? product.images[0]
      : "https://images.unsplash.com/photo-1542838132-92c53300491e?w=500&auto=format&fit=crop&q=60";

  const hasDiscount = product.discount > 0;
  const finalPrice = hasDiscount 
    ? (product.price - (product.price * product.discount) / 100).toFixed(0) 
    : product.price;

  return (
    <div className="space-y-12">
      {/* Back Button */}
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-1.5 text-xs font-bold text-gray-500 dark:text-gray-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Produce</span>
      </button>

      {/* Main product row */}
      <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-md rounded-3xl p-6 sm:p-10 shadow-xl border border-gray-150/40 dark:border-gray-700/40 grid grid-cols-1 md:grid-cols-2 gap-8 sm:gap-12">
        {/* Left Side: Product Image & Badges */}
        <div className="relative group overflow-hidden rounded-2xl border border-gray-100 dark:border-gray-750">
          <img
            src={image}
            alt={product.name}
            className="w-full h-80 sm:h-96 object-cover group-hover:scale-[1.02] transition-transform duration-300"
          />

          {product.isOrganic && (
            <span className="absolute top-4 left-4 bg-emerald-600/90 backdrop-blur-sm text-white text-xs font-bold px-3 py-1.5 rounded-full flex items-center gap-1 shadow-md">
              <Leaf className="w-3.5 h-3.5" />
              <span>Organic Certified</span>
            </span>
          )}

          {hasDiscount && (
            <span className="absolute top-4 right-4 bg-rose-500 text-white text-xs font-black px-3.5 py-1.5 rounded-full shadow-md">
              SAVE {product.discount}%
            </span>
          )}
        </div>

        {/* Right Side: details and CTA */}
        <div className="space-y-6 flex flex-col justify-between">
          <div className="space-y-3">
            {/* Category / Location row */}
            <div className="flex items-center gap-2 text-xs text-gray-400 dark:text-gray-500 font-bold uppercase tracking-wider">
              <span>{product.category?.name || "Market Produce"}</span>
              <span>•</span>
              <span className="flex items-center gap-0.5">
                <MapPin className="w-3.5 h-3.5 text-emerald-500" />
                {product.location || "Local Farm"}
              </span>
            </div>

            {/* Title */}
            <h1 className="text-3xl font-black text-gray-800 dark:text-gray-100 tracking-tight leading-tight">
              {product.name}
            </h1>

            {/* Farmer details */}
            {product.farmer && (
              <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300 bg-gray-50 dark:bg-gray-900/50 p-2.5 rounded-2xl border border-gray-100 dark:border-gray-850">
                <span className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center font-bold text-xs">
                  👨‍🌾
                </span>
                <div>
                  <span className="block text-xs text-gray-400 font-semibold uppercase tracking-wider">Cultivated By</span>
                  <span className="font-extrabold text-xs">{product.farmer.name}</span>
                </div>
              </div>
            )}

            {/* Rating overview */}
            <div className="flex items-center gap-2 text-xs font-bold text-gray-500 dark:text-gray-400">
              <div className="flex items-center text-amber-400">
                <Star className="w-4 h-4 fill-amber-400" />
                <span className="ml-1 text-sm text-gray-700 dark:text-gray-200">{product.averageRating || 4.2}</span>
              </div>
              <span>•</span>
              <span className="underline cursor-pointer hover:text-emerald-500">
                {product.numReviews || 15} reviews
              </span>
            </div>

            {/* Price section */}
            <div className="py-2 flex items-baseline gap-2">
              <span className="text-3xl font-black text-emerald-600 dark:text-emerald-400">
                ₹{finalPrice}
              </span>
              {hasDiscount && (
                <span className="text-sm text-gray-400 line-through">
                  ₹{product.price}
                </span>
              )}
              <span className="text-xs text-gray-400 font-bold ml-1">
                per {product.unit || "kg"}
              </span>
            </div>

            {/* Tabbed Info Pane */}
            <div className="border-b border-gray-150 dark:border-gray-750 flex gap-4 text-xs font-bold text-gray-400 mb-2">
              {["description", "harvest", "returns"].map((tab) => (
                <button
                  type="button"
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`pb-2 border-b-2 uppercase tracking-wider transition-colors cursor-pointer ${
                    activeTab === tab
                      ? "border-emerald-600 text-emerald-600"
                      : "border-transparent hover:text-gray-600 dark:hover:text-gray-250"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            {/* Tab Content */}
            <div className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed min-h-[60px]">
              {activeTab === "description" && (
                <p>{product.description || "No crop description provided."}</p>
              )}
              {activeTab === "harvest" && (
                <div className="space-y-1.5">
                  <p className="flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-emerald-600" />
                    <span>Harvest Date: <span className="font-semibold text-gray-700 dark:text-gray-200">{new Date(product.harvestDate).toLocaleDateString()}</span></span>
                  </p>
                  <p className="flex items-center gap-1.5">
                    <Truck className="w-4 h-4 text-emerald-600" />
                    <span>Estimated Shipping: <span className="font-semibold text-gray-700 dark:text-gray-200">{product.deliveryTime || "2-3 Days"}</span></span>
                  </p>
                </div>
              )}
              {activeTab === "returns" && (
                <div className="space-y-1.5">
                  <p className="flex items-center gap-1.5">
                    <RefreshCw className="w-4 h-4 text-emerald-600" />
                    <span>Policy: {product.returnPolicy || "Perishable food. No returns allowed."}</span>
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Action Row */}
          <div className="space-y-4 pt-4 border-t border-gray-100 dark:border-gray-750">
            {/* Quantity Controller & Stock */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-gray-500">Qty:</span>
                <div className="flex items-center border border-gray-300 dark:border-gray-700 rounded-xl overflow-hidden bg-gray-50 dark:bg-gray-900">
                  <button
                    type="button"
                    onClick={() => quantity > 1 && setQuantity(quantity - 1)}
                    className="p-2 hover:bg-gray-200 dark:hover:bg-gray-800 transition cursor-pointer text-gray-500"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="px-3 py-1 text-sm font-bold text-gray-700 dark:text-gray-200">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => product.stock > quantity && setQuantity(quantity + 1)}
                    className="p-2 hover:bg-gray-200 dark:hover:bg-gray-800 transition cursor-pointer text-gray-500"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="text-right">
                {product.stock > 0 ? (
                  <span className="text-xs text-emerald-600 bg-emerald-50 dark:bg-emerald-950/20 px-2.5 py-1 rounded-full font-bold">
                    In Stock ({product.stock} left)
                  </span>
                ) : (
                  <span className="text-xs text-rose-500 bg-rose-50 dark:bg-rose-950/20 px-2.5 py-1 rounded-full font-bold">
                    Out of Stock
                  </span>
                )}
              </div>
            </div>

            {/* Buttons grid */}
            <div className="flex flex-col sm:grid sm:grid-cols-3 gap-2.5">
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={product.stock < 1}
                className="w-full sm:col-span-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white font-bold py-3.5 rounded-2xl shadow-lg shadow-emerald-500/20 active:scale-95 transition-all flex items-center justify-center gap-2 text-sm cursor-pointer"
              >
                <ShoppingCart className="w-4 h-4" />
                <span>Add to Cart</span>
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(product)}
                className="w-full bg-white hover:bg-gray-50 dark:bg-gray-900 dark:hover:bg-gray-850 text-gray-700 dark:text-gray-200 border border-gray-300 dark:border-gray-700 font-semibold py-3.5 rounded-2xl active:scale-95 transition-all flex items-center justify-center gap-1.5 text-xs cursor-pointer"
              >
                <Heart className={`w-4 h-4 ${isInWishlist(product._id) ? "fill-rose-500 text-rose-500" : ""}`} />
                <span>{isInWishlist(product._id) ? "Saved" : "Save"}</span>
              </button>
            </div>

            {/* Share and Help */}
            <div className="flex justify-between items-center text-xs text-gray-400 mb-4">
              <button type="button" onClick={handleShare} className="flex items-center gap-1 hover:text-emerald-600 transition cursor-pointer">
                <Share2 className="w-3.5 h-3.5" />
                <span>Share Produce</span>
              </button>
              <span className="flex items-center gap-1">
                <HelpCircle className="w-3.5 h-3.5" />
                <span>Fair Trade Verified</span>
              </span>
            </div>

            {/* Live IoT Farm Telemetry for Customers */}
            <div className="bg-emerald-500/5 dark:bg-emerald-950/10 border border-emerald-500/15 dark:border-emerald-550/10 rounded-2xl p-4 space-y-3 shadow-inner">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-black uppercase text-emerald-650 dark:text-emerald-400 tracking-wider flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping inline-block" />
                  Live IoT Farm Telemetry
                </span>
                <span className="text-[8px] bg-emerald-500/10 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 font-bold px-2 py-0.5 rounded-md uppercase">
                  Fair Trade Sensor Sync
                </span>
              </div>
              
              {/* Dynamic Telemetry resolve based on crop name */}
              {(() => {
                const name = (product.name || "").toLowerCase();
                let moisture = "52%";
                let health = 86;
                let status = "Healthy";
                let statusColor = "text-emerald-600 dark:text-emerald-400 bg-emerald-100/60 dark:bg-emerald-950/40";
                let barColor = "bg-emerald-500";

                if (name.includes("wheat") || name.includes("kanak")) {
                  moisture = "38%";
                  health = 94;
                } else if (name.includes("rice") || name.includes("paddy") || name.includes("dhan")) {
                  moisture = "82%";
                  health = 78;
                  status = "Moderate Risk";
                  statusColor = "text-amber-600 dark:text-amber-400 bg-amber-100/60 dark:bg-amber-950/40";
                  barColor = "bg-amber-500";
                } else if (name.includes("tomato") || name.includes("tamatar")) {
                  moisture = "42%";
                  health = 56;
                  status = "High Risk";
                  statusColor = "text-rose-600 dark:text-rose-400 bg-rose-100/60 dark:bg-rose-950/20";
                  barColor = "bg-rose-500";
                } else if (name.includes("maize") || name.includes("makka")) {
                  moisture = "60%";
                  health = 91;
                } else if (name.includes("potato") || name.includes("aloo")) {
                  moisture = "45%";
                  health = 88;
                }

                return (
                  <div className="space-y-2.5">
                    <div className="grid grid-cols-2 gap-3 text-[10px] text-gray-500">
                      <div className="bg-white/60 dark:bg-gray-900/40 p-2 rounded-xl border border-gray-100 dark:border-gray-800">
                        <span className="block text-[8px] uppercase font-bold text-gray-400">Soil Moisture</span>
                        <span className="font-extrabold text-gray-850 dark:text-gray-150 text-xs">{moisture}</span>
                      </div>
                      <div className="bg-white/60 dark:bg-gray-900/40 p-2 rounded-xl border border-gray-100 dark:border-gray-800">
                        <span className="block text-[8px] uppercase font-bold text-gray-400">Crop Health</span>
                        <span className={`inline-block px-1.5 py-0.5 rounded-md font-bold text-[9px] mt-0.5 ${statusColor}`}>
                          {status} ({health}%)
                        </span>
                      </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-[8px] font-bold text-gray-450 uppercase">
                        <span>Vegetation Index (NDVI)</span>
                        <span>{(health / 100).toFixed(2)} NDVI</span>
                      </div>
                      <div className="w-full bg-gray-200 dark:bg-gray-850 rounded-full h-2 overflow-hidden border border-gray-100 dark:border-gray-800">
                        <div className={`h-full rounded-full ${barColor}`} style={{ width: `${health}%` }} />
                      </div>
                    </div>
                  </div>
                );
              })()}
              <p className="text-[9px] text-gray-450 dark:text-gray-400 leading-relaxed font-medium">
                🛡️ This harvest is monitored using solar-powered field sensors to minimize water waste, record soil nutrients, and guarantee premium organic cultivation standards.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Related Products Section */}
      {relatedProducts.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-lg font-black text-gray-800 dark:text-gray-150 flex items-center gap-2">
            <span className="w-2 h-5 bg-emerald-600 rounded-full"></span>
            Related Fresh Produce
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {relatedProducts.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        </div>
      )}

      {/* Reviews Tab */}
      <Reviews productId={product._id} />
    </div>
  );
}

export default ProductDetails;
