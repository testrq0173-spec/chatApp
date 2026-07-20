import { useAuthStore } from '../src/store/useAuthStore';
import { useThemeStore } from '../src/store/useThemeStore';

describe('Zustand Stores Test Suite', () => {
  it('useAuthStore should handle setAuth and logout', () => {
    const mockUser = {
      id: 'test-123',
      name: 'Test User',
      username: 'testuser',
      email: 'test@pulse.chat',
      isOnline: true,
    };

    useAuthStore.getState().setAuth(mockUser, 'access_123', 'refresh_123');

    expect(useAuthStore.getState().isAuthenticated).toBe(true);
    expect(useAuthStore.getState().user?.email).toBe('test@pulse.chat');

    useAuthStore.getState().logout();
    expect(useAuthStore.getState().isAuthenticated).toBe(false);
    expect(useAuthStore.getState().user).toBeNull();
  });

  it('useThemeStore should toggle themes', () => {
    const initialMode = useThemeStore.getState().mode;
    useThemeStore.getState().toggleTheme();
    const newMode = useThemeStore.getState().mode;

    expect(newMode).not.toBe(initialMode);
  });
});
