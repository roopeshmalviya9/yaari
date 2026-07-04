export type MessageStatus = 'sending' | 'sent' | 'delivered' | 'read';
export type MessageSender = 'user' | 'friend';

export interface Message {
  id: string;
  friendId: string;
  text: string;
  timestamp: number;
  sender: MessageSender;
  status: MessageStatus;
  replyTo?: string;
}

export interface ChatSession {
  friendId: string;
  startedAt: number;
  endedAt: number | null;
  messageCount: number;
  hadCall: boolean;
}

export interface TypingIndicator {
  [friendId: string]: boolean;
}

export type CallType = 'audio' | 'video';
export type CallStatus = 'calling' | 'ringing' | 'connected' | 'ended';

export interface CallLog {
  id: string;
  friendId: string;
  callType: CallType;
  startTime: number;
  endTime: number;
  duration: number;
}
