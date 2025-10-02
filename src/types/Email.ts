// src/types/email.ts

/** Représente un email dans la liste */
export interface Email {
  id: string;
  sender: string;
  subject: string;
  timeAgo: string;
  excerpt?: string;
  unread?: boolean;
  important?: boolean;
  hasAttachment?: boolean;
  isSent?: boolean;
  isSpam?: boolean;
  folder?: string;
}

export interface EmailItemProps extends Email {
}

/** Props pour EmailList */
export interface EmailListProps {
  emails: Email[];
}