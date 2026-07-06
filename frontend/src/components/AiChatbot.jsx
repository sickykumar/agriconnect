// src/components/AiChatbot.jsx
import { useState, useEffect } from "react";
import { m, AnimatePresence } from "framer-motion";
import { MessageSquare, X, Send, Sparkles, User, Bot } from "lucide-react";
import api from "../api/axios";

function AiChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([
    { 
      sender: "bot", 
      text: "Welcome to AgriConnect! 🌾\n\nI can assist you with:\n• 🛒 Buying fresh produce\n• 👨‍🌾 Farmer registration\n• 📡 Crop sensor IoT telemetry\n• 🚚 Delivery & shipping times\n\nHow can I help you today?" 
    }
  ]);
  const [input, setInput] = useState("");

  useEffect(() => {
    const handleOpenChat = () => setIsOpen(true);
    window.addEventListener("open-agribot", handleOpenChat);
    return () => window.removeEventListener("open-agribot", handleOpenChat);
  }, []);

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const currentInput = input;
    setInput("");

    // Append user message immediately
    const userMessage = { sender: "user", text: currentInput };
    setMessages((prev) => [...prev, userMessage]);
    
    // Add temporary "typing..." indicator from bot
    setLoading(true);
    setMessages((prev) => [...prev, { sender: "bot", text: "typing...", isTyping: true }]);

    try {
      const res = await api.post("/advisory/chat", { message: currentInput });
      const botResponse = res.data?.response || "I am having trouble processing your query right now.";
      
      // Replace the typing indicator with the real response
      setMessages((prev) => {
        const next = [...prev];
        const lastIdx = next.length - 1;
        if (next[lastIdx] && next[lastIdx].isTyping) {
          next[lastIdx] = { sender: "bot", text: botResponse };
        }
        return next;
      });
    } catch (err) {
      console.error("AgriBot chat error:", err);
      // Fallback
      setMessages((prev) => {
        const next = [...prev];
        const lastIdx = next.length - 1;
        if (next[lastIdx] && next[lastIdx].isTyping) {
          next[lastIdx] = { sender: "bot", text: "I am currently having connectivity issues. Please try again soon." };
        }
        return next;
      });
    } finally {
      setLoading(false);
    }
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
                <span className="font-semibold text-sm">AgriBot Assistant</span>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="hover:bg-white/20 p-1 rounded-full transition cursor-pointer"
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
                      ? "bg-emerald-600 text-white rounded-tr-none shadow-md" 
                      : "bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-100 rounded-tl-none border border-gray-200 dark:border-gray-700 shadow-sm"
                  }`}>
                    {m.sender === "bot" ? <Bot className="w-3.5 h-3.5 mt-0.5 text-emerald-600 shrink-0" /> : <User className="w-3.5 h-3.5 mt-0.5 text-white shrink-0" />}
                    <span className="whitespace-pre-wrap leading-relaxed">{m.text}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Input Bar */}
            <div className="p-2 bg-gray-50 dark:bg-gray-955 border-t border-gray-200 dark:border-gray-800 flex gap-1">
              <input
                type="text"
                placeholder={loading ? "AgriBot is typing..." : "Ask AgriBot..."}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSend()}
                disabled={loading}
                className="flex-1 bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded-lg px-2.5 py-1.5 text-xs text-gray-850 dark:text-gray-100 focus:outline-none focus:ring-1 focus:ring-emerald-500 disabled:opacity-50"
              />
              <button
                type="button"
                onClick={handleSend}
                disabled={loading}
                className="bg-emerald-600 hover:bg-emerald-700 text-white p-1.5 rounded-lg transition cursor-pointer disabled:opacity-50"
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
        <MessageSquare className="w-6 h-6 animate-pulse" />
        <span className="absolute right-full mr-2 hidden group-hover:inline bg-gray-900/90 text-white text-xs px-2 py-1 rounded whitespace-nowrap backdrop-blur-sm">
          Chat with AgriBot
        </span>
      </m.button>
    </div>
  );
}

export default AiChatbot;
