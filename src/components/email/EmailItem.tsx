import React from 'react';
import { Link } from 'react-router-dom';
import { EmailItemProps } from '../../types/Email';

export const EmailItem: React.FC<EmailItemProps> = ({ id, sender, subject, timeAgo }) => (
  <li className="p-3 hover:bg-gray-50 transition-colors">
    <Link to={`/emails/${id}`} className="block">
      <p className="font-bold">{sender}</p>
      <p className="text-sm text-gray-600">Objet: {subject}</p>
      <span className="text-xs text-gray-400">{timeAgo}</span>
    </Link>
  </li>
);
