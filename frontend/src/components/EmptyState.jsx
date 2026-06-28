// src/components/EmptyState.jsx
// Shown when there is nothing to display (e.g. no products).

function EmptyState({ message }) {
  return (
    <div className="text-center py-16">
      <p className="text-gray-500">{message || "Nothing to show here yet."}</p>
    </div>
  );
}

export default EmptyState;
