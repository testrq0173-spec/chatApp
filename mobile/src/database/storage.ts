// MMKV / In-Memory storage abstraction for mobile client
class StorageService {
  private memoryStore: Map<string, string> = new Map();

  setItem(key: string, value: string): void {
    try {
      this.memoryStore.set(key, value);
    } catch (e) {
      console.error('Storage set error:', e);
    }
  }

  getItem(key: string): string | null {
    try {
      return this.memoryStore.get(key) || null;
    } catch (e) {
      console.error('Storage get error:', e);
      return null;
    }
  }

  removeItem(key: string): void {
    try {
      this.memoryStore.delete(key);
    } catch (e) {
      console.error('Storage delete error:', e);
    }
  }

  clearAll(): void {
    this.memoryStore.clear();
  }
}

export const appStorage = new StorageService();
