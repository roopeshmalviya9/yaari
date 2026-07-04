export interface Friend {
  id: string;
  name: string;
  username: string;
  lastContactDays: number;
  photoUrl: string;
  chatContext: string;
  phoneNumber?: string;
  email?: string;
}

export interface MemoryPhoto {
  friendId: string;
  uri: string;
  pickedAt: number;
  isUserPick: boolean;
}

export interface FriendNotification {
  friendId: string;
  message: string;
  isVisible: boolean;
}
