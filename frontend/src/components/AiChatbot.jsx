import { useState, useEffect } from "react";
import { m, AnimatePresence } from "framer-motion";
import { MessageSquare, X, Send, Sparkles, User, Bot } from "lucide-react";

// Predefined mock answers for college project demo
const CHAT_RESPONSES = [
  { keywords: ["buy", "order", "purchase"], response: "To buy products, click on 'Add to Cart' on any crop. Then go to your Cart, click 'Checkout', and choose Cash on Delivery or Card payment!" },
  { keywords: ["sell", "farmer", "register farmer"], response: "Farmers can register by selecting the 'Farmer' role during registration. Once registered, log in to access your Farmer Dashboard to list products!" },
  { keywords: ["organic", "pesticide"], response: "Organic products are certified chemical-free! Look for the green 'Organic' badge on our products listed on the Home page." },
  { keywords: ["delivery", "time", "days"], response: "Most fresh crops are delivered directly from local farms within 1-2 days to ensure maximum freshness." },
  { keywords: ["price", "cheap", "cost"], response: "AgriConnect connects you directly to farmers, cutting out middlemen. This ensures farmers earn more while you get fresh products at lower costs." },
  { keywords: ["admin", "approval", "verify"], response: "Admin accounts can view all registered farmers and approve them. If you register a new farmer, log in as admin@agriconnect.com to approve them!" },
  { keywords: ["hello", "hi", "hey"], response: "Hello! I am AgriBot, your farming assistant. How can I help you today?" }
];

function AiChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { sender: "bot", text: "Welcome to AgriConnect! Ask me anything about buying fresh crops, farmer registration, or crop delivery." }
  ]);
  const [input, setInput] = useState("");

  useEffect(() => {
    const handleOpenChat = () => setIsOpen(true);
    window.addEventListener("open-agribot", handleOpenChat);
    return () => window.removeEventListener("open-agribot", handleOpenChat);
  }, []);

  const handleSend = () => {
    if (!input.trim()) return;

    const userMessage = { sender: "user", text: input };
    setMessages((prev) => [...prev, userMessage]);

    const text = input.toLowerCase();
    let botReplyText = "I'm sorry, I didn't quite get that. Try asking about 'buying crops', 'farmer registration', or 'delivery time'.";

    // Simple keyword search
    for (const item of CHAT_RESPONSES) {
      if (item.keywords.some(keyword => text.includes(keyword))) {
        botReplyText = item.response;
        break;
      }
    }

    setTimeout(() => {
      setMessages((prev) => [...prev, { sender: "bot", text: botReplyText }]);
    }, 600);

    setInput("");
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      <AnimatePresence>
        {isOpen && (
          <m.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.9 }}
            className="bg-white/90 dark:bg-gray-900/90 backdrop-blur-md w-80 h-96 rounded-2xl shadow-2xl border border-white/20 flex flex-col overflow-hidden mb-4"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-emerald-600 to-green-500 p-4 text-white flex items-center justify-between shadow-md">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 animate-pulse" />
                <span className="font-semibold text-sm">AgriBot Crop Assistant</span>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="hover:bg-white/20 p-1 rounded-full transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Message Area */}
            <div className="flex-1 p-3 overflow-y-auto space-y-2 text-xs">
              {messages.map((m, i) => (
                <div key={i} className={`flex ${m.sender === "user" ? "justify-end" : "justify-start"}`}>
                  <div className={`flex items-start gap-1.5 max-w-[80%] p-2 rounded-xl ${
                    m.sender === "user" 
                      ? "bg-emerald-600 text-white rounded-tr-none" 
                      : "bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-100 rounded-tl-none border border-gray-200 dark:border-gray-700"
                  }`}>
                    {m.sender === "bot" ? <Bot className="w-3.5 h-3.5 mt-0.5 text-emerald-600" /> : <User className="w-3.5 h-3.5 mt-0.5 text-white" />}
                    <span>{m.text}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Input Bar */}
            <div className="p-2 bg-gray-50 dark:bg-gray-950 border-t border-gray-200 dark:border-gray-800 flex gap-1">
              <input
                type="text"
                placeholder="Ask AgriBot..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSend()}
                className="flex-1 bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded-lg px-2.5 py-1.5 text-xs text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
              <button
                type="button"
                onClick={handleSend}
                className="bg-emerald-600 hover:bg-emerald-700 text-white p-1.5 rounded-lg transition"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </m.div>
        )}
      </AnimatePresence>

      {/* Launcher Button */}
      <m.button
        type="button"
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
        className="bg-gradient-to-r from-emerald-600 to-green-500 hover:from-emerald-700 hover:to-green-600 text-white p-4 rounded-full shadow-lg flex items-center justify-center relative cursor-pointer group"
      >
        <MessageSquare className="w-6 h-6" />
        <span className="absolute right-full mr-2 hidden group-hover:inline bg-gray-900/90 text-white text-xs px-2 py-1 rounded whitespace-nowrap backdrop-blur-sm">
          Chat with AgriBot
        </span>
      </m.button>
    </div>
  );
}

export default AiChatbot;
