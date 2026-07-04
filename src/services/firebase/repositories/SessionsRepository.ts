import {
  collection,
  doc,
  getDocs,
  getDoc,
  setDoc,
  query,
  serverTimestamp,
} from '@firebase/firestore';
import { getFirebaseFirestore } from '../FirebaseService';
import { ChatSession } from '../../../types/chat';

const COLLECTION = 'sessions';

function sessionsCol(userId: string) {
  return collection(getFirebaseFirestore(), 'users', userId, COLLECTION);
}

function sessionDoc(userId: string, friendId: string) {
  return doc(getFirebaseFirestore(), 'users', userId, COLLECTION, friendId);
}

function toSession(data: Record<string, unknown>): ChatSession {
  return {
    friendId: data.friendId as string,
    startedAt: (data.startedAt as number) ?? Date.now(),
    endedAt: (data.endedAt as number | null) ?? null,
    messageCount: (data.messageCount as number) ?? 0,
    hadCall: (data.hadCall as boolean) ?? false,
  };
}

export const SessionsRepository = {
  async getAll(userId: string): Promise<ChatSession[]> {
    const snap = await getDocs(sessionsCol(userId));
    return snap.docs.map((d) => toSession(d.data() as Record<string, unknown>));
  },

  async getById(userId: string, friendId: string): Promise<ChatSession | null> {
    const snap = await getDoc(sessionDoc(userId, friendId));
    if (!snap.exists()) return null;
    return toSession(snap.data() as Record<string, unknown>);
  },

  async upsert(userId: string, session: ChatSession): Promise<void> {
    await setDoc(sessionDoc(userId, session.friendId), {
      friendId: session.friendId,
      startedAt: session.startedAt,
      endedAt: session.endedAt,
      messageCount: session.messageCount,
      hadCall: session.hadCall,
      updatedAt: serverTimestamp(),
    });
  },
};
