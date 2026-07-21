import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const memoryStore = new Map<string, string>();

/**
 * Hardware-Encrypted Secure Storage Adapter
 * iOS: Apple Keychain (Hardware Encrypted Secure Enclave)
 * Android: Android Keystore + EncryptedSharedPreferences (AES-256)
 * Web: Web Storage API (Fallback)
 */
export const secureStorageAdapter = {
  getItem: async (key: string): Promise<string | null> => {
    try {
      if (Platform.OS === 'web') {
        if (typeof window !== 'undefined' && window.localStorage) {
          return window.localStorage.getItem(key);
        }
        return memoryStore.get(key) || null;
      }
      return await SecureStore.getItemAsync(key);
    } catch (e) {
      return memoryStore.get(key) || null;
    }
  },
  setItem: async (key: string, value: string): Promise<void> => {
    try {
      if (Platform.OS === 'web') {
        if (typeof window !== 'undefined' && window.localStorage) {
          window.localStorage.setItem(key, value);
          return;
        }
        memoryStore.set(key, value);
        return;
      }
      await SecureStore.setItemAsync(key, value);
    } catch (e) {
      memoryStore.set(key, value);
    }
  },
  removeItem: async (key: string): Promise<void> => {
    try {
      if (Platform.OS === 'web') {
        if (typeof window !== 'undefined' && window.localStorage) {
          window.localStorage.removeItem(key);
          return;
        }
        memoryStore.delete(key);
        return;
      }
      await SecureStore.deleteItemAsync(key);
    } catch (e) {
      memoryStore.delete(key);
    }
  },
};
