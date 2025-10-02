import React, { useState } from 'react';

interface ReplyEmailModalProps {
  isOpen: boolean;
  onClose: () => void;
  recipient: string;
  subject: string;
  originalBody?: string;
  onSend: (recipient: string, subject: string, content: string) => void;
}

const ReplyEmailModal: React.FC<ReplyEmailModalProps> = ({
  isOpen,
  onClose,
  recipient,
  subject,
  originalBody = '',
  onSend,
}) => {
  const [content, setContent] = useState('');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-30">
      <div className="bg-white rounded-2xl shadow-lg p-8 w-full max-w-lg relative">
        <button
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
          onClick={onClose}
        >
          ✕
        </button>
        <h2 className="text-2xl font-bold mb-4">Répondre à l'email</h2>
        <div className="mb-2">
          <label className="block text-sm font-medium text-gray-700">Destinataire</label>
          <input
            type="email"
            className="w-full border rounded px-3 py-2 mt-1 bg-gray-100"
            value={recipient}
            disabled
          />
        </div>
        <div className="mb-2">
          <label className="block text-sm font-medium text-gray-700">Sujet</label>
          <input
            type="text"
            className="w-full border rounded px-3 py-2 mt-1 bg-gray-100"
            value={subject}
            disabled
          />
        </div>
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700">Message</label>
          <textarea
            className="w-full border rounded px-3 py-2 mt-1"
            rows={6}
            value={content}
            onChange={e => setContent(e.target.value)}
            placeholder="Votre réponse..."
          />
        </div>
        {originalBody && (
          <div className="mb-4 p-3 bg-gray-50 border rounded text-xs text-gray-500">
            <div className="mb-1 font-semibold">Message original :</div>
            <div style={{ whiteSpace: 'pre-line' }}>{originalBody}</div>
          </div>
        )}
        <div className="flex justify-end space-x-2">
          <button
            className="px-4 py-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300"
            onClick={onClose}
          >
            Annuler
          </button>
          <button
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            onClick={() => {
              onSend(recipient, subject, content);
              setContent('');
              onClose();
            }}
            disabled={!content.trim()}
          >
            Envoyer
          </button>
        </div>
      </div>
    </div>
  );
};

export default ReplyEmailModal;
