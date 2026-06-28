// src/components/Reviews.jsx
// Shows the reviews for a product and lets a logged-in user add one.

import { useEffect, useState } from "react";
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productId]);

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post(`/reviews/${productId}`, { rating: Number(rating), comment });
      toast.success("Review added");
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

  function stars(value) {
    return "\u2605".repeat(value) + "\u2606".repeat(5 - value);
  }

  return (
    <div className="mt-10">
      <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-100 mb-4">Reviews</h2>

      {user ? (
        <form onSubmit={handleSubmit} className="bg-white dark:bg-gray-800 rounded-2xl shadow-md p-4 mb-6">
          <label className="block mb-1 text-sm text-gray-700 dark:text-gray-300">Your Rating</label>
          <select
            value={rating}
            onChange={(e) => setRating(e.target.value)}
            className="border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100 rounded-lg px-3 py-2 mb-3"
          >
            <option value="5">5 - Excellent</option>
            <option value="4">4 - Good</option>
            <option value="3">3 - Okay</option>
            <option value="2">2 - Poor</option>
            <option value="1">1 - Bad</option>
          </select>

          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Write your review..."
            rows="2"
            className="w-full border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100 rounded-lg px-3 py-2 mb-3"
          />

          <button
            type="submit"
            disabled={saving}
            className="bg-brand text-white px-5 py-2 rounded-lg hover:bg-brand-dark transition disabled:opacity-50"
          >
            {saving ? "Saving..." : "Submit Review"}
          </button>
        </form>
      ) : (
        <p className="text-sm text-gray-500 mb-6">Log in to write a review.</p>
      )}

      {reviews.length === 0 ? (
        <p className="text-sm text-gray-500">No reviews yet. Be the first!</p>
      ) : (
        <div className="space-y-3">
          {reviews.map((review) => (
            <div key={review._id} className="bg-white dark:bg-gray-800 rounded-2xl shadow-md p-4">
              <div className="flex items-center justify-between">
                <span className="font-medium text-gray-800 dark:text-gray-100">
                  {review.user?.name || "User"}
                </span>
                <span className="text-yellow-500">{stars(review.rating)}</span>
              </div>
              {review.comment && (
                <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">{review.comment}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Reviews;
