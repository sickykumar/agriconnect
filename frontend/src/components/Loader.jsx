// src/components/Loader.jsx
// A simple spinning loader to show while data is loading.

function Loader() {
  return (
    <div className="flex justify-center py-10">
      <div className="h-10 w-10 border-4 border-brand border-t-transparent rounded-full animate-spin"></div>
    </div>
  );
}

export default Loader;
