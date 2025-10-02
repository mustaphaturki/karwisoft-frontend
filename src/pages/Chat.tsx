import React, { useState, useEffect } from 'react';
import Topbar from '../components/Topbar';
import ChatSidebar from '../components/chat/ChatSidebar';
import ChatWindow from '../components/chat/ChatWindow';
import { FiMenu } from 'react-icons/fi';
import AddChatModal from '../modals/AddChatModal';
import { Discussion } from '../types/Discussion';
import { Message } from '../types/Message';
import { getMyDiscussions } from '../services/discussionService';

import { Utilisateur } from '../types/Utilisateur';
import { getCurrentUser } from '../services/userService'; // à créer si pas encore fait
import api from '../services/axios';

const ChatPage: React.FC = () => {
  const [selectedDiscussion, setSelectedDiscussion] = useState<string | null>(null);
  const [isChatSidebarOpen, setIsChatSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [discussions, setDiscussions] = useState<Discussion[]>([]);
  const [currentUser, setCurrentUser] = useState<Utilisateur | null>(null);
  const [messagesByDiscussion, setMessagesByDiscussion] = useState<Record<string, Message[]>>({});

  useEffect(() => {
  const fetchUser = async () => {
    try {
      const res = await getCurrentUser(); // API GET /v1/users/me
      setCurrentUser(res.data);
    } catch (err) {
      console.error("Erreur récupération utilisateur connecté", err);
    }
  };
  fetchUser();
}, []);

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      if (!mobile) setIsChatSidebarOpen(true);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (isMobile && selectedDiscussion) setIsChatSidebarOpen(false);
  }, [isMobile, selectedDiscussion]);

  useEffect(() => {
    const fetchDiscussions = async () => {
      const res = await getMyDiscussions();
      setDiscussions(res.data);
    };
    fetchDiscussions();
  }, []);

  const toggleChatSidebar = () => setIsChatSidebarOpen(v => !v);



  return (
    <div className="h-screen flex flex-col bg-gray-100 text-gray-900 overflow-hidden">
      <div className="fixed top-0 left-0 w-full z-50">
        <Topbar />
      </div>

      <div className="flex flex-1 pt-[80px] md:pt-[100px] overflow-hidden">
        {isMobile && (
          <button
            onClick={toggleChatSidebar}
            className={`fixed z-30 p-1.5 bg-white rounded-md shadow-sm border border-gray-200 transition-all ${isChatSidebarOpen ? 'left-[19rem] top-[85px]' : 'left-2 top-[85px]'}`}
          >
            <FiMenu size={16} className="text-gray-600" />
          </button>
        )}

        <div
          className={`fixed md:static z-20 w-72 h-full bg-white transition-all duration-200 ease-in-out ${isChatSidebarOpen ? 'left-0' : '-left-full'} md:left-0 md:mr-12`}
        >
          <ChatSidebar
            discussions={discussions}
            selectedDiscussion={selectedDiscussion}
            setSelectedDiscussion={setSelectedDiscussion}
            onAddDiscussion={() => setIsAddModalOpen(true)}
          />
        </div>

        <div className={`flex-1 h-full ${isChatSidebarOpen ? 'hidden md:flex' : 'flex'} justify-center`}>
          <div className={`h-full ${isMobile ? 'w-full' : 'w-6xl'} transition-all duration-200`}>
            {selectedDiscussion && currentUser  ? (
             <ChatWindow 
  discussionId={selectedDiscussion}
  discussions={discussions}
  messagesByDiscussion={messagesByDiscussion}
  setMessagesByDiscussion={setMessagesByDiscussion}
   currentUser={currentUser}
  updateDiscussionDocument={async (id, file) => {
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await api.put<Discussion>(`/discussions/${id}/document`, formData);
      setDiscussions(prev =>
        prev.map(d => d.id === res.data.id ? res.data : d)
      );
      return res.data;
    } catch (err) {
      console.error("Erreur mise à jour document :", err);
    }
  }}
/>

            ) : (
              <div className="flex items-center justify-center h-full bg-gray-50">
                <div className="text-center p-6 max-w-md">
                  <h2 className="text-xl font-semibold mb-2">Aucune discussion sélectionnée</h2>
                  <p className="text-gray-600">
                    {isMobile ? 'Ouvrez la barre latérale pour choisir une discussion' : 'Sélectionnez une discussion à gauche'}
                  </p>
                  {isMobile && (
                    <button
                      onClick={toggleChatSidebar}
                      className="mt-4 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-900"
                    >
                      Ouvrir la liste
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

  {isAddModalOpen && currentUser && (
  <AddChatModal
    onClose={() => setIsAddModalOpen(false)}
    onSave={(newDiscussion) => {
      setDiscussions((prev) => [newDiscussion, ...prev]);
      setSelectedDiscussion(newDiscussion.id.toString());
      setIsAddModalOpen(false);
    }}
    currentUserId={currentUser.id}
  />
)}
    </div>
  );
};

export default ChatPage;
