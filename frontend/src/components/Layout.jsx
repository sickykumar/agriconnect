// src/components/Layout.jsx
// Wraps a page with the navbar and footer.
// Use it like: <Layout><Home /></Layout>

import Navbar from "./Navbar";
import Footer from "./Footer";

function Layout({ children }) {
  return (
    <div className="min-h-screen bg-green-50 dark:bg-gray-900 flex flex-col">
      <Navbar />
      <main className="max-w-6xl mx-auto px-4 py-6 w-full flex-1">
        {children}
      </main>
      <Footer />
    </div>
  );
}

export default Layout;
