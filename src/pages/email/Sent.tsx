// src/pages/email/Sent.tsx
import React, { useState, useEffect, useMemo, useRef } from 'react';
import EmailList from '../../components/email/EmailList';
import { Email } from '../../types/Email';
import Pagination from '../../components/common/Pagination';
import { FiSearch } from 'react-icons/fi';
import api from '../../services/axios';

// Map backend email to UI Email type
import { useAuth } from '../../context/AuthContext';

const mapToEmail = (backendEmail: any, userEmail: string): Email => {
  console.log('Mapping email:', { sender: backendEmail.sender, userEmail });
  // All emails from /v1/emails/sent are sent by the current user
  return {
    id: backendEmail.id?.toString() || crypto.randomUUID(),
    sender: backendEmail.sender || 'Moi',
    subject: backendEmail.subject || '(Sans objet)',
    timeAgo: new Date(backendEmail.sentAt || backendEmail.createdAt || Date.now()).toLocaleString(),
    excerpt: (backendEmail.content || '').slice(0, 120),
    unread: backendEmail.read === false ? true : false,
    isSent: true,
  };
};

const Sent: React.FC = () => {
  const { user } = useAuth();
  const [emails, setEmails] = useState<Email[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [search, setSearch] = useState('');
  const itemsPerPage = 8;


  // Debounce search
  const debounceTimeout = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const fetchEmails = async () => {
      setLoading(true);
      setError(null);
      try {
        let res;
        if (search.trim()) {
          res = await api.get('/v1/emails/search', { params: { query: search } });
        } else {
          res = await api.get('/v1/emails/sent');
        }
        let filtered = Array.isArray(res.data) ? res.data : [];
        if (search.trim() && user?.email) {
          filtered = filtered.filter((e: any) => e.sender === user.email);
        }
        const list = user?.email
          ? filtered.map((e: any) => mapToEmail(e, user.email))
          : [];
        setEmails(list);
        setCurrentPage(1);
      } catch (e: any) {
        setError(e.response?.data?.message || 'Erreur lors du chargement');
      } finally {
        setLoading(false);
      }
    };

    if (debounceTimeout.current) clearTimeout(debounceTimeout.current);
    debounceTimeout.current = setTimeout(fetchEmails, 400);
    return () => {
      if (debounceTimeout.current) clearTimeout(debounceTimeout.current);
    };
  }, [user, search]);

  const paginatedEmails = useMemo(() => {
    return emails.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
  }, [emails, currentPage]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-100 to-blue-100">
      <div className="max-w-7xl mx-auto bg-white rounded-t-2xl shadow-none overflow-hidden">
        {/* Header */}
        <div className="px-6 py-5 bg-gradient-to-r from-blue-900 to-blue-900">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-white tracking-tight">
              Messages envoyés
              <span className="ml-3 text-blue-200 text-sm font-normal">
                {loading ? '...' : `${emails.length} messages`}
              </span>
            </h2>
            <div className="relative w-80">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <FiSearch className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                value={search}
                onChange={e => { setSearch(e.target.value); setCurrentPage(1); }}
                placeholder="Rechercher dans les emails..."
                className="w-full pl-10 pr-4 py-2 rounded-lg border-0 bg-white/90 backdrop-blur-sm focus:ring-2 focus:ring-white focus:bg-white transition-all shadow"
              />
            </div>
          </div>
        </div>

        {error && <div className="px-6 py-4 text-red-600">{error}</div>}
        {loading && !emails.length && <div className="px-6 py-4 text-gray-500">Chargement...</div>}
        {!loading && !emails.length && !error && (
          <div className="px-6 py-10 text-center text-gray-500">Aucun email envoyé.</div>
        )}

        {!!emails.length && <EmailList emails={paginatedEmails} />}

        {!!emails.length && (
          <Pagination
            totalItems={emails.length}
            itemsPerPage={itemsPerPage}
            currentPage={currentPage}
            setCurrentPage={setCurrentPage}
          />
        )}
      </div>
    </div>
  );
};

export default Sent;
