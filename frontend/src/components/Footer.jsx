// src/components/Footer.jsx
// A simple footer shown at the bottom of every page.

function Footer() {
  return (
    <footer className="bg-white border-t mt-10">
      <div className="max-w-6xl mx-auto px-4 py-8 grid sm:grid-cols-3 gap-6">
        {/* Brand */}
        <div>
          <h3 className="text-lg font-bold text-brand-dark">AgriConnect</h3>
          <p className="text-sm text-gray-500 mt-2">
            Farm Fresh Directly From Farmers.
          </p>
        </div>

        {/* Quick links */}
        <div>
          <h4 className="font-semibold text-gray-700 mb-2">Quick Links</h4>
          <ul className="space-y-1 text-sm text-gray-500">
            <li>Home</li>
            <li>Products</li>
            <li>About Us</li>
            <li>Contact</li>
          </ul>
        </div>

        {/* Contact */}
        <div>
          <h4 className="font-semibold text-gray-700 mb-2">Contact</h4>
          <ul className="space-y-1 text-sm text-gray-500">
            <li>support@agriconnect.com</li>
            <li>+91 90000 00000</li>
          </ul>
        </div>
      </div>

      <div className="text-center text-xs text-gray-400 py-4 border-t">
        © {new Date().getFullYear()} AgriConnect. All rights reserved.
      </div>
    </footer>
  );
}

export default Footer;
