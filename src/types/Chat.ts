export interface Chat {
  id: string;
  name: string;
  avatar?: string;
  isDocument?: boolean;
  fileName?: string;
  fileUrl?: string;
  members: ChatMember[];

  lastMessage?: string;      // 🆕 Last message content
  lastTimestamp?: string;    // 🆕 Last message time
}

export interface ChatMember {
  id: string;
  name: string;
  avatar?: string;
}
