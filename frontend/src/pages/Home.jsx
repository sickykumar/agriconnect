import { useEffect, useState } from "react";
import { m } from "framer-motion";
import { Link, useSearchParams } from "react-router-dom";
import { Search, Sparkles, Filter, Leaf, ArrowRight, ShieldCheck, HeartHandshake, Truck, HelpCircle, Mail, MapPin } from "lucide-react";
import api from "../api/axios";
import ProductCard from "../components/ProductCard";
import SkeletonGrid from "../components/SkeletonGrid";
import EmptyState from "../components/EmptyState";
import WeatherWarningCard from "../components/kisan-alerts/WeatherWarningCard";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";

function Home() {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchParams, setSearchParams] = useSearchParams();
  const categoryParam = searchParams.get("category");

  // Filter parameters
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [organicOnly, setOrganicOnly] = useState(false);
  const [locationSearch, setLocationSearch] = useState("");
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [faqOpen, setFaqOpen] = useState(null);

  // Load categories
  useEffect(() => {
    async function loadCategories() {
      try {
        const res = await api.get("/categories");
        setCategories(res.data);
      } catch (error) {
        setCategories([]);
      }
    }
    loadCategories();
  }, []);

  // Sync category param with selectedCategory state
  useEffect(() => {
    if (categoryParam && categories.length > 0) {
      const found = categories.find(
        (c) => c.name.toLowerCase().includes(categoryParam.toLowerCase())
      );
      if (found) {
        setSelectedCategory(found._id);
      }
    } else {
      setSelectedCategory("");
    }
  }, [categoryParam, categories]);

  const handleCategorySelect = (id) => {
    if (id === "") {
      searchParams.delete("category");
    } else {
      const cat = categories.find(c => c._id === id);
      if (cat) {
        searchParams.set("category", cat.name);
      }
    }
    setSearchParams(searchParams);
  };

  // Load products (triggered when selected category changes)
  useEffect(() => {
    async function loadProducts() {
      setLoading(true);
      try {
        const url = selectedCategory
          ? `/products?category=${selectedCategory}`
          : "/products";
        const res = await api.get(url);
        setProducts(res.data);
      } catch (error) {
        setProducts([]);
      } finally {
        setLoading(false);
      }
    }
    loadProducts();
  }, [selectedCategory]);

  // Filter products by client-side filters (Search string, organic status, and state/district location)
  const filteredProducts = products.filter((product) => {
    const matchesSearch = product.name.toLowerCase().includes(search.toLowerCase());
    const matchesOrganic = !organicOnly || product.isOrganic;
    const matchesLocation = !locationSearch ||
      (product.location && product.location.toLowerCase().includes(locationSearch.toLowerCase()));
    return matchesSearch && matchesOrganic && matchesLocation;
  });

  // Daily Deals = crops with discount > 0
  const dailyDeals = products.filter((p) => p.discount > 0);

  const toggleFaq = (index) => {
    setFaqOpen(faqOpen === index ? null : index);
  };

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!newsletterEmail) return;
    
    const loadingToast = toast.loading("Processing your subscription...");
    try {
      const res = await api.post("/advisory/subscribe", { email: newsletterEmail });
      toast.success(res.data?.message || "Successfully subscribed to newsletter!", { id: loadingToast });
      setNewsletterEmail("");
    } catch (err) {
      console.error("Newsletter subscribe error:", err);
      const msg = err.response?.data?.message || "Failed to subscribe. Please try again.";
      toast.error(msg, { id: loadingToast });
    }
  };

  return (
    <div className="space-y-12">
      {/* 1. ANIMATED HERO SECTION */}
      <m.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-600 via-green-600 to-teal-700 text-white p-8 sm:p-12 shadow-2xl border border-emerald-500/30"
      >
        {/* Floating gradient circles for glassmorphism vibes */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-white/10 rounded-full blur-3xl -mr-20 -mt-20"></div>
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-teal-400/10 rounded-full blur-3xl -ml-20 -mb-20"></div>

        <div className="relative max-w-2xl space-y-4">
          <div className="inline-flex items-center gap-1 bg-white/15 backdrop-blur-md px-3.5 py-1.5 rounded-full text-xs font-bold border border-white/10">
            <Sparkles className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
            <span>100% Direct From Local Farms</span>
          </div>

          <h1 className="text-4xl sm:text-5xl font-black tracking-tight leading-[1.15]">
            Fresh Produce, Plucked for You, <br className="hidden sm:inline" />
            <span className="bg-gradient-to-r from-amber-300 to-amber-200 bg-clip-text text-transparent">
              No Middlemen!
            </span>
          </h1>

          <p className="text-sm sm:text-base text-emerald-50/90 leading-relaxed max-w-lg">
            Empowering farmers with fair market pricing and supplying your home with organic vegetables, healthy fruits, and freshly harvested grains.
          </p>

          <div className="pt-4 flex flex-wrap gap-3">
            <a
              href="#crops-section"
              className="bg-white hover:bg-emerald-50 text-emerald-700 font-bold px-6 py-3 rounded-2xl shadow-lg hover:shadow-emerald-950/20 active:scale-95 transition-all text-sm flex items-center gap-1.5"
            >
              <span>Explore Marketplace</span>
              <ArrowRight className="w-4 h-4" />
            </a>
            <Link
              to="/register"
              className="bg-emerald-700/50 hover:bg-emerald-700/80 backdrop-blur-sm text-white font-semibold px-6 py-3 rounded-2xl border border-white/20 active:scale-95 transition-all text-sm"
            >
              Join as a Farmer
            </Link>
          </div>
        </div>
      </m.div>

      {/* LIVE AGRICULTURAL WEATHER PANEL */}
      <div className="space-y-4">
        <h2 className="text-xl font-black text-gray-800 dark:text-gray-150 flex items-center gap-2">
          <span className="w-2.5 h-6 bg-emerald-600 rounded-full animate-pulse"></span>
          Live Regional Weather Diagnostics
        </h2>
        <WeatherWarningCard location={user?.farmAddress || "Hooghly, West Bengal"} />
      </div>

      {/* 2. CATEGORY QUICK SLIDER CARDS */}
      <div>
        <h2 className="text-xl font-black text-gray-800 dark:text-gray-150 mb-5 flex items-center gap-2">
          <span className="w-2.5 h-6 bg-emerald-600 rounded-full"></span>
          Browse Categories
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
          {/* All category trigger */}
          <button
            type="button"
            onClick={() => handleCategorySelect("")}
            className={`p-4 rounded-3xl border text-center transition-all cursor-pointer ${selectedCategory === ""
              ? "bg-emerald-600 border-emerald-600 text-white shadow-lg shadow-emerald-500/20"
              : "bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-gray-150/40 dark:border-gray-700/40 text-gray-600 dark:text-gray-300 hover:border-emerald-500"
              }`}
          >
            <Leaf className="w-6 h-6 mx-auto mb-2 text-emerald-500" />
            <span className="text-xs font-bold block">All Produce</span>
          </button>

          {categories.map((c) => (
            <button
              type="button"
              key={c._id}
              onClick={() => handleCategorySelect(c._id)}
              className={`p-4 rounded-3xl border text-center transition-all cursor-pointer truncate ${selectedCategory === c._id
                ? "bg-emerald-600 border-emerald-600 text-white shadow-lg shadow-emerald-500/20"
                : "bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-gray-150/40 dark:border-gray-700/40 text-gray-600 dark:text-gray-300 hover:border-emerald-500"
                }`}
            >
              <span className="text-2xl block mb-1">🌾</span>
              <span className="text-xs font-bold block truncate">{c.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* 3. DAILY DEALS SECTION */}
      {!loading && dailyDeals.length > 0 && (
        <div className="bg-rose-50/40 dark:bg-rose-950/10 p-6 rounded-3xl border border-rose-100 dark:border-rose-900/30">
          <h2 className="text-xl font-black text-rose-600 dark:text-rose-450 mb-5 flex items-center gap-2">
            <span className="w-2.5 h-6 bg-rose-500 rounded-full animate-pulse"></span>
            🔥 Hot Deals (Farmer Discounts)
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
            {dailyDeals.slice(0, 4).map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        </div>
      )}

      {/* 4. SEARCH, FILTER BAR */}
      <div id="crops-section" className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-md p-6 rounded-3xl border border-gray-150/40 dark:border-gray-700/40 space-y-4">
        <h3 className="font-extrabold text-gray-800 dark:text-gray-100 flex items-center gap-1.5">
          <Filter className="w-4 h-4 text-emerald-600" />
          Filter Marketplace
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {/* Product Name Search */}
          <div className="relative">
            <Search className="absolute left-3 top-3.5 w-4 h-4 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search tomatoes, rice, mangoes..."
              className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded-2xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
          </div>

          {/* Location filter */}
          <div className="relative">
            <MapPin className="absolute left-3 top-3.5 w-4 h-4 text-gray-400" />
            <input
              type="text"
              value={locationSearch}
              onChange={(e) => setLocationSearch(e.target.value)}
              placeholder="Filter by farm location..."
              className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded-2xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
          </div>

          {/* Organic Toggle */}
          <label className="flex items-center gap-3.5 px-4 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl cursor-pointer">
            <input
              type="checkbox"
              checked={organicOnly}
              onChange={(e) => setOrganicOnly(e.target.checked)}
              className="accent-emerald-600 w-4 h-4 cursor-pointer"
            />
            <span className="text-xs font-bold text-gray-600 dark:text-gray-300">
              Only Organic Certified (Chem-Free)
            </span>
          </label>
        </div>
      </div>

      {/* 5. CROP INVENTORY GRID */}
      <div>
        <h2 className="text-xl font-black text-gray-800 dark:text-gray-150 mb-5 flex items-center gap-2">
          <span className="w-2.5 h-6 bg-emerald-600 rounded-full"></span>
          Fresh Marketplace Items
        </h2>

        {loading ? (
          <SkeletonGrid count={8} />
        ) : filteredProducts.length === 0 ? (
          <EmptyState message="No fresh items match your filtering. Try resetting search parameters!" />
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
            {filteredProducts.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </div>

      {/* 6. HOW IT WORKS */}
      <div id="how-it-works" className="bg-emerald-900 text-white rounded-3xl p-8 sm:p-12 space-y-8">
        <div className="text-center max-w-xl mx-auto space-y-2">
          <h2 className="text-2xl sm:text-3xl font-extrabold">How AgriConnect Works</h2>
          <p className="text-xs sm:text-sm text-emerald-100/90 leading-relaxed">
            A simple three-step process built to restore transparency, secure fair transactions, and ensure freshness.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="text-center space-y-2.5 bg-white/5 border border-white/10 p-6 rounded-2xl backdrop-blur-sm">
            <div className="w-12 h-12 bg-white/10 rounded-full flex items-center justify-center mx-auto text-xl">👨‍🌾</div>
            <h4 className="font-extrabold text-sm text-amber-300 uppercase tracking-wider">1. Farmers List Harvest</h4>
            <p className="text-xs text-emerald-100/80 leading-relaxed">
              Approved local farmers upload details, pricing, units, and harvest dates directly onto our portal.
            </p>
          </div>

          <div className="text-center space-y-2.5 bg-white/5 border border-white/10 p-6 rounded-2xl backdrop-blur-sm">
            <div className="w-12 h-12 bg-white/10 rounded-full flex items-center justify-center mx-auto text-xl">🛒</div>
            <h4 className="font-extrabold text-sm text-amber-300 uppercase tracking-wider">2. Customers Buy Direct</h4>
            <p className="text-xs text-emerald-100/80 leading-relaxed">
              Buyers search crops, compare locations, choose payment systems, and place orders directly.
            </p>
          </div>

          <div className="text-center space-y-2.5 bg-white/5 border border-white/10 p-6 rounded-2xl backdrop-blur-sm">
            <div className="w-12 h-12 bg-white/10 rounded-full flex items-center justify-center mx-auto text-xl">🚚</div>
            <h4 className="font-extrabold text-sm text-amber-300 uppercase tracking-wider">3. Doorstep Delivery</h4>
            <p className="text-xs text-emerald-100/80 leading-relaxed">
              We coordinate dispatch directly from regional farmlands to secure freshness and reduce shipping times.
            </p>
          </div>
        </div>
      </div>

      {/* 7. COLLAPSIBLE FAQ SECTION */}
      <div>
        <h2 className="text-xl font-black text-gray-800 dark:text-gray-150 mb-5 flex items-center gap-2">
          <span className="w-2.5 h-6 bg-emerald-600 rounded-full"></span>
          Frequently Asked Questions
        </h2>
        <div className="space-y-3 max-w-3xl">
          {[
            { q: "How do you guarantee the quality of organic vegetables?", a: "Only farmers who undergo organic soil analysis and are verified by the admin receive the 'Organic' badge. We audit listings to verify trust." },
            { q: "Can I cancel my crop order after booking?", a: "Perishable farm goods can be cancelled before packing. Check crop description pages for specific return policies." },
            { q: "Is cash on delivery available?", a: "Yes, we support both Cash on Delivery (COD) and simulated Stripe/Razorpay debit card options at checkout." }
          ].map((faq, i) => (
            <div key={i} className="bg-white dark:bg-gray-800 border border-gray-150/40 dark:border-gray-700/40 rounded-2xl overflow-hidden transition">
              <button
                type="button"
                onClick={() => toggleFaq(i)}
                className="w-full text-left p-4 font-bold text-sm text-gray-700 dark:text-gray-200 flex justify-between items-center cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-750"
              >
                <span>{faq.q}</span>
                <HelpCircle className="w-4 h-4 text-emerald-500 shrink-0" />
              </button>
              {faqOpen === i && (
                <div className="p-4 bg-gray-50 dark:bg-gray-850 border-t border-gray-150/40 dark:border-gray-700/40 text-xs leading-relaxed text-gray-500 dark:text-gray-400">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* 8. NEWSLETTER SUBSCRIPTION CARD */}
      <div className="bg-gradient-to-r from-emerald-600 to-green-500 text-white rounded-3xl p-6 sm:p-10 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl">
        <div className="space-y-2 max-w-md">
          <h3 className="text-xl sm:text-2xl font-black flex items-center gap-2">
            <Mail className="w-6 h-6 shrink-0 text-amber-300" />
            Stay Freshly Informed!
          </h3>
          <p className="text-xs text-emerald-100">
            Subscribe to our weekly farming report to receive discounts on seasonal fruits, organic grains, and home gardening seeds.
          </p>
        </div>

        <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-2.5 w-full md:w-auto shrink-0 max-w-sm">
          <input
            type="email"
            value={newsletterEmail}
            onChange={(e) => setNewsletterEmail(e.target.value)}
            placeholder="Enter your email address"
            className="w-full sm:flex-1 bg-white dark:bg-gray-900 text-gray-800 dark:text-gray-100 rounded-2xl px-4 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-amber-300"
            required
          />
          <button
            type="submit"
            className="w-full sm:w-auto bg-gray-900 text-white hover:bg-gray-800 text-xs font-bold px-6 py-2.5 rounded-2xl transition cursor-pointer shrink-0"
          >
            Subscribe
          </button>
        </form>
      </div>
    </div>
  );
}

export default Home;
