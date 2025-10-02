import React, { useEffect, useRef, useState, ChangeEvent } from "react";
import { XIcon, SearchIcon, PlusIcon } from "lucide-react";
import { Utilisateur } from "../types/Utilisateur";
import { Discussion } from "../types/Discussion";
import { createDiscussion } from "../services/discussionService";
import api from "../services/axios";

interface AddChatModalProps {
  onClose: () => void;
  onSave: (discussion: Discussion) => void;
  currentUserId: number;
}

const AddChatModal: React.FC<AddChatModalProps> = ({ onClose, onSave, currentUserId }) => {
  const [search, setSearch] = useState("");
  const [selectedMembers, setSelectedMembers] = useState<number[]>([]);
  const [isDocumentChat, setIsDocumentChat] = useState(false);
  const [chatName, setChatName] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const [users, setUsers] = useState<Utilisateur[]>([]);
  const firstInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    firstInputRef.current?.focus();
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await api.get<Utilisateur[]>("/v1/users");
      setUsers(res.data);
    } catch (err) {
      console.error("Erreur lors du chargement des utilisateurs", err);
    }
  };

  const handleSelectMember = (id: number) => {
    setSelectedMembers((prev) =>
      prev.includes(id) ? prev.filter((m) => m !== id) : [...prev, id]
    );
  };

  const handleSubmit = async () => {
    const errorList: string[] = [];
    if (selectedMembers.length === 0) errorList.push("Au moins 1 membre");
    if (isDocumentChat && !file) errorList.push("Fichier requis");

    if (errorList.length > 0) {
      setErrors(errorList);
      return;
    }

    const titre = chatName.trim() || "Nouvelle discussion";
    const baseSurDocument = isDocumentChat;
    const participantIds = [...new Set([...selectedMembers, currentUserId])];

    console.log("📦 Payload envoyé à l'API:");
    console.log("Titre:", titre);
    console.log("baseSurDocument:", baseSurDocument);
    console.log("participantIds:", participantIds);
    console.log("Fichier joint:", file ? file.name : "Aucun");

    try {
      const response = await createDiscussion(titre, baseSurDocument, participantIds, file || undefined);
      onSave(response.data);
      onClose();
    } catch (error) {
      console.error("❌ Erreur création discussion:", error);
      setErrors(["Erreur serveur. Veuillez réessayer."]);
    }
  };

  const filteredUsers = users
    .filter((u) => u.id !== currentUserId)
    .filter((u) =>
      `${u.firstName} ${u.lastName}`.toLowerCase().includes(search.toLowerCase())
    );

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      setFile(e.target.files[0]);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black bg-opacity-40 flex items-center justify-center px-4 animate-fade-in">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-xl relative animate-scale-fade flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b">
          <h3 className="text-lg font-semibold text-gray-700">Nouvelle discussion</h3>
          <button onClick={onClose} type="button" className="text-gray-400 hover:text-gray-600 transition">
            <XIcon className="w-5 h-5" />
          </button>
        </div>

        {/* Search */}
        <div className="relative m-4">
          <input
            ref={firstInputRef}
            type="text"
            placeholder="Rechercher un nom..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-sm bg-gray-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-300"
          />
          <SearchIcon className="w-4 h-4 absolute left-3 top-2.5 text-gray-500" />
        </div>

        {/* User List */}
        <div className="flex-1 overflow-y-auto px-4">
          {filteredUsers.length > 0 ? (
            filteredUsers.map((user) => (
              <div
                key={user.id}
                onClick={() => handleSelectMember(user.id)}
                className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer transition ${
                  selectedMembers.includes(user.id)
                    ? "bg-blue-50 text-blue-700 font-semibold"
                    : "hover:bg-gray-100"
                }`}
              >
                <img
                  src={
                    user.imagePath
                      ? `${import.meta.env.VITE_API_URL || 'http://localhost:8081'}/api/v1/users/images/${user.imagePath}`
                      : "/default-avatar.png"
                  }
                  alt={`${user.firstName} ${user.lastName}`}
                  className="w-10 h-10 rounded-full object-cover bg-gray-200"
                />
                <div className="flex-1 text-sm">
                  {user.firstName} {user.lastName}
                </div>
                {selectedMembers.includes(user.id) && (
                  <PlusIcon className="w-5 h-5 text-blue-500" />
                )}
              </div>
            ))
          ) : (
            <div className="text-sm text-center text-gray-400 py-6">Aucun utilisateur trouvé</div>
          )}
        </div>

        {/* Bottom Actions */}
        <div className="p-4 border-t space-y-3">
          <input
            type="text"
            placeholder="Nom du chat (optionnel)"
            value={chatName}
            onChange={(e) => setChatName(e.target.value)}
            className="w-full border rounded-md pl-4 pr-4 py-2 text-sm focus:outline-none"
          />

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={isDocumentChat}
              onChange={(e) => setIsDocumentChat(e.target.checked)}
              className="rounded"
            />
            <span className="text-sm text-gray-700">Chat basé sur un document</span>
          </div>

          {isDocumentChat && (
            <input
              type="file"
              accept="application/pdf,image/*"
              onChange={handleFileChange}
              className="w-full text-sm text-gray-500"
            />
          )}

          {errors.length > 0 && (
            <div className="bg-red-100 text-red-700 p-2 rounded text-xs">
              Remplir : {errors.join(", ")}
            </div>
          )}

          <button
            onClick={handleSubmit}
            type="button"
            className="w-full bg-blue-900 hover:bg-blue-800 text-white py-2 rounded-md font-semibold text-sm transition"
          >
            Créer le chat
          </button>
        </div>
      </div>
    </div>
  );
};

export default AddChatModal;
