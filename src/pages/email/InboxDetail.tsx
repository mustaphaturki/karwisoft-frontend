import React, { useEffect, useState } from 'react';
import ComposeModal from '../../modals/ComposeModal';
import useRecipientSuggestions from '../../hooks/useRecipientSuggestions';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../services/axios';

const mapToEmail = (backendEmail: any) => ({
  id: backendEmail.id?.toString() || '',
  sender: backendEmail.sender || '',
  recipient: backendEmail.recipient || '',
  subject: backendEmail.subject || '(Sans objet)',
  content: backendEmail.content || '',
  receivedAt: backendEmail.receivedAt || backendEmail.sentAt || backendEmail.createdAt || '',
});

const InboxDetail: React.FC = () => {
  const { suggestions: recipientSuggestions } = useRecipientSuggestions();
  const [isReplyOpen, setIsReplyOpen] = useState(false);
  const [isForwardOpen, setIsForwardOpen] = useState(false);
  const { id } = useParams();
  const navigate = useNavigate();
  const [email, setEmail] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Helper to extract email address from 'Name <email@domain.com>' or just 'email@domain.com'
  function extractEmail(sender: string): string {
    const match = sender.match(/<([^>]+)>/);
    return match ? match[1] : sender;
  }

  useEffect(() => {
    const fetchEmail = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await api.get(`/v1/emails/inbox/${id}`);
        setEmail(mapToEmail(res.data));
        // Mark as read if not already
        if (res.data && res.data.read === false) {
          try {
            await api.post(`/v1/emails/${id}/read`);
          } catch (err) {
            // Optionally handle error
            console.warn('Failed to mark as read', err);
          }
        }
      } catch (e: any) {
        setError(e.response?.data?.message || 'Erreur lors du chargement');
      } finally {
        setLoading(false);
      }
    };
    fetchEmail();
  }, [id]);

  return (
    <div className="flex flex-col h-screen w-screen bg-gray-100">
      <div className="flex flex-1 pt-[80px] overflow-hidden">
        <main className="flex-1 p-8 overflow-y-auto ml-5">
          {/* Retour button */}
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
            {loading && <div className="text-gray-500">Chargement...</div>}
            {error && <div className="text-red-600">{error}</div>}
            {!loading && !error && !email && (
              <div className="text-gray-500 text-center py-10">Email introuvable.</div>
            )}
            {email && (
              <>
                <h1 className="text-3xl font-extrabold mb-2">{email.subject}</h1>
                <div className="flex items-center text-gray-500 text-sm mb-6">
                  <span className="font-medium text-gray-700 mr-1">De :</span>
                  <span className="mr-3">{email.sender}</span>
                  <span className="mx-2">•</span>
                  <span>{email.receivedAt ? new Date(email.receivedAt).toLocaleString() : ''}</span>
                </div>
                <hr className="border-gray-200 mb-6" />
                <div className="prose prose-lg">
                  {email.content.split('\n').map((line: string, idx: number) => (
                    <p key={idx}>{line}</p>
                  ))}
                </div>
                <div className="mt-8 flex space-x-4">
                  <button
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                    onClick={() => setIsReplyOpen(true)}
                  >
                    Répondre
                  </button>
                  <button
                    className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition"
                    onClick={() => setIsForwardOpen(true)}
                  >
                    Transférer
                  </button>
                </div>
                {/* Reply using ComposeModal */}
                {isReplyOpen && (
                  <ComposeModal
                    onClose={() => setIsReplyOpen(false)}
                    initialRecipient={extractEmail(email.sender)}
                    initialSubject={`Re: ${email.subject}`}
                    initialContent={`\n\n--- Message original ---\n${email.content}`}
                    recipientSuggestions={recipientSuggestions}
                  />
                )}
                {/* Forward using ComposeModal */}
                {isForwardOpen && (
                  <ComposeModal
                    onClose={() => setIsForwardOpen(false)}
                    initialRecipient={''}
                    initialSubject={`Fwd: ${email.subject}`}
                    initialContent={`\n\n--- Message transféré ---\nDe: ${email.sender}\nDate: ${email.receivedAt ? new Date(email.receivedAt).toLocaleString() : ''}\n\n${email.content}`}
                    recipientSuggestions={recipientSuggestions}
                  />
                )}
              </>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default InboxDetail;
