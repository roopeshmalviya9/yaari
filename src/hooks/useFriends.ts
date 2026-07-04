import { useState, useEffect, useCallback } from 'react';
import { Linking, Alert, Platform } from 'react-native';
import { Friend } from '../types/friend';
import { CallLog, Message } from '../types/chat';
import { MOCK_FRIENDS } from '../constants/mockData';
import { AppStorage } from '../storage/AsyncStorage';
import { config } from '../constants/config';
import { FriendsRepository } from '../services/firebase/repositories/FriendsRepository';
import { AuthService } from '../services/auth/AuthService';
import { ContactService, DeviceContact } from '../services/contacts/ContactService';
import { RegisteredUsersService } from '../services/auth/RegisteredUsersService';
import { generateId } from '../utils/idGenerator';

export interface InvitableContact {
  name: string;
  phoneNumber: string;
  photoUrl?: string;
}

export interface RegisteredContact {
  name: string;
  phoneNumber: string;
  photoUrl?: string;
  friendId: string;
}

interface UseFriendsReturn {
  friends: Friend[];
  setFriends: (friends: Friend[]) => void;
  addFriend: (friend: Omit<Friend, 'id'>) => Friend;
  removeFriend: (id: string) => void;
  updateFriend: (id: string, updates: Partial<Friend>) => void;
  isLoading: boolean;
  syncFromContacts: () => Promise<number>;
  isSyncing: boolean;
  invitableContacts: InvitableContact[];
  inviteContact: (contact: InvitableContact) => Promise<void>;
  registeredContacts: RegisteredContact[];
}

function daysSince(timestamp: number): number {
  return Math.floor((Date.now() - timestamp) / 86400000);
}

function normalizePhone(phone: string): string {
  return phone.replace(/[\s\-\(\)]/g, '');
}

async function getMergedPhoneSet(allPhones: string[]): Promise<Set<string>> {
  const local = await RegisteredUsersService.getAll();
  const phoneSet = new Set(local.map((u) => normalizePhone(u.phoneNumber)));

  const serverPhones = await RegisteredUsersService.checkRegistered(allPhones.map(normalizePhone));
  for (const p of serverPhones) {
    phoneSet.add(p);
  }

  return phoneSet;
}

async function getActivityFriendIds(): Promise<Set<string>> {
  const ids = new Set<string>();
  const [callLogs, messages] = await Promise.all([
    AppStorage.get<CallLog[]>(config.storage.keys.callLogs),
    AppStorage.get<Record<string, Message[]>>(config.storage.keys.messages),
  ]);

  if (callLogs) {
    for (const log of callLogs) {
      ids.add(log.friendId);
    }
  }

  if (messages) {
    for (const friendId of Object.keys(messages)) {
      const msgs = messages[friendId];
      if (msgs && msgs.length > 0) {
        ids.add(friendId);
      }
    }
  }

  return ids;
}

async function computeLastContactDays(
  friends: Friend[],
): Promise<Friend[]> {
  const [callLogs, messages] = await Promise.all([
    AppStorage.get<CallLog[]>(config.storage.keys.callLogs),
    AppStorage.get<Record<string, Message[]>>(config.storage.keys.messages),
  ]);

  const lastContactByFriend: Record<string, number> = {};

  if (callLogs) {
    for (const log of callLogs) {
      const existing = lastContactByFriend[log.friendId] ?? 0;
      if (log.startTime > existing) {
        lastContactByFriend[log.friendId] = log.startTime;
      }
    }
  }

  if (messages) {
    for (const [friendId, msgs] of Object.entries(messages)) {
      for (const msg of msgs) {
        const existing = lastContactByFriend[friendId] ?? 0;
        if (msg.timestamp > existing) {
          lastContactByFriend[friendId] = msg.timestamp;
        }
      }
    }
  }

  return friends.map((f) => {
    const lastTs = lastContactByFriend[f.id];
    if (lastTs) {
      return { ...f, lastContactDays: daysSince(lastTs) };
    }
    return { ...f, lastContactDays: 0 };
  });
}

function contactsToFriends(contacts: DeviceContact[]): Friend[] {
  return contacts.map((c) => ({
    id: generateId(),
    name: c.name,
    username: `@${c.name.toLowerCase().replace(/\s+/g, '')}`,
    lastContactDays: 0,
    photoUrl: c.photoUrl ?? 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
    chatContext: '',
    phoneNumber: c.phoneNumbers[0] ?? undefined,
  }));
}

export function useFriends(): UseFriendsReturn {
  const [friends, setFriendsState] = useState<Friend[]>([]);
  const [allFriends, setAllFriends] = useState<Friend[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [invitableContacts, setInvitableContacts] = useState<InvitableContact[]>([]);
  const [registeredContacts, setRegisteredContacts] = useState<RegisteredContact[]>([]);

  function computeActive(all: Friend[], activityIds: Set<string>): Friend[] {
    if (activityIds.size === 0) return all;
    const active = all.filter((f) => activityIds.has(f.id));
    return active;
  }

  function categorizeContacts(
    contacts: DeviceContact[],
    phoneSet: Set<string>,
    friendMap: Map<string, Friend>,
  ) {
    const invitable: InvitableContact[] = [];
    const registered: RegisteredContact[] = [];

    for (const c of contacts) {
      const phones = c.phoneNumbers.map(normalizePhone);
      const matchedPhone = phones.find((p) => phoneSet.has(p));

      if (matchedPhone) {
        const existing = friendMap.get(matchedPhone);
        registered.push({
          name: c.name,
          phoneNumber: c.phoneNumbers[0],
          photoUrl: c.photoUrl,
          friendId: existing?.id ?? generateId(),
        });
      } else {
        invitable.push({
          name: c.name,
          phoneNumber: c.phoneNumbers[0],
          photoUrl: c.photoUrl,
        });
      }
    }

    return { invitable, registered };
  }

  function buildPhoneFriendMap(friendsList: Friend[]): Map<string, Friend> {
    const map = new Map<string, Friend>();
    for (const f of friendsList) {
      if (f.phoneNumber) {
        map.set(normalizePhone(f.phoneNumber), f);
      }
    }
    return map;
  }

  useEffect(() => {
    let mounted = true;

    async function load() {
      const user = await AuthService.restoreSession();
      const userId = user?.id;

      if (!mounted) return;

      if (userId && AuthService.isAvailable()) {
        try {
          const remoteFriends = await FriendsRepository.getAll(userId);
          if (!mounted) return;
          if (remoteFriends.length > 0) {
            const withLogs = await computeLastContactDays(remoteFriends);
            const activityIds = await getActivityFriendIds();
            setAllFriends(withLogs);
            setFriendsState(computeActive(withLogs, activityIds));

            const friendMap = buildPhoneFriendMap(withLogs);
            const contacts = await ContactService.getContacts();
            if (!mounted) return;
            const phoneSet = await getMergedPhoneSet(contacts.flatMap((c) => c.phoneNumbers));
            const { invitable, registered: reg } = categorizeContacts(contacts, phoneSet, friendMap);
            setInvitableContacts(invitable);
            setRegisteredContacts(reg);

            setIsLoading(false);
            return;
          }
        } catch {

        }
      }

      const saved = await AppStorage.get<Friend[]>(config.storage.keys.friends);
      if (!mounted) return;
      if (saved && saved.length > 0) {
        const withLogs = await computeLastContactDays(saved);
        const activityIds = await getActivityFriendIds();
        setAllFriends(withLogs);
        setFriendsState(computeActive(withLogs, activityIds));

        const friendMap = buildPhoneFriendMap(withLogs);
        const contacts = await ContactService.getContacts();
        if (!mounted) return;
        const phoneSet = await getMergedPhoneSet(contacts.flatMap((c) => c.phoneNumbers));
        const { invitable, registered: reg } = categorizeContacts(contacts, phoneSet, friendMap);
        setInvitableContacts(invitable);
        setRegisteredContacts(reg);

        setIsLoading(false);
        return;
      }

      const contacts = await ContactService.getContacts();
      if (!mounted) return;

      if (contacts.length > 0) {
        const friendsFromContacts = contactsToFriends(contacts);
        const withLogs = await computeLastContactDays(friendsFromContacts);
        const activityIds = await getActivityFriendIds();
        setAllFriends(withLogs);
        setFriendsState(computeActive(withLogs, activityIds));

        AppStorage.set(config.storage.keys.friends, withLogs);

        const friendMap = buildPhoneFriendMap(withLogs);
        const phoneSet = await getMergedPhoneSet(contacts.flatMap((c) => c.phoneNumbers));
        const { invitable, registered: reg } = categorizeContacts(contacts, phoneSet, friendMap);
        setInvitableContacts(invitable);
        setRegisteredContacts(reg);

        setIsLoading(false);
        return;
      }

      setAllFriends(MOCK_FRIENDS);
      setFriendsState(MOCK_FRIENDS);
      if (userId && AuthService.isAvailable()) {
        try {
          await FriendsRepository.batchCreate(userId, MOCK_FRIENDS);
        } catch {

        }
      } else {
        AppStorage.set(config.storage.keys.friends, MOCK_FRIENDS);
      }
      setIsLoading(false);
    }

    load();
    return () => { mounted = false; };
  }, []);

  const persist = useCallback(async (f: Friend[]) => {
    const user = await AuthService.restoreSession();
    const userId = user?.id;

    if (userId && AuthService.isAvailable()) {
      try {
        await FriendsRepository.batchCreate(userId, f);
      } catch {

      }
    }
    AppStorage.set(config.storage.keys.friends, f);
  }, []);

  const setFriends = useCallback(
    (newFriends: Friend[]) => {
      setFriendsState(newFriends);
      persist(newFriends);
    },
    [persist],
  );

  const addFriend = useCallback(
    (friendData: Omit<Friend, 'id'>): Friend => {
      const friend: Friend = {
        ...friendData,
        id: generateId(),
        chatContext: friendData.chatContext ?? '',
        username: friendData.username ?? `@${friendData.name.toLowerCase()}`,
        lastContactDays: friendData.lastContactDays ?? 0,
      };
      setFriendsState((prev) => {
        const updated = [...prev, friend];
        persist(updated);
        return updated;
      });
      return friend;
    },
    [persist],
  );

  const removeFriend = useCallback(
    (id: string) => {
      setFriendsState((prev) => {
        const updated = prev.filter((f) => f.id !== id);
        persist(updated);
        return updated;
      });
    },
    [persist],
  );

  const updateFriend = useCallback(
    (id: string, updates: Partial<Friend>) => {
      setFriendsState((prev) => {
        const updated = prev.map((f) =>
          f.id === id ? { ...f, ...updates } : f,
        );
        persist(updated);
        return updated;
      });
    },
    [persist],
  );

  const syncFromContacts = useCallback(async (): Promise<number> => {
    setIsSyncing(true);
    try {
      const contacts = await ContactService.getContacts();
      if (contacts.length === 0) return 0;

      const phoneSet = await getMergedPhoneSet(contacts.flatMap((c) => c.phoneNumbers));

      const friendsFromContacts = contactsToFriends(contacts);
      const withLogs = await computeLastContactDays(friendsFromContacts);
      const activityIds = await getActivityFriendIds();
      setAllFriends(withLogs);
      setFriendsState(computeActive(withLogs, activityIds));
      await persist(withLogs);

      const friendMap = buildPhoneFriendMap(withLogs);
      const { invitable, registered: reg } = categorizeContacts(contacts, phoneSet, friendMap);
      setInvitableContacts(invitable);
      setRegisteredContacts(reg);

      return computeActive(withLogs, activityIds).length;
    } finally {
      setIsSyncing(false);
    }
  }, [persist]);

  const inviteContact = useCallback(async (contact: InvitableContact) => {
    const message = encodeURIComponent(
      `Hey! Join me on Yaari - the app that helps us stay connected! Download now: https://yaari.app/download`,
    );
    const smsUrl = Platform.OS === 'ios'
      ? `sms:${contact.phoneNumber}&body=${message}`
      : `sms:${contact.phoneNumber}?body=${message}`;

    const supported = await Linking.canOpenURL(smsUrl);
    if (supported) {
      await Linking.openURL(smsUrl);
    } else {
      Alert.alert('Error', 'SMS is not available on this device.');
    }
  }, []);

  return {
    friends,
    setFriends,
    addFriend,
    removeFriend,
    updateFriend,
    isLoading,
    syncFromContacts,
    isSyncing,
    invitableContacts,
    inviteContact,
    registeredContacts,
  };
}
