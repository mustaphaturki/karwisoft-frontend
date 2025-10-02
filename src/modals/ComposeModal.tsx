

import React, { useState } from "react";
import api from "../services/axios";


interface Props {
  onClose: () => void;
  initialRecipient?: string;
  initialSubject?: string;
  initialContent?: string;
  recipientSuggestions?: string[];
}

const ComposeModal: React.FC<Props> = ({
  onClose,
  initialRecipient = "",
  initialSubject = "",
  initialContent = "",
  recipientSuggestions = [],
}) => {
  const [recipient, setRecipient] = useState(initialRecipient);
  const [subject, setSubject] = useState(initialSubject);
  const [content, setContent] = useState(initialContent);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const filteredSuggestions = recipientSuggestions.filter(
    (s) => s.toLowerCase().includes(recipient.toLowerCase()) && s !== recipient
  ).slice(0, 5);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    setError(null);
    setSuccess(false);
    try {
      await api.post("/v1/emails/send", { recipient, subject, content });
      setRecipient("");
      setSubject("");
      setContent("");
      setSuccess(true);
      setTimeout(() => setSuccess(false), 2000);
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.message || err.message);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-50">
      <div className="w-[600px] bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 bg-blue-900 border-b">
          <span className="text-sm font-semibold text-white">Nouveau Email</span>
          <button
            onClick={onClose}
            className="text-white hover:text-white text-xl font-bold"
          >
            ×
          </button>
        </div>

        {/* Form */}
        <form className="flex flex-col space-y-3 px-5 py-4 text-sm" onSubmit={handleSubmit}>
          <div className="relative">
            <input
              type="email"
              placeholder="Destinataire"
              value={recipient}
              onChange={(e) => {
                setRecipient(e.target.value);
                setShowSuggestions(true);
              }}
              onFocus={() => setShowSuggestions(true)}
              onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
              required
              className="w-full bg-gray-50 border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500"
              autoComplete="off"
            />
            {showSuggestions && filteredSuggestions.length > 0 && (
              <ul className="absolute left-0 right-0 bg-white border border-gray-200 rounded shadow z-10 mt-1 max-h-40 overflow-y-auto">
                {filteredSuggestions.map((s, idx) => (
                  <li
                    key={s}
                    className="px-3 py-2 cursor-pointer hover:bg-blue-100"
                    onMouseDown={() => {
                      setRecipient(s);
                      setShowSuggestions(false);
                    }}
                  >
                    {s}
                  </li>
                ))}
              </ul>
            )}
          </div>
          <input
            type="text"
            placeholder="Objet"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            required
            className="w-full bg-gray-50 border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
          <textarea
            placeholder="Écrivez votre message..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            required
            rows={10}
            className="w-full bg-gray-50 border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 resize-none"
          ></textarea>

          {/* Bouton Envoyer */}
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={sending}
              className="bg-blue-900 hover:bg-blue-700 text-white px-6 py-2 rounded-md font-semibold shadow-sm transition"
            >
              {sending ? "Envoi..." : "Envoyer"}
            </button>
          </div>
          {error && <div className="text-red-500 mt-2">{error}</div>}
          {success && <div className="text-green-500 mt-2">Email envoyé !</div>}
        </form>
      </div>
    </div>
  );
};

export default ComposeModal;
