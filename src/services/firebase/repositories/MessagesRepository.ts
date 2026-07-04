import {
  collection,
  doc,
  getDocs,
  addDoc,
  setDoc,
  updateDoc,
  query,
  orderBy,
  limit,
  serverTimestamp,
} from '@firebase/firestore';
import { getFirebaseFirestore } from '../FirebaseService';
import { Message } from '../../../types/chat';

const COLLECTION = 'messages';

function messagesCol(userId: string, friendId: string) {
  return collection(
    getFirebaseFirestore(),
    'users',
    userId,
    'friends',
    friendId,
    COLLECTION,
  );
}

function messageDoc(userId: string, friendId: string, messageId: string) {
  return doc(
    getFirebaseFirestore(),
    'users',
    userId,
    'friends',
    friendId,
    COLLECTION,
    messageId,
  );
}

function toMessage(id: string, data: Record<string, unknown>): Message {
  return {
    id,
    friendId: data.friendId as string,
    text: data.text as string,
    timestamp: (data.timestamp as number) ?? Date.now(),
    sender: data.sender as 'user' | 'friend',
    status: (data.status as Message['status']) ?? 'sent',
  };
}

export const MessagesRepository = {
  async getAll(userId: string, friendId: string): Promise<Message[]> {
    const q = query(
      messagesCol(userId, friendId),
      orderBy('timestamp', 'asc'),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => toMessage(d.id, d.data() as Record<string, unknown>));
  },

  async getRecent(
    userId: string,
    friendId: string,
    count: number = 50,
  ): Promise<Message[]> {
    const q = query(
      messagesCol(userId, friendId),
      orderBy('timestamp', 'desc'),
      limit(count),
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => toMessage(d.id, d.data() as Record<string, unknown>))
      .reverse();
  },

  async send(userId: string, message: Message): Promise<void> {
    await setDoc(messageDoc(userId, message.friendId, message.id), {
      friendId: message.friendId,
      text: message.text,
      timestamp: message.timestamp,
      sender: message.sender,
      status: message.status,
      createdAt: serverTimestamp(),
    });
  },

  async updateStatus(
    userId: string,
    friendId: string,
    messageId: string,
    status: string,
  ): Promise<void> {
    await updateDoc(messageDoc(userId, friendId, messageId), {
      status,
      updatedAt: serverTimestamp(),
    });
  },

  async deleteAll(userId: string, friendId: string): Promise<void> {
    const q = query(messagesCol(userId, friendId));
    const snap = await getDocs(q);
    const deletes = snap.docs.map((d) =>
      updateDoc(d.ref, { deleted: true, updatedAt: serverTimestamp() }),
    );
    await Promise.all(deletes);
  },
};
