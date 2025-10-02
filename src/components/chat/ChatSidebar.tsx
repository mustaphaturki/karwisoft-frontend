import React, { useState } from 'react';
import { Search, Plus } from 'lucide-react';
import { Discussion } from '../../types/Discussion';

interface ChatSidebarProps {
  discussions: Discussion[];
  selectedDiscussion: string | null;
  setSelectedDiscussion: React.Dispatch<React.SetStateAction<string | null>>;
  onAddDiscussion: () => void;
}

const ChatSidebar: React.FC<ChatSidebarProps> = ({
  discussions,
  selectedDiscussion,
  setSelectedDiscussion,
  onAddDiscussion,
}) => {
  const [searchTerm, setSearchTerm] = useState('');

  const filtered = discussions.filter(d =>
    d.titre.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-gray-100 w-full md:w-80 h-[calc(100vh-80px)] md:h-[calc(100vh-100px)] flex flex-col overflow-hidden">
      <div className="p-4 border-b border-gray-200 flex items-center justify-between">
        <h2 className="text-xl font-semibold text-gray-700">Messages</h2>
        <button
          onClick={onAddDiscussion}
          className="p-1 text-gray-600 hover:text-blue-700"
          title="Add Discussion"
        >
          <Plus size={18} />
        </button>
      </div>

      <div className="relative p-4 pt-2">
        <input
          type="text"
          placeholder="Search discussions..."
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-2 text-sm bg-gray-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-300"
        />
        <Search className="w-4 h-4 absolute left-7 top-[1.4rem] text-gray-500" />
      </div>

      <div className="flex-1 overflow-y-auto px-2">
        {filtered.length > 0 ? (
          filtered.map(discussion => {
            const isActive = selectedDiscussion === discussion.id.toString();
            const isGroup = discussion.participants.length > 1;
            return (
              <div
                key={discussion.id}
                onClick={() => setSelectedDiscussion(discussion.id.toString())}
                className={`cursor-pointer px-4 py-3 transition-colors duration-200 flex items-center gap-3 rounded-lg ${
                  isActive
                    ? 'bg-blue-50 text-blue-800 font-semibold'
                    : 'hover:bg-gray-100 text-gray-600'
                }`}
              >
                <div className="relative w-10 h-10">
                  {isGroup ? (
                    <div className="flex -space-x-3">
                      {discussion.participants.slice(0, 2).map((p, i) => (
                        p.imagePath ? (
                          <img
                            key={i}
                            src={p.imagePath}
                            alt={p.lastName}
                            className="w-7 h-7 rounded-full border-2 border-white object-cover"
                          />
                        ) : (
                          <div
                            key={i}
                            className="w-7 h-7 rounded-full bg-gray-300 border-2 border-white flex items-center justify-center text-xs text-gray-600"
                          >
                            ?
                          </div>
                        )
                      ))}
                      {discussion.participants.length > 2 && (
                        <div className="w-7 h-7 rounded-full bg-gray-300 border-2 border-white flex items-center justify-center text-xs text-gray-700">
                          +{discussion.participants.length - 2}
                        </div>
                      )}
                    </div>
                  ) : discussion.participants[0]?.imagePath ? (
                    <img
                      src={discussion.participants[0].imagePath}
                      alt={discussion.titre}
                      className="w-10 h-10 rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-10 h-10 bg-gray-300 flex items-center justify-center rounded-full text-gray-600 text-sm">
                      ?
                    </div>
                  )}
                </div>

                <div className="flex-1">
                  <div className="flex justify-between items-center">
                    <div className="text-sm font-medium truncate">{discussion.titre}</div>
                  </div>
                  <div className="text-xs text-gray-500 truncate">Discussion</div>
                </div>
              </div>
            );
          })
        ) : (
          <div className="text-sm text-center text-gray-400 py-6">No results found</div>
        )}
      </div>
    </div>
  );
};

export default ChatSidebar;