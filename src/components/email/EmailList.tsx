import React from 'react';
import { Email } from '../../types/Email';
import { FiStar, FiPaperclip, FiClock } from 'react-icons/fi';
import { Link } from 'react-router-dom';

const EmailList: React.FC<{ emails: Email[] }> = ({ emails }) => {
  return (
    <div className="px-6 py-6 space-y-3">
      {emails.map((email) => {
        let to = `/emails/inbox/${email.id}`;
        if (email.isSent) to = `/emails/sent/${email.id}`;
        else if (email.isSpam) to = `/emails/spam/${email.id}`;
        return (
          <Link to={to} key={email.id}>
            <div
              className={`group px-5 py-4 rounded-xl transition-all duration-300 cursor-pointer 
                ${email.unread 
                  ? 'bg-blue-50 border-l-4 border-blue-500' 
                  : 'bg-gray-50 hover:bg-gray-100'}
              `}
            >
              <div className="flex items-start gap-4">
                {/* Avatar */}
                <div className="flex-shrink-0 mt-1">
                  <div className="h-8 w-8 rounded-full bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center text-white text-xs font-semibold">
                    {email.sender.charAt(0)}
                  </div>
                </div>

                {/* Contenu email */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-medium text-gray-800">{email.sender}</h3>
                      {email.important && (
                        <FiStar className="text-yellow-400 fill-current" size={14} />
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      {email.hasAttachment && (
                        <FiPaperclip className="text-gray-400" size={14} />
                      )}
                      <span className="text-xs text-gray-500 flex items-center">
                        <FiClock className="mr-1" size={12} />
                        {email.timeAgo}
                      </span>
                    </div>
                  </div>

                  <p className="mt-1 text-sm text-gray-700">{email.subject}</p>
                  <p className="mt-0.5 text-xs text-gray-500 line-clamp-2">{email.excerpt}</p>
                </div>
              </div>
            </div>
          </Link>
        );
      })}
    </div>
  );
};

export default EmailList;
