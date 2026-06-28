// src/components/SkeletonCard.jsx
// A grey placeholder shown while products are loading.
// It looks like a product card but with animated grey blocks.

function SkeletonCard() {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-md overflow-hidden animate-pulse">
      {/* Image placeholder */}
      <div className="w-full h-40 bg-gray-200 dark:bg-gray-700"></div>

      <div className="p-4 space-y-3">
        {/* Title placeholder */}
        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4"></div>
        {/* Price placeholder */}
        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
      </div>
    </div>
  );
}

// Show several skeleton cards in a grid
function SkeletonGrid({ count = 8 }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
      {Array.from({ length: count }).map((_, index) => (
        <SkeletonCard key={index} />
      ))}
    </div>
  );
}

export default SkeletonGrid;
