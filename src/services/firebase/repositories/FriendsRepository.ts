import {
  collection,
  doc,
  getDocs,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  where,
  serverTimestamp,
} from '@firebase/firestore';
import { getFirebaseFirestore } from '../FirebaseService';
import { Friend } from '../../../types/friend';

const COLLECTION = 'friends';

function friendsCol(userId: string) {
  return collection(getFirebaseFirestore(), 'users', userId, COLLECTION);
}

function friendDoc(userId: string, friendId: string) {
  return doc(getFirebaseFirestore(), 'users', userId, COLLECTION, friendId);
}

function toFriend(id: string, data: Record<string, unknown>): Friend {
  return {
    id,
    name: data.name as string,
    username: data.username as string,
    lastContactDays: (data.lastContactDays as number) ?? 0,
    photoUrl: data.photoUrl as string,
    chatContext: (data.chatContext as string) ?? '',
  };
}

export const FriendsRepository = {
  async getAll(userId: string): Promise<Friend[]> {
    const q = query(friendsCol(userId), orderBy('name', 'asc'));
    const snap = await getDocs(q);
    return snap.docs.map((d) => toFriend(d.id, d.data() as Record<string, unknown>));
  },

  async getById(userId: string, friendId: string): Promise<Friend | null> {
    const snap = await getDoc(friendDoc(userId, friendId));
    if (!snap.exists()) return null;
    return toFriend(snap.id, snap.data() as Record<string, unknown>);
  },

  async create(userId: string, friend: Friend): Promise<void> {
    await setDoc(friendDoc(userId, friend.id), {
      name: friend.name,
      username: friend.username,
      lastContactDays: friend.lastContactDays,
      photoUrl: friend.photoUrl,
      chatContext: friend.chatContext,
      createdAt: serverTimestamp(),
    });
  },

  async update(userId: string, friendId: string, updates: Partial<Friend>): Promise<void> {
    await updateDoc(friendDoc(userId, friendId), {
      ...updates,
      updatedAt: serverTimestamp(),
    });
  },

  async delete(userId: string, friendId: string): Promise<void> {
    await deleteDoc(friendDoc(userId, friendId));
  },

  async batchCreate(userId: string, friends: Friend[]): Promise<void> {
    const writes = friends.map((f) =>
      setDoc(friendDoc(userId, f.id), {
        name: f.name,
        username: f.username,
        lastContactDays: f.lastContactDays,
        photoUrl: f.photoUrl,
        chatContext: f.chatContext,
        createdAt: serverTimestamp(),
      }),
    );
    await Promise.all(writes);
  },
};
