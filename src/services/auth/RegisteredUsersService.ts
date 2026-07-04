import { AppStorage } from '../../storage/AsyncStorage';
import { config } from '../../constants/config';
import { ApiClient } from '../api/ApiClient';
import { endpoints } from '../api/endpoints';

export interface RegisteredUser {
  id: string;
  displayName: string;
  email: string;
  phoneNumber: string;
  registeredAt: number;
}

export class RegisteredUsersService {
  static async getAll(): Promise<RegisteredUser[]> {
    const users = await AppStorage.get<RegisteredUser[]>(
      config.storage.keys.registeredUsers,
    );
    return users ?? [];
  }

  static async register(user: RegisteredUser): Promise<void> {
    const users = await RegisteredUsersService.getAll();
    const existing = users.findIndex(
      (u) =>
        u.phoneNumber === user.phoneNumber || u.email === user.email,
    );
    if (existing >= 0) {
      users[existing] = user;
    } else {
      users.push(user);
    }
    await AppStorage.set(config.storage.keys.registeredUsers, users);

    try {
      await ApiClient.post(endpoints.auth.register, user, { timeout: 5000 });
    } catch {
      // silently ignore — server may not be running in dev
    }
  }

  static async findByPhone(
    phoneNumber: string,
  ): Promise<RegisteredUser | null> {
    const users = await RegisteredUsersService.getAll();
    const normalized = phoneNumber.replace(/[\s\-\(\)]/g, '');
    return users.find(
      (u) => u.phoneNumber.replace(/[\s\-\(\)]/g, '') === normalized,
    ) ?? null;
  }

  static async findByEmail(email: string): Promise<RegisteredUser | null> {
    const users = await RegisteredUsersService.getAll();
    return users.find(
      (u) => u.email.toLowerCase() === email.toLowerCase(),
    ) ?? null;
  }

  static async remove(userId: string): Promise<void> {
    const users = await RegisteredUsersService.getAll();
    const filtered = users.filter((u) => u.id !== userId);
    await AppStorage.set(config.storage.keys.registeredUsers, filtered);
  }

  static async checkRegistered(phoneNumbers: string[]): Promise<Set<string>> {
    if (phoneNumbers.length === 0) return new Set();

    try {
      const res = await ApiClient.post<{ registered: string[] }>(
        endpoints.users.checkRegistered,
        { phoneNumbers },
        { timeout: 5000 },
      );
      return new Set(res.data.registered);
    } catch {
      return new Set();
    }
  }
}
