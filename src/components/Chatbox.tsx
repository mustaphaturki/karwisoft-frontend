import React, { useState } from "react";
import { motion } from "framer-motion";
import { AiOutlineSend } from "react-icons/ai";

interface ChatBoxProps {
  apiUrl: string;
}

const ChatBox: React.FC<ChatBoxProps> = ({ apiUrl }) => {
  const [message, setMessage] = useState("");
  const [chatHistory, setChatHistory] = useState<{ type: "user" | "bot"; content: string }[]>([]);

  const sendMessage = async () => {
    if (!message.trim()) return;

    setChatHistory((prev) => [...prev, { type: "user", content: message }]);
    setMessage("");

    try {
      const response = await fetch(apiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message }),
      });

      const data = await response.json();
      setChatHistory((prev) => [...prev, { type: "bot", content: data.response }]);
    } catch (error) {
      console.error("Erreur lors de l'envoi du message:", error);
      setChatHistory((prev) => [...prev, { type: "bot", content: "Désolé, une erreur s'est produite." }]);
    }
  };

  return (
    <motion.div className="flex flex-col bg-white p-6 rounded-lg shadow-lg transition-all duration-300 flex-1">
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {chatHistory.map((msg, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className={`p-3 rounded-lg shadow block ${
              msg.type === "user" ? "bg-gray-200 text-black self-end" : " text-black self-start"
            }`}
          >
            {msg.content}
          </motion.div>
        ))}
      </div>

      <div className="p-4 border-t flex items-center space-x-2">
        <input
          type="text"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="flex-1 p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 mr-[3px]"
          placeholder="Commencez la redaction ....................... "
        />
        <button
          onClick={sendMessage}
          className="bg-purple-500 text-purple-800 p-3 rounded-full hover:bg-purple-600 focus:ring-2 focus:ring-purple-400"
        >
          <AiOutlineSend size={24} />
        </button>
      </div>
    </motion.div>
  );
};

export default ChatBox;
