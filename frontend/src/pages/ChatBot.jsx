
import React, { useState } from "react";
import API from "../service/API";

function ChatBot() {
  const [sessionId] = useState(() => {
    let id = localStorage.getItem("shopcartChatSession");

    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem("shopcartChatSession", id);
    }

    return id;
  });

  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content: "Hello! Welcome to ShopCart. How can I help you today?"
    }
  ]);

  const [loading, setLoading] = useState(false);

  const sendMessage = async (e) => {
    e.preventDefault();

    if (!message.trim() || loading) return;

    const userMessage = message.trim();

    setMessages((prev) => [
      ...prev,
      { role: "user", content: userMessage }
    ]);

    setMessage("");
    setLoading(true);

    try {
      const response = await API.post("/chatbot", {
        message: userMessage,
        sessionId
      });

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: response.data.reply
        }
      ]);

    } catch (error) {
      console.error("Chatbot error:", error);

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "Sorry! AI assistant is temporarily unavailable. Please try again."
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-4 flex items-center justify-center">

      <div className="w-full max-w-2xl bg-white rounded-2xl shadow-xl overflow-hidden">

        {/* Header */}
        <div className="bg-indigo-600 text-white p-5">
          <h2 className="text-2xl font-bold">
            ShopCart AI Assistant
          </h2>
          <p className="text-sm text-indigo-100">
            Your personal shopping assistant
          </p>
        </div>

        {/* Messages */}
        <div className="h-[450px] overflow-y-auto p-5 space-y-4">

          {messages.map((msg, index) => (
            <div
              key={index}
              className={`flex ${
                msg.role === "user"
                  ? "justify-end"
                  : "justify-start"
              }`}
            >
              <div
                className={`max-w-[80%] p-3 rounded-xl ${
                  msg.role === "user"
                    ? "bg-indigo-600 text-white"
                    : "bg-gray-200 text-gray-800"
                }`}
              >
                {msg.content}
              </div>
            </div>
          ))}

          {loading && (
            <p className="text-gray-500 text-sm">
              AI is typing...
            </p>
          )}

        </div>

        {/* Input */}
        <form
          onSubmit={sendMessage}
          className="flex gap-2 p-4 border-t"
        >
          <input
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Ask me anything..."
            className="flex-1 border rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500"
          />

          <button
            type="submit"
            disabled={loading || !message.trim()}
            className="bg-indigo-600 text-white px-6 rounded-lg hover:bg-indigo-700 disabled:opacity-50"
          >
            Send
          </button>
        </form>

      </div>
    </div>
  );
}

export default ChatBot;
