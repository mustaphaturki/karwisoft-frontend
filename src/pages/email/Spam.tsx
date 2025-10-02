// src/pages/email/Spam.tsx

import React, { useState, useEffect, useMemo, useRef } from 'react';
import EmailList from '../../components/email/EmailList';
import { Email } from '../../types/Email';
import Pagination from '../../components/common/Pagination';
import { FiSearch } from 'react-icons/fi';
import api from '../../services/axios';


const Spam: React.FC = () => {
  const [emails, setEmails] = useState<Email[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [search, setSearch] = useState('');
  const itemsPerPage = 8;
  const debounceTimeout = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const fetchSpamEmails = async () => {
      setLoading(true);
      setError(null);
      try {
        let res;
        if (search.trim()) {
          res = await api.get('/v1/emails/search', { params: { query: search } });
        } else {
          res = await api.get('/v1/emails/spam');
        }
        let filtered = res.data || [];
        // Only keep emails in spam folders
        filtered = filtered.filter((e: any) => {
          const folder = (e.folder || '').toLowerCase();
          return folder.includes('spam') || folder.includes('indésir');
        });
        const mapped = filtered.map((e: any) => ({
          id: e.id,
          sender: e.sender,
          subject: e.subject,
          timeAgo: e.timeAgo || new Date(e.sentAt || e.receivedAt).toLocaleString(),
          excerpt: e.content ? e.content.substring(0, 80) + (e.content.length > 80 ? '...' : '') : '',
          unread: e.read === false || e.read === undefined,
          important: e.important || false,
          hasAttachment: e.hasAttachment || false,
          isSent: false,
          isSpam: true,
          folder: e.folder,
        }));
        setEmails(mapped);
        setCurrentPage(1);
      } catch (err: any) {
        setError('Erreur lors du chargement des spams.');
      } finally {
        setLoading(false);
      }
    };
    if (debounceTimeout.current) clearTimeout(debounceTimeout.current);
    debounceTimeout.current = setTimeout(fetchSpamEmails, 400);
    return () => {
      if (debounceTimeout.current) clearTimeout(debounceTimeout.current);
    };
  }, [search]);

  const unreadCount = emails.filter(email => email.unread).length;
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
              Courriers indésirables
              <span className="ml-3 text-blue-200 text-sm font-normal">
                {emails.length} messages
              </span>
              {unreadCount > 0 && (
                <span className="ml-2 text-yellow-300 text-sm font-semibold">
                  • {unreadCount} non lus
                </span>
              )}
            </h2>
            <div className="relative w-80">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <FiSearch className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                value={search}
                onChange={e => { setSearch(e.target.value); setCurrentPage(1); }}
                placeholder="Rechercher dans les spams..."
                className="w-full pl-10 pr-4 py-2 rounded-lg border-0 bg-white/90 backdrop-blur-sm focus:ring-2 focus:ring-white focus:bg-white transition-all shadow"
                disabled={loading}
              />
            </div>
          </div>
        </div>

        {/* Loading/Error */}
        {loading ? (
          <div className="p-8 text-center text-blue-700">Chargement des spams...</div>
        ) : error ? (
          <div className="p-8 text-center text-red-600">{error}</div>
        ) : (
          <>
            {/* Liste emails */}
            <EmailList emails={paginatedEmails} />

            {/* Pagination */}
            <Pagination
              totalItems={emails.length}
              itemsPerPage={itemsPerPage}
              currentPage={currentPage}
              setCurrentPage={setCurrentPage}
            />
          </>
        )}
      </div>
    </div>
  );
};

export default Spam;
