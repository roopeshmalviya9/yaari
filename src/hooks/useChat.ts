import { useState, useCallback, useRef, useEffect } from 'react';
import {
  Message,
  MessageStatus,
  CallLog,
  CallType,
  ChatSession,
  TypingIndicator,
} from '../types/chat';
import { Friend } from '../types/friend';
import { AppStorage } from '../storage/AsyncStorage';
import { NotificationService } from '../services/notifications/NotificationService';
import { MessagesRepository } from '../services/firebase/repositories/MessagesRepository';
import { CallLogsRepository } from '../services/firebase/repositories/CallLogsRepository';
import { SessionsRepository } from '../services/firebase/repositories/SessionsRepository';
import { AuthService } from '../services/auth/AuthService';
import { MOCK_REPLIES, DEFAULT_REPLIES } from '../constants/mockData';
import { config } from '../constants/config';
import { generateMessageId, generateCallId } from '../utils/idGenerator';

const STATUS_DELAYS = { sent: 300, delivered: 800, read: 1500 };

function daysSince(timestamp: number): number {
  return Math.floor((Date.now() - timestamp) / 86400000);
}

async function updateFriendLastContactDays(friendId: string): Promise<void> {
  const saved = await AppStorage.get<Friend[]>(config.storage.keys.friends);
  if (!saved) return;
  const updated = saved.map((f) =>
    f.id === friendId
      ? { ...f, lastContactDays: 0 }
      : f,
  );
  await AppStorage.set(config.storage.keys.friends, updated);
}

function generateReply(friendId: string): string {
  const replies = MOCK_REPLIES[friendId] || DEFAULT_REPLIES;
  return replies[Math.floor(Math.random() * replies.length)];
}

interface UseChatReturn {
  messages: Record<string, Message[]>;
  callLogs: CallLog[];
  sessions: Record<string, ChatSession>;
  typingFriends: TypingIndicator;
  getMessages: (friendId: string) => Message[];
  sendMessage: (friendId: string, text: string) => void;
  startCall: (friendId: string, callType: CallType) => CallLog;
  endCall: (callId: string) => void;
  endSession: (friend: Friend) => Promise<void>;
  clearMessages: (friendId: string) => void;
  clearAll: () => void;
}

export function useChat(): UseChatReturn {
  const [messages, setMessages] = useState<Record<string, Message[]>>({});
  const [callLogs, setCallLogs] = useState<CallLog[]>([]);
  const [sessions, setSessions] = useState<Record<string, ChatSession>>({});
  const [typingFriends, setTypingFriends] = useState<TypingIndicator>({});
  const sessionsRef = useRef<Record<string, ChatSession>>({});
  sessionsRef.current = sessions;
  const replyTimers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});
  const statusTimers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});
  const loaded = useRef(false);
  const currentUserId = useRef<string | null>(null);

  useEffect(() => {
    let mounted = true;
    let userId: string | null = null;

    async function load() {
      const session = await AuthService.restoreSession();
      userId = session?.id ?? null;
      currentUserId.current = userId;

      const [savedMessages, savedCallLogs, savedSessions] = await Promise.all([
        AppStorage.get<Record<string, Message[]>>(config.storage.keys.messages),
        AppStorage.get<CallLog[]>(config.storage.keys.callLogs),
        AppStorage.get<Record<string, ChatSession>>(config.storage.keys.chatSessions),
      ]);

      if (!mounted) return;

      if (savedMessages) setMessages(savedMessages);
      if (savedCallLogs) setCallLogs(savedCallLogs);
      if (savedSessions) setSessions(savedSessions);
      loaded.current = true;
    }

    load();
    return () => { mounted = false; };
  }, []);

  const getUserId = useCallback(async (): Promise<string | null> => {
    if (currentUserId.current) return currentUserId.current;
    const session = await AuthService.restoreSession();
    currentUserId.current = session?.id ?? null;
    return currentUserId.current;
  }, []);

  const persistMessages = useCallback((msgs: Record<string, Message[]>) => {
    if (loaded.current) {
      AppStorage.set(config.storage.keys.messages, msgs);
    }
  }, []);

  const persistCallLogs = useCallback((logs: CallLog[]) => {
    if (loaded.current) {
      AppStorage.set(config.storage.keys.callLogs, logs);
    }
  }, []);

  const persistSessions = useCallback((s: Record<string, ChatSession>) => {
    if (loaded.current) {
      AppStorage.set(config.storage.keys.chatSessions, s);
    }
  }, []);

  const getMessages = useCallback(
    (friendId: string): Message[] => messages[friendId] || [],
    [messages],
  );

  const syncMessageToFirestore = useCallback(
    async (msg: Message) => {
      const userId = await getUserId();
      if (userId && AuthService.isAvailable()) {
        try {
          await MessagesRepository.send(userId, msg);
        } catch {

        }
      }
    },
    [getUserId],
  );

  const syncCallLogToFirestore = useCallback(
    async (log: CallLog) => {
      const userId = await getUserId();
      if (userId && AuthService.isAvailable()) {
        try {
          await CallLogsRepository.create(userId, log);
        } catch {

        }
      }
    },
    [getUserId],
  );

  const syncSessionToFirestore = useCallback(
    async (session: ChatSession) => {
      const userId = await getUserId();
      if (userId && AuthService.isAvailable()) {
        try {
          await SessionsRepository.upsert(userId, session);
        } catch {

        }
      }
    },
    [getUserId],
  );

  const updateMessageStatus = useCallback(
    (friendId: string, messageId: string, status: MessageStatus) => {
      setMessages((prev) => {
        const msgs = prev[friendId];
        if (!msgs) return prev;
        const updated = {
          ...prev,
          [friendId]: msgs.map((m) =>
            m.id === messageId ? { ...m, status } : m,
          ),
        };
        persistMessages(updated);
        return updated;
      });
    },
    [persistMessages],
  );

  const sendMessage = useCallback(
    (friendId: string, text: string) => {
      const messageId = generateMessageId();
      const message: Message = {
        id: messageId,
        friendId,
        text,
        timestamp: Date.now(),
        sender: 'user',
        status: 'sending',
      };

      setMessages((prev) => {
        const updated = {
          ...prev,
          [friendId]: [...(prev[friendId] || []), message],
        };
        persistMessages(updated);
        return updated;
      });

      updateFriendLastContactDays(friendId);
      syncMessageToFirestore(message);

      Object.entries(STATUS_DELAYS).forEach(([status, delay]) => {
        statusTimers.current[`${messageId}-${status}`] = setTimeout(() => {
          updateMessageStatus(friendId, messageId, status as MessageStatus);
        }, delay);
      });

      if (replyTimers.current[friendId]) {
        clearTimeout(replyTimers.current[friendId]);
      }

      setTypingFriends((prev) => ({ ...prev, [friendId]: true }));

      replyTimers.current[friendId] = setTimeout(() => {
        setTypingFriends((prev) => ({ ...prev, [friendId]: false }));

        const replyText = generateReply(friendId);
        const reply: Message = {
          id: generateMessageId(),
          friendId,
          text: replyText,
          timestamp: Date.now(),
          sender: 'friend',
          status: 'read',
        };

        setMessages((prev) => {
          const updated = {
            ...prev,
            [friendId]: [...(prev[friendId] || []), reply],
          };
          persistMessages(updated);
          return updated;
        });

        syncMessageToFirestore(reply);
      }, 1500 + Math.random() * 1500);

      setSessions((prev) => {
        const updated = {
          ...prev,
          [friendId]: {
            friendId,
            startedAt: prev[friendId]?.startedAt || Date.now(),
            endedAt: null,
            messageCount: (prev[friendId]?.messageCount || 0) + 1,
            hadCall: prev[friendId]?.hadCall || false,
          },
        };
        persistSessions(updated);
        syncSessionToFirestore(updated[friendId]);
        return updated;
      });
    },
    [
      updateMessageStatus,
      persistMessages,
      persistSessions,
      syncMessageToFirestore,
      syncSessionToFirestore,
    ],
  );

  const startCall = useCallback(
    (friendId: string, callType: CallType): CallLog => {
      const call: CallLog = {
        id: generateCallId(),
        friendId,
        callType,
        startTime: Date.now(),
        endTime: 0,
        duration: 0,
      };

      setCallLogs((prev) => {
        const updated = [...prev, call];
        persistCallLogs(updated);
        return updated;
      });

      updateFriendLastContactDays(friendId);
      syncCallLogToFirestore(call);

      setSessions((prev) => {
        const updated = {
          ...prev,
          [friendId]: {
            friendId,
            startedAt: prev[friendId]?.startedAt || Date.now(),
            endedAt: null,
            messageCount: prev[friendId]?.messageCount || 0,
            hadCall: true,
          },
        };
        persistSessions(updated);
        syncSessionToFirestore(updated[friendId]);
        return updated;
      });

      return call;
    },
    [persistCallLogs, persistSessions, syncCallLogToFirestore, syncSessionToFirestore],
  );

  const endCall = useCallback(
    (callId: string) => {
      const now = Date.now();
      setCallLogs((prev) => {
        const updated = prev.map((c) => {
          if (c.id !== callId) return c;
          const duration = Math.floor((now - c.startTime) / 1000);
          return { ...c, endTime: now, duration };
        });

        const call = updated.find((c) => c.id === callId);
        if (call) {
          setSessions((prevSessions) => {
            const sUpdated = {
              ...prevSessions,
              [call.friendId]: {
                ...prevSessions[call.friendId],
                friendId: call.friendId,
                endedAt: now,
                hadCall: true,
              },
            };
            persistSessions(sUpdated);
            syncSessionToFirestore(sUpdated[call.friendId]);
            return sUpdated;
          });

          getUserId().then((userId) => {
            if (userId && AuthService.isAvailable()) {
              CallLogsRepository.update(userId, callId, {
                endTime: now,
                duration: Math.floor((now - call.startTime) / 1000),
              });
            }
          });
        }

        persistCallLogs(updated);
        return updated;
      });
    },
    [persistCallLogs, persistSessions, syncSessionToFirestore, getUserId],
  );

  const endSession = useCallback(
    async (friend: Friend) => {
      const now = Date.now();
      setSessions((prev) => {
        const s = prev[friend.id];
        const updated = {
          ...prev,
          [friend.id]: {
            friendId: friend.id,
            endedAt: s?.endedAt || now,
            startedAt: s?.startedAt || now,
            messageCount: s?.messageCount || 0,
            hadCall: s?.hadCall || false,
          },
        };
        persistSessions(updated);
        syncSessionToFirestore(updated[friend.id]);
        return updated;
      });

      const session = sessionsRef.current[friend.id];
      await NotificationService.scheduleReconnect({
        friend,
        hadActivity: session?.hadCall || false,
        daysUntilNotify: config.notifications.reconnectDays,
      });
    },
    [persistSessions, syncSessionToFirestore],
  );

  const clearMessages = useCallback(
    (friendId: string) => {
      setMessages((prev) => {
        const next = { ...prev };
        delete next[friendId];
        persistMessages(next);
        return next;
      });
      setSessions((prev) => {
        const next = { ...prev };
        delete next[friendId];
        persistSessions(next);
        return next;
      });
    },
    [persistMessages, persistSessions],
  );

  const clearAll = useCallback(() => {
    setMessages({});
    setCallLogs([]);
    setSessions({});
    Object.values(statusTimers.current).forEach(clearTimeout);
    Object.values(replyTimers.current).forEach(clearTimeout);
    statusTimers.current = {};
    replyTimers.current = {};
    Promise.all([
      AppStorage.remove(config.storage.keys.messages),
      AppStorage.remove(config.storage.keys.callLogs),
      AppStorage.remove(config.storage.keys.chatSessions),
    ]);
  }, []);

  return {
    messages,
    callLogs,
    sessions,
    typingFriends,
    getMessages,
    sendMessage,
    startCall,
    endCall,
    endSession,
    clearMessages,
    clearAll,
  };
}
