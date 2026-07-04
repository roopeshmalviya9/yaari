import * as SecureStore from 'expo-secure-store';

export class SecureStorage {
  static async set(key: string, value: string): Promise<void> {
    try {
      await SecureStore.setItemAsync(key, value);
    } catch {
      throw new Error(`Failed to securely store value for key: ${key}`);
    }
  }

  static async get(key: string): Promise<string | null> {
    try {
      return await SecureStore.getItemAsync(key);
    } catch {
      return null;
    }
  }

  static async delete(key: string): Promise<void> {
    try {
      await SecureStore.deleteItemAsync(key);
    } catch {

    }
  }

  static async setObject<T>(key: string, value: T): Promise<void> {
    await SecureStorage.set(key, JSON.stringify(value));
  }

  static async getObject<T>(key: string): Promise<T | null> {
    const raw = await SecureStorage.get(key);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return null;
    }
  }

  static async clear(): Promise<void> {
    try {
      await SecureStore.deleteItemAsync('@yaari/auth_session');
    } catch {

    }
  }
}
