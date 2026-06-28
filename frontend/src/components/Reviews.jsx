import { useEffect, useState } from "react";
import { Star, MessageSquare, Plus, Check } from "lucide-react";
import toast from "react-hot-toast";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

function Reviews({ productId }) {
  const { user } = useAuth();

  const [reviews, setReviews] = useState([]);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [saving, setSaving] = useState(false);

  async function loadReviews() {
    try {
      const res = await api.get(`/reviews/${productId}`);
      setReviews(res.data);
    } catch (error) {
      setReviews([]);
    }
  }

  useEffect(() => {
    loadReviews();
  }, [productId]);

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post(`/reviews/${productId}`, { rating: Number(rating), comment });
      toast.success("Review published!");
      setComment("");
      setRating(5);
      loadReviews();
    } catch (error) {
      const message = error.response?.data?.message || "Could not add review";
      toast.error(message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6 mt-12 pt-8 border-t border-gray-200 dark:border-gray-800">
      <h2 className="text-xl font-black text-gray-800 dark:text-gray-150 flex items-center gap-2">
        <span className="w-2.5 h-6 bg-emerald-600 rounded-full"></span>
        Customer Reviews ({reviews.length})
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Left column: review writer form */}
        <div className="md:col-span-1 space-y-4">
          {user ? (
            <form onSubmit={handleSubmit} className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-md p-5 rounded-3xl border border-gray-150/40 dark:border-gray-700/40 shadow-lg space-y-4">
              <h3 className="font-extrabold text-sm text-gray-800 dark:text-gray-205 flex items-center gap-1.5 pb-2 border-b border-gray-100 dark:border-gray-750">
                <Plus className="w-4.5 h-4.5 text-emerald-600" />
                Write a Review
              </h3>

              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">Rating Score</label>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setRating(val)}
                      className="p-1 cursor-pointer transition hover:scale-110"
                    >
                      <Star className={`w-6 h-6 ${val <= rating ? "fill-amber-400 text-amber-400" : "text-gray-300"}`} />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Your Opinion</label>
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  required
                  placeholder="Share your experience about freshness, quality, and delivery speed..."
                  rows="3"
                  className="w-full bg-gray-50 dark:bg-gray-950 border border-gray-300 dark:border-gray-800 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500 text-gray-800 dark:text-gray-100"
                />
              </div>

              <button
                type="submit"
                disabled={saving}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 rounded-xl text-xs cursor-pointer shadow-md shadow-emerald-500/10 flex items-center justify-center gap-1 transition"
              >
                <Check className="w-4 h-4" />
                <span>{saving ? "Submitting..." : "Submit Review"}</span>
              </button>
            </form>
          ) : (
            <div className="bg-amber-50 dark:bg-amber-950/20 p-4 rounded-3xl border border-amber-200 dark:border-amber-900/40 text-xs text-amber-700 dark:text-amber-350">
              🔒 You must be logged in as a Customer to submit crop reviews.
            </div>
          )}
        </div>

        {/* Right column: reviews feed */}
        <div className="md:col-span-2 space-y-4">
          {reviews.length === 0 ? (
            <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-md p-6 rounded-3xl text-center text-gray-500 border border-gray-150/40 dark:border-gray-700/40 flex items-center justify-center gap-2">
              <MessageSquare className="w-5 h-5 text-emerald-600 shrink-0" />
              <span className="text-xs">No reviews published yet. Be the first to express your thoughts!</span>
            </div>
          ) : (
            <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
              {reviews.map((r) => (
                <div key={r._id} className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-md p-4 rounded-3xl border border-gray-150/40 dark:border-gray-700/40 shadow-md space-y-2">
                  <div className="flex justify-between items-center text-xs">
                    <div>
                      <span className="font-extrabold text-gray-850 dark:text-gray-150 block">{r.user?.name || "Customer"}</span>
                      <span className="text-[10px] text-gray-400 block">{new Date(r.createdAt || Date.now()).toLocaleDateString()}</span>
                    </div>

                    <div className="flex text-amber-400">
                      {[1, 2, 3, 4, 5].map((val) => (
                        <Star key={val} className={`w-3.5 h-3.5 ${val <= r.rating ? "fill-amber-400 text-amber-400" : "text-gray-200"}`} />
                      ))}
                    </div>
                  </div>

                  <p className="text-xs leading-relaxed text-gray-600 dark:text-gray-450 italic">
                    "{r.comment}"
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Reviews;
