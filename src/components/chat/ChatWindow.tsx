import React, { useEffect, useState, ChangeEvent, useRef } from 'react';
import ChatHeader from './ChatHeader';
import ChatMessages from './ChatMessages';
import ChatInput from './ChatInput';
import { Message } from '../../types/Message';
import { Discussion } from '../../types/Discussion';
import { Utilisateur } from '../../types/Utilisateur';

interface ChatWindowProps {
  discussionId: string;
  discussions: Discussion[];
  messagesByDiscussion: Record<string, Message[]>;
  setMessagesByDiscussion: React.Dispatch<React.SetStateAction<Record<string, Message[]>>>;
  updateDiscussionDocument: (discussionId: string, file: File) => Promise<Discussion | void>;
  currentUser: Utilisateur;
}

const ChatWindow: React.FC<ChatWindowProps> = ({
  discussionId,
  discussions,
  messagesByDiscussion,
  setMessagesByDiscussion,
  updateDiscussionDocument,
  currentUser,
}) => {
  const discussion = discussions.find(d => d.id.toString() === discussionId);
  const [messages, setMessages] = useState<Message[]>([]);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (discussionId) {
      setMessages(messagesByDiscussion[discussionId] || []);
    }
  }, [discussionId, messagesByDiscussion]);

  const handleSend = (text: string, file?: File) => {
    if (!discussionId || !discussion) return;

    const newMessage: Message = {
      id: Date.now(),
      contenu: text,
      dateEnvoi: new Date().toISOString(),
      fichierJoint: file ? URL.createObjectURL(file) : undefined,
      expediteur: currentUser,
      discussion: {
        id: discussion.id,
        titre: discussion.titre,
        baseSurDocument: discussion.baseSurDocument,
      },
    };

    setMessagesByDiscussion(prev => ({
      ...prev,
      [discussionId]: [...(prev[discussionId] || []), newMessage],
    }));
  };

  const handleImportDocument = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && discussion) {
      setUploading(true);
      try {
        const updated = await updateDiscussionDocument(discussionId, file);
        if (updated) {
          // Optionnel : Tu peux gérer la mise à jour dans le parent via props
          // Ici on ne met pas à jour discussions localement car ce n’est pas passé en setter
        }
      } catch (err) {
        console.error("Erreur lors de l'import du document", err);
      } finally {
        setUploading(false);
      }
    }
  };

  if (!discussion) {
    return (
      <div className="flex h-full items-center justify-center text-gray-500">
        Discussion introuvable.
      </div>
    );
  }

  const headerAvatars = discussion.participants
    .filter(p => p.imagePath)
    .map(p => p.imagePath!);

  return (
    <div className="flex flex-col h-full bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
      <ChatHeader
        name={discussion.titre}
        avatars={headerAvatars}
      />

      {discussion.baseSurDocument && (
        <div className="flex gap-4 p-4 bg-gray-50 border-b items-center">
          {discussion.documentPath ? (
            <a
              href={discussion.documentPath}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 h-10 flex items-center justify-center bg-blue-900 text-white rounded-md hover:bg-blue-700 transition-colors text-sm font-medium"
            >
              Ouvrir le document
            </a>
          ) : (
            <span className="text-sm text-gray-500 flex-1 text-center">
              Aucun document encore importé
            </span>
          )}
          <button
            disabled={uploading}
            onClick={() => fileInputRef.current?.click()}
            className={`flex-1 h-10 flex items-center justify-center rounded-md text-white text-sm font-medium transition ${
              uploading ? 'bg-gray-400' : 'bg-green-600 hover:bg-green-700'
            }`}
          >
            {uploading ? 'Importation...' : 'Importer document'}
          </button>
          <input
            type="file"
            accept="application/pdf,image/*"
            ref={fileInputRef}
            className="hidden"
            onChange={handleImportDocument}
          />
        </div>
      )}

      <div className="flex-1 overflow-y-auto">
        <ChatMessages messages={messages} />
      </div>

      <ChatInput onSend={handleSend} />
    </div>
  );
};

export default ChatWindow;
