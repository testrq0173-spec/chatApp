import { create } from 'zustand';
import { appStorage } from '../database/storage';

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
  setAuth: (user: UserProfile, accessToken: string, refreshToken: string) => void;
  updateUser: (userPartial: Partial<UserProfile>) => void;
  logout: () => void;
}

const savedToken = appStorage.getItem('access_token');
const savedRefresh = appStorage.getItem('refresh_token');
const savedUser = appStorage.getItem('user_profile');

export const useAuthStore = create<AuthState>((set) => ({
  user: savedUser ? JSON.parse(savedUser) : null,
  accessToken: savedToken,
  refreshToken: savedRefresh,
  isAuthenticated: !!savedToken,
  setAuth: (user, accessToken, refreshToken) => {
    appStorage.setItem('access_token', accessToken);
    appStorage.setItem('refresh_token', refreshToken);
    appStorage.setItem('user_profile', JSON.stringify(user));
    set({ user, accessToken, refreshToken, isAuthenticated: true });
  },
  updateUser: (userPartial) => {
    set((state) => {
      if (!state.user) return state;
      const updated = { ...state.user, ...userPartial };
      appStorage.setItem('user_profile', JSON.stringify(updated));
      return { user: updated };
    });
  },
  logout: () => {
    appStorage.removeItem('access_token');
    appStorage.removeItem('refresh_token');
    appStorage.removeItem('user_profile');
    set({ user: null, accessToken: null, refreshToken: null, isAuthenticated: false });
  },
}));
