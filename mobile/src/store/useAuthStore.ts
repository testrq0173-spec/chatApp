import { create } from 'zustand';
import { secureStorageAdapter } from '../lib/secureStorage';

export interface UserProfile {
  id: string;
  name: string;
  username: string;
  email: string;
  mobile?: string;
  bio?: string;
  avatar?: string;
  status?: string;
  isOnline: boolean;
}

interface AuthState {
  user: UserProfile | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isHydrated: boolean;
  initializeAuth: () => Promise<void>;
  setAuth: (user: UserProfile, accessToken: string, refreshToken: string) => Promise<void>;
  updateUser: (userPartial: Partial<UserProfile>) => Promise<void>;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  accessToken: null,
  refreshToken: null,
  isAuthenticated: false,
  isHydrated: false,

  initializeAuth: async () => {
    try {
      const [savedToken, savedRefresh, savedUser] = await Promise.all([
        secureStorageAdapter.getItem('access_token'),
        secureStorageAdapter.getItem('refresh_token'),
        secureStorageAdapter.getItem('user_profile'),
      ]);

      if (savedToken && savedUser) {
        set({
          user: JSON.parse(savedUser),
          accessToken: savedToken,
          refreshToken: savedRefresh,
          isAuthenticated: true,
          isHydrated: true,
        });
      } else {
        set({ isHydrated: true });
      }
    } catch (e) {
      set({ isHydrated: true });
    }
  },

  setAuth: async (user, accessToken, refreshToken) => {
    await Promise.all([
      secureStorageAdapter.setItem('access_token', accessToken),
      secureStorageAdapter.setItem('refresh_token', refreshToken),
      secureStorageAdapter.setItem('user_profile', JSON.stringify(user)),
    ]);
    set({ user, accessToken, refreshToken, isAuthenticated: true, isHydrated: true });
  },

  updateUser: async (userPartial) => {
    const currentUser = get().user;
    if (!currentUser) return;
    const updated = { ...currentUser, ...userPartial };
    await secureStorageAdapter.setItem('user_profile', JSON.stringify(updated));
    set({ user: updated });
  },

  logout: async () => {
    await Promise.all([
      secureStorageAdapter.removeItem('access_token'),
      secureStorageAdapter.removeItem('refresh_token'),
      secureStorageAdapter.removeItem('user_profile'),
    ]);
    set({ user: null, accessToken: null, refreshToken: null, isAuthenticated: false, isHydrated: true });
  },
}));

// Hydrate hardware-encrypted auth tokens immediately on app launch
useAuthStore.getState().initializeAuth();
