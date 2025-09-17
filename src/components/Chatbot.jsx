// src/components/Chatbot.jsx
import React, { useState } from "react";
import axios from "axios";

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [chatLog, setChatLog] = useState([]); // to store multiple messages
  const [loading, setLoading] = useState(false);

  const toggleChat = () => setIsOpen(!isOpen);

  const handleSend = async () => {
    if (!message.trim()) return;

    // Add user message to chat log
    const userMessage = { sender: "user", text: message };
    setChatLog((prev) => [...prev, userMessage]);
    setMessage("");
    setLoading(true);

    try {
      const res = await axios.post(
        "https://ahmedibrahim1.pythonanywhere.com/api/chatbot",
        { message: userMessage.text },
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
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
        { sender: "bot", text: "Failed to get response. Try again." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-50">
  {/* Chat Icon */}
  {!isOpen && (
    <button
      onClick={toggleChat}
      className="w-16 h-16 rounded-full bg-primaryDark text-white dark:bg-sky-400 dark:text-gray-100 shadow-lg flex items-center justify-center hover:scale-105 transition"
      title="Chat with us"
    >
      💬
    </button>
  )}

  {/* Chat Window */}
  {isOpen && (
    <div className="card w-80 max-h-[500px] z-[200] flex flex-col shadow-xl">
      <div className="flex justify-between items-center mb-2">
        <h3 className="font-bold text-lg">Chatbot</h3>
        <button
          onClick={toggleChat}
          className="text-black dark:text-white font-bold"
        >
          ✖
        </button>
      </div>

      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto h-64 mb-2 p-2 bg-white/80 dark:bg-white/10 rounded-md space-y-2">
        {chatLog.map((msg, idx) => (
          <div
            key={idx}
            className={`p-2 rounded-xl max-w-[80%] break-words ${
              msg.sender === "user"
                ? "bg-sky-200 text-black self-end"
                : "bg-primaryDark text-white self-start"
            }`}
          >
            {msg.text}
          </div>
        ))}
        {loading && <div className="text-gray-500 dark:text-white italic">Typing...</div>}
      </div>

      {/* Input */}
      <input
        className="input mb-2 h-20 resize-none"
        placeholder="Type your message..."
        value={message}
        onChange={(e) => setMessage(e.target.value)}
      ></input>

      <button
        onClick={handleSend}
        className="btn"
        disabled={loading || !message.trim()}
      >
        {loading ? "Sending..." : "Send"}
      </button>
    </div>
  )}
</div>

  );
}
