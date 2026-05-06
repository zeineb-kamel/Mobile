export interface Message {
  _id: string;
  conversation_id: string;
  sender_id: string;
  sender_name?: string;
  receiver_id: string;
  content: string;
  read: boolean;
  created_at: string;
}

export interface Conversation {
  _id?: string;
  user: { _id: string; full_name: string; [key: string]: any };
  last_message?: { content: string; created_at: string; sender_id: string; receiver_id: string };
  unread_count?: number;
}
