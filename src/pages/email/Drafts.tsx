// src/pages/email/Drafts.tsx
import React, { useState } from 'react';
import EmailList from '../../components/email/EmailList';
import { Email } from '../../types/Email';
import Pagination from '../../components/common/Pagination';
import { FiSearch } from 'react-icons/fi';

const generateDraftEmails = (count: number): Email[] => {
  const subjects = [
    "Préparation dossier client", "Réponse partielle à Marie", "Brouillon de relance",
    "Note interne à finaliser", "Modèle d’email à revoir", "Communication à corriger",
    "Demande non terminée", "En attente de validation", "Mail incomplet", "Document brouillon"
  ];

  return Array.from({ length: count }, (_, i) => ({
    id: (i + 1).toString(),
    sender: "Vous",
    subject: subjects[Math.floor(Math.random() * subjects.length)],
    timeAgo: `Il y a ${Math.floor(Math.random() * 6) + 1} jours`,
    excerpt: "Ce message est enregistré comme brouillon. Vous pouvez le modifier avant envoi.",
    unread: false, // tous lus par défaut
  }));
};

const Drafts: React.FC = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;
  const mockEmails = generateDraftEmails(48);

  const paginatedEmails = mockEmails.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-100 to-blue-100">
      <div className="max-w-7xl mx-auto bg-white rounded-t-2xl shadow-none overflow-hidden">
        {/* Header */}
        <div className="px-6 py-5 bg-gradient-to-r from-blue-900 to-blue-900">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-white tracking-tight">
              Brouillons
              <span className="ml-3 text-blue-200 text-sm font-normal">
                {mockEmails.length} messages
              </span>
            </h2>
            <div className="relative w-80">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <FiSearch className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                placeholder="Rechercher dans les brouillons..."
                className="w-full pl-10 pr-4 py-2 rounded-lg border-0 bg-white/90 backdrop-blur-sm focus:ring-2 focus:ring-white focus:bg-white transition-all shadow"
              />
            </div>
          </div>
        </div>

        {/* Liste emails */}
        <EmailList emails={paginatedEmails} />

        {/* Pagination */}
        <Pagination
          totalItems={mockEmails.length}
          itemsPerPage={itemsPerPage}
          currentPage={currentPage}
          setCurrentPage={setCurrentPage}
        />
      </div>
    </div>
  );
};

export default Drafts;
