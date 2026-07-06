import { useState } from "react";
import { Link } from "react-router-dom";
import { m, AnimatePresence } from "framer-motion";
import { Leaf, Phone, Mail, MapPin, X } from "lucide-react";

const triggerChat = () => {
  window.dispatchEvent(new Event("open-agribot"));
};

function Footer() {
  const [showTermsModal, setShowTermsModal] = useState(false);

  return (
    <footer className="bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800 transition-colors duration-200 mt-16">
      <div className="max-w-6xl mx-auto px-6 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
        {/* Info Column */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Leaf className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <span className="text-lg font-bold bg-gradient-to-r from-emerald-600 to-green-500 bg-clip-text text-transparent">
              AgriConnect
            </span>
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
            Eliminating middlemen by providing a direct digital marketplace where local farmers and global buyers connect transparently.
          </p>
        </div>

        {/* Categories Column */}
        <div>
          <h4 className="text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-4">
            Categories
          </h4>
          <ul className="space-y-2 text-xs text-gray-500 dark:text-gray-400">
            <li>
              <Link to="/?category=Vegetables" className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors block">
                Fresh Vegetables
              </Link>
            </li>
            <li>
              <Link to="/?category=Fruits" className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors block">
                Sweet Fruits
              </Link>
            </li>
            <li>
              <Link to="/?category=Organic Foods" className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors block">
                Organic Groceries
              </Link>
            </li>
            <li>
              <Link to="/?category=Seeds & Fertilizers" className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors block">
                Seeds & Fertilizers
              </Link>
            </li>
          </ul>
        </div>

        {/* Company Links */}
        <div>
          <h4 className="text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-4">
            Platform Info
          </h4>
          <ul className="space-y-2 text-xs text-gray-500 dark:text-gray-400">
            <li>
              <Link to="/#how-it-works" className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors block">
                How It Works
              </Link>
            </li>
            <li>
              <Link to="/register?role=farmer" className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors block">
                Farmer Registration
              </Link>
            </li>
            <li>
              <button
                type="button"
                onClick={() => setShowTermsModal(true)}
                className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors block text-left w-full cursor-pointer"
              >
                Privacy & Terms
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={triggerChat}
                className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors block text-left w-full cursor-pointer font-bold animate-pulse"
              >
                Support Helpdesk
              </button>
            </li>
          </ul>
        </div>

        {/* Contact Info */}
        <div className="space-y-3">
          <h4 className="text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-4">
            Contact Us
          </h4>
          <ul className="space-y-2.5 text-xs text-gray-500 dark:text-gray-400">
            <li className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <a href="mailto:connect@sickykumar.in" className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">
                connect@sickykumar.in
              </a>
            </li>
            <li className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <a href="tel:+919304490856" className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">
                +91 9304490856
              </a>
            </li>
            <li className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              <a
                href="https://maps.google.com/?q=bandel,Hooghly,West+Bengal,712123"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors leading-relaxed"
              >
                Bandel ,Hooghly,West Bengal 712123
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-gray-200 dark:border-gray-800 py-6 text-center text-xs text-gray-400">
        © {new Date().getFullYear()} AgriConnect. Developed by AgriConnect Groups. All rights reserved.
      </div>

      {/* Terms & Privacy Modal */}
      <AnimatePresence>
        {showTermsModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <m.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white dark:bg-gray-900 rounded-3xl p-6 w-full max-w-lg shadow-2xl relative border border-gray-150/40 dark:border-gray-700/40 max-h-[80vh] overflow-y-auto"
            >
              <button
                type="button"
                onClick={() => setShowTermsModal(false)}
                className="absolute top-4 right-4 text-gray-400 hover:text-gray-650 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <h3 className="text-lg font-black text-gray-800 dark:text-gray-150 mb-4 flex items-center gap-2">
                <Leaf className="w-5 h-5 text-emerald-600" />
                AgriConnect Terms & Privacy
              </h3>

              <div className="space-y-4 text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
                <section>
                  <h4 className="font-extrabold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1">1. Direct-to-Buyer Marketplace</h4>
                  <p>AgriConnect provides a digital marketplace connecting shoppers directly with verified farmers. We do not participate in negotiations or crop quality disputes, acting solely as the software facilitation provider.</p>
                </section>
                <section>
                  <h4 className="font-extrabold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1">2. Farmer KYC & Verification</h4>
                  <p>All sellers must upload state identity documentation (Aadhaar & PAN) which are subject to administrative review. Listing privileges are granted upon approval of bank accounts and region details.</p>
                </section>
                <section>
                  <h4 className="font-extrabold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1">3. Privacy Policy</h4>
                  <p>We respect customer privacy. Address details (e.g. Bandel, Hooghly, West Bengal) are used solely for shipment routing and delivery scheduling. Payment tokens are safely processed by Stripe, and transaction secrets are kept confidential.</p>
                </section>
              </div>
            </m.div>
          </div>
        )}
      </AnimatePresence>
    </footer>
  );
}

export default Footer;
