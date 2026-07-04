import AsyncStorageLib from '@react-native-async-storage/async-storage';

export class AppStorage {
  static async set<T>(key: string, value: T): Promise<void> {
    try {
      await AsyncStorageLib.setItem(key, JSON.stringify(value));
    } catch {
      throw new Error(`Failed to persist data for key: ${key}`);
    }
  }

  static async get<T>(key: string): Promise<T | null> {
    try {
      const raw = await AsyncStorageLib.getItem(key);
      if (!raw) return null;
      return JSON.parse(raw) as T;
    } catch {
      return null;
    }
  }

  static async remove(key: string): Promise<void> {
    try {
      await AsyncStorageLib.removeItem(key);
    } catch {

    }
  }

  static async clearAll(): Promise<void> {
    try {
      const keys = await AsyncStorageLib.getAllKeys();
      const appKeys = keys.filter((k) => k.startsWith('@yaari/'));
      if (appKeys.length > 0) {
        await AsyncStorageLib.multiRemove(appKeys);
      }
    } catch {

    }
  }
}
