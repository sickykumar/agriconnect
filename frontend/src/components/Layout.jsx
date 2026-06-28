// src/components/Layout.jsx
// Wraps a page with the navbar (and later a footer).
// Use it like: <Layout><Home /></Layout>

import Navbar from "./Navbar";

function Layout({ children }) {
  return (
    <div className="min-h-screen bg-green-50">
      <Navbar />
      <main className="max-w-6xl mx-auto px-4 py-6">{children}</main>
    </div>
  );
}

export default Layout;
