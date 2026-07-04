import {
  collection,
  doc,
  getDocs,
  setDoc,
  updateDoc,
  query,
  orderBy,
  serverTimestamp,
} from '@firebase/firestore';
import { getFirebaseFirestore } from '../FirebaseService';
import { CallLog } from '../../../types/chat';

const COLLECTION = 'callLogs';

function callLogsCol(userId: string) {
  return collection(getFirebaseFirestore(), 'users', userId, COLLECTION);
}

function callLogDoc(userId: string, callId: string) {
  return doc(getFirebaseFirestore(), 'users', userId, COLLECTION, callId);
}

function toCallLog(id: string, data: Record<string, unknown>): CallLog {
  return {
    id,
    friendId: data.friendId as string,
    callType: data.callType as 'audio' | 'video',
    startTime: data.startTime as number,
    endTime: (data.endTime as number) ?? 0,
    duration: (data.duration as number) ?? 0,
  };
}

export const CallLogsRepository = {
  async getAll(userId: string): Promise<CallLog[]> {
    const q = query(callLogsCol(userId), orderBy('startTime', 'desc'));
    const snap = await getDocs(q);
    return snap.docs.map((d) => toCallLog(d.id, d.data() as Record<string, unknown>));
  },

  async create(userId: string, call: CallLog): Promise<void> {
    await setDoc(callLogDoc(userId, call.id), {
      friendId: call.friendId,
      callType: call.callType,
      startTime: call.startTime,
      endTime: call.endTime,
      duration: call.duration,
      createdAt: serverTimestamp(),
    });
  },

  async update(userId: string, callId: string, updates: Partial<CallLog>): Promise<void> {
    await updateDoc(callLogDoc(userId, callId), {
      ...updates,
      updatedAt: serverTimestamp(),
    });
  },
};
