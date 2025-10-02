import React from 'react';
import { Message } from '../../types/Message';

interface ChatMessagesProps {
  messages: Message[];
}

const ChatMessages: React.FC<ChatMessagesProps> = ({ messages }) => {
  return (
    <div className="flex-1 overflow-y-auto bg-gray-50 p-4 space-y-3">
      {messages.map((msg) => {
        const isUser = msg.expediteur?.id === 1; // Assumons que l'utilisateur actuel a l'ID 1

        return (
          <div key={msg.id} className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
            {!isUser && msg.expediteur?.imagePath && (
              <img
                src={msg.expediteur.imagePath}
                alt={`${msg.expediteur.firstName} ${msg.expediteur.lastName}`}
                className="w-8 h-8 rounded-full mr-2 self-end object-cover"
              />
            )}
            <div
              className={`max-w-[75%] px-4 py-2 rounded-xl shadow-sm text-sm ${
                isUser ? 'bg-blue-100 text-blue-900 ml-auto' : 'bg-gray-200 text-gray-700'
              }`}
            >
              {msg.contenu && <div>{msg.contenu}</div>}

              {msg.fichierJoint && (
                <div className="mt-2">
                  <a
                    href={msg.fichierJoint}
                    download
                    className="text-blue-900 underline text-sm"
                  >
                    📎 Fichier joint
                  </a>
                </div>
              )}

              <div className="text-[11px] text-gray-500 text-right mt-1">{msg.dateEnvoi}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default ChatMessages;
