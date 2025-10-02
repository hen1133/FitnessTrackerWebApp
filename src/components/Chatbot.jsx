import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [chatLog, setChatLog] = useState([]);
  const [loading, setLoading] = useState(false);
  const chatEndRef = useRef(null);

  const toggleChat = () => setIsOpen(!isOpen);

  const handleSend = async () => {
    if (!message.trim()) return;

    const userMessage = { sender: "user", text: message };
    setChatLog((prev) => [...prev, userMessage]);
    setMessage("");
    setLoading(true);

    try {
      const res = await axios.post(
        "https://ahmedibrahim1.pythonanywhere.com/api/chatbot",
        { message: userMessage.text },
        { headers: { "Content-Type": "application/json" } }
      );

      const botMessage = {
        sender: "bot",
        text: res.data?.message || "No response from bot.",
      };
      setChatLog((prev) => [...prev, botMessage]);
    } catch (err) {
      console.error(err);
      setChatLog((prev) => [
        ...prev,
        { sender: "bot", text: "⚠️ Failed to get response. Try again." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  // Auto-scroll to bottom when new messages come
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatLog, loading]);

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {/* Floating Chat Icon */}
      {!isOpen && (
        <button
          onClick={toggleChat}
          className="w-16 h-16 rounded-full bg-primaryDark text-white dark:bg-sky-400 shadow-lg flex items-center justify-center hover:scale-110 transition"
          title="Chat with us"
        >
          💬
        </button>
      )}

      {/* Animated Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="fixed inset-0 bg-black/30 flex justify-end items-end z-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="card w-[90%] sm:w-96 max-h-[75vh] flex flex-col bg-white dark:bg-primaryDark rounded-2xl shadow-xl m-4"
              initial={{ y: 100, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 100, opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              {/* Header */}
              <div className="flex justify-between items-center px-4 py-2 border-b border-gray-300 dark:border-gray-600">
                <h3 className="font-bold text-lg">Chatbot</h3>
                <button
                  onClick={toggleChat}
                  className="text-black dark:text-white font-bold"
                >
                  ✖
                </button>
              </div>

              {/* Chat Messages */}
              <div className="flex-1 overflow-y-auto p-3 space-y-2 bg-gray-50 dark:bg-white/10 rounded-md">
                {chatLog.map((msg, idx) => (
                  <motion.div
                    key={idx}
                    className={`flex items-end gap-2 max-w-[85%] ${
                      msg.sender === "user" ? "ml-auto flex-row-reverse" : ""
                    }`}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    {/* Icon */}
                    <div
                      className={`w-8 h-8 flex items-center justify-center rounded-full text-lg ${
                        msg.sender === "user"
                          ? "bg-sky-400 text-white"
                          : "bg-gray-700 text-white"
                      }`}
                    >
                      {msg.sender === "user" ? "👤" : "🤖"}
                    </div>

                    {/* Message bubble */}
                    <div
                      className={`p-2 px-3 rounded-xl shadow-sm break-words ${
                        msg.sender === "user"
                          ? "bg-sky-200 text-black"
                          : "bg-primaryDark text-white"
                      }`}
                    >
                      {msg.text}
                    </div>
                  </motion.div>
                ))}

                {/* Typing Indicator */}
                {loading && (
                  <motion.div
                    className="flex items-center gap-2 text-gray-500 dark:text-gray-200 italic"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                  >
                    <div className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-700 text-white">
                      🤖
                    </div>
                    <div className="flex space-x-1">
                      <span className="w-2 h-2 bg-gray-400 dark:bg-gray-200 rounded-full animate-bounce"></span>
                      <span className="w-2 h-2 bg-gray-400 dark:bg-gray-200 rounded-full animate-bounce delay-150"></span>
                      <span className="w-2 h-2 bg-gray-400 dark:bg-gray-200 rounded-full animate-bounce delay-300"></span>
                    </div>
                  </motion.div>
                )}

                <div ref={chatEndRef} />
              </div>

              {/* Input Area */}
              <div className="p-3 border-t border-gray-300 dark:border-gray-600 flex gap-2">
                <input
                  className="flex-1 border rounded-md px-3 py-2 text-sm dark:bg-gray-700 dark:text-white"
                  placeholder="Type your message..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSend()}
                />
                <button
                  onClick={handleSend}
                  disabled={loading || !message.trim()}
                  className="px-4 py-2 bg-primaryDark text-white rounded-md hover:opacity-90 transition disabled:opacity-50"
                >
                  ➤
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
