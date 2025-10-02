// src/pages/EmailDetailPage.tsx
import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Topbar from '../components/Topbar';
import { Email } from '../types/Email';

interface EmailDetail extends Email {
  body: string;
}

// Données d’exemple
const sampleEmails: Record<string, EmailDetail> = {
  '1': {
    id: '1',
    sender: 'Jean Dupont',
    subject: 'Mise à jour du projet',
    timeAgo: 'Il y a 2 heures',
    body: `Bonjour,

Voici le détail de la mise à jour du projet. N'hésite pas si tu as des questions !

Cordialement,
Jean.`,
  },
  '2': {
    id: '2',
    sender: 'Marie Curie',
    subject: 'Réunion de suivi',
    timeAgo: 'Il y a 4 heures',
    body: `Salut,

La réunion de suivi est confirmée demain à 10h dans la salle 3.

À bientôt,
Marie.`,
  },
};

const EmailDetailPage: React.FC = () => {
  const { emailId } = useParams<{ emailId: string }>();
  const navigate = useNavigate();
  const email = emailId ? sampleEmails[emailId] : undefined;

  if (!email) {
    return (
      <div className="flex flex-col h-screen w-screen bg-gray-100">
        <Topbar />
        <div className="flex-1 pt-[80px] flex items-center justify-center text-gray-500">
          Email introuvable.
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen w-screen bg-gray-100">
      {/* Topbar */}
      <div className="fixed top-0 left-0 w-full z-50">
        <Topbar />
      </div>

      <div className="flex flex-1 pt-[80px] overflow-hidden">
        
        {/* Main content pushed by ml-5 to match the others */}
        <main className="flex-1 p-8 overflow-y-auto ml-5">
          {/* Bouton Retour */}
          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center text-blue-600 hover:text-blue-800 mb-4"
          >
            <svg
              className="w-5 h-5 mr-2"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 19l-7-7 7-7"
              />
            </svg>
            Retour
          </button>

          {/* Message card */}
          <div className="bg-white rounded-2xl shadow-lg p-8">
            <h1 className="text-3xl font-extrabold mb-2">{email.subject}</h1>
            <div className="flex items-center text-gray-500 text-sm mb-6">
              <span className="font-medium text-gray-700 mr-1">De :</span>
              <span className="mr-3">{email.sender}</span>
              <span className="mx-2">•</span>
              <span>{email.timeAgo}</span>
            </div>

            <hr className="border-gray-200 mb-6" />

            <div className="prose prose-lg">
              {email.body.split('\n').map((line, idx) => (
                <p key={idx}>{line}</p>
              ))}
            </div>

            <div className="mt-8 flex space-x-4">
              <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">
                Répondre
              </button>
              <button className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition">
                Transférer
              </button>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default EmailDetailPage;
