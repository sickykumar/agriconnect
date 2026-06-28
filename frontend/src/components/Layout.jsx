import Navbar from "./Navbar";
import Footer from "./Footer";
import AiChatbot from "./AiChatbot";
import { useAuth } from "../context/AuthContext";
import { Link } from "react-router-dom";

function Layout({ children }) {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-green-50 dark:bg-gray-900 flex flex-col text-gray-800 dark:text-gray-100 transition-colors duration-200">
      {user?.mustChangePassword && (
        <div className="bg-red-650 text-white text-xs font-black text-center py-3 px-4 tracking-wide shadow-md flex flex-wrap items-center justify-center gap-1">
          <span>⚠️ Security Alert: You logged in using a temporary password. For safety, please</span>
          <Link to="/profile" className="underline hover:text-amber-300 transition-all font-black uppercase">
            change your password immediately
          </Link>
          <span>in settings!</span>
        </div>
      )}
      <Navbar />
      <main className="max-w-6xl mx-auto px-4 py-6 w-full flex-1">
        {children}
      </main>
      <Footer />
      <AiChatbot />
    </div>
  );
}

export default Layout;
