import React from 'react';

interface ChatHeaderProps {
  name: string;
  avatars: string[]; // List of avatar URLs
}

const ChatHeader: React.FC<ChatHeaderProps> = ({ name, avatars }) => {
  const isGroup = avatars.length > 1;

  return (
    <header className="flex items-center justify-between gap-3 p-4 bg-white border-b border-gray-200">
      {/* Avatar Section */}
      <div className="flex items-center gap-3">
        {isGroup ? (
          <div className="flex -space-x-3">
            {avatars.slice(0, 2).map((avatar, idx) =>
              avatar ? (
                <img
                  key={idx}
                  src={avatar}
                  alt="member avatar"
                  className="w-8 h-8 rounded-full border-2 border-white object-cover"
                />
              ) : (
                <div
                  key={idx}
                  className="w-8 h-8 rounded-full bg-gray-300 border-2 border-white flex items-center justify-center text-xs text-gray-600"
                >
                  ?
                </div>
              )
            )}
            {avatars.length > 2 && (
              <div className="w-8 h-8 rounded-full bg-gray-300 border-2 border-white flex items-center justify-center text-xs text-gray-700">
                +{avatars.length - 2}
              </div>
            )}
          </div>
        ) : (
          avatars[0] ? (
            <img
              src={avatars[0]}
              alt={name}
              className="w-10 h-10 rounded-full object-cover"
            />
          ) : (
            <div className="w-10 h-10 bg-gray-300 flex items-center justify-center rounded-full text-gray-600 text-sm">
              ?
            </div>
          )
        )}
        <div className="text-base font-semibold text-gray-800">{name}</div>
      </div>
    </header>
  );
};

export default ChatHeader;
