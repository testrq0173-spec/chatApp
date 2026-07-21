import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

class StorageService {
  private memoryStore: Map<string, string> = new Map();

  constructor() {
    this.hydrateMemory();
  }

  private async hydrateMemory() {
    try {
      if (Platform.OS === 'web') {
        if (typeof window !== 'undefined' && window.localStorage) {
          for (let i = 0; i < window.localStorage.length; i++) {
            const key = window.localStorage.key(i);
            if (key) {
              const val = window.localStorage.getItem(key);
              if (val) this.memoryStore.set(key, val);
            }
          }
        }
        return;
      }

      // Native mobile platform
      const keys = await AsyncStorage.getAllKeys();
      if (keys && keys.length > 0) {
        const stores = await (AsyncStorage as any).multiGet(keys);
        stores.forEach(([k, v]: [string, string | null]) => {
          if (v) this.memoryStore.set(k, v);
        });
      }
    } catch (e) {
      // Ignore native module null on web
    }
  }

  setItem(key: string, value: string): void {
    try {
      this.memoryStore.set(key, value);
      if (Platform.OS === 'web') {
        if (typeof window !== 'undefined' && window.localStorage) {
          window.localStorage.setItem(key, value);
        }
      } else {
        AsyncStorage.setItem(key, value).catch(() => {});
      }
    } catch (e) {
      // Ignored
    }
  }

  getItem(key: string): string | null {
    try {
      if (this.memoryStore.has(key)) {
        return this.memoryStore.get(key) || null;
      }
      if (Platform.OS === 'web' && typeof window !== 'undefined' && window.localStorage) {
        return window.localStorage.getItem(key);
      }
      return null;
    } catch (e) {
      return null;
    }
  }

  removeItem(key: string): void {
    try {
      this.memoryStore.delete(key);
      if (Platform.OS === 'web') {
        if (typeof window !== 'undefined' && window.localStorage) {
          window.localStorage.removeItem(key);
        }
      } else {
        AsyncStorage.removeItem(key).catch(() => {});
      }
    } catch (e) {
      // Ignored
    }
  }

  clearAll(): void {
    try {
      this.memoryStore.clear();
      if (Platform.OS === 'web') {
        if (typeof window !== 'undefined' && window.localStorage) {
          window.localStorage.clear();
        }
      } else {
        AsyncStorage.clear().catch(() => {});
      }
    } catch (e) {
      // Ignored
    }
  }
}

export const appStorage = new StorageService();
