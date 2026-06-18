import { create } from 'zustand';
import type { User, ApiResponse } from '../types';
import { authApi, setToken, clearToken } from '../lib/api';

interface AuthState {
  user: (User & { password?: string }) | null;
  token: string | null;
  isLoading: boolean;
  error: string | null;
  isAuthenticated: boolean;

  login: (email: string, password: string) => Promise<ApiResponse>;
  register: (
    username: string,
    email: string,
    password: string,
    role: 'player' | 'developer'
  ) => Promise<ApiResponse>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;
  setUser: (user: User | null) => void;
  clearError: () => void;
}

const initialToken = localStorage.getItem('auth_token');

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  token: initialToken,
  isLoading: false,
  error: null,
  isAuthenticated: !!initialToken,

  login: async (email: string, password: string) => {
    set({ isLoading: true, error: null });
    const res = await authApi.login(email, password);

    if (res.success && res.data) {
      const token = (res.data as any).token as string;
      const user = (res.data as any).user as User;
      setToken(token);
      set({
        user,
        token,
        isAuthenticated: true,
        isLoading: false,
      });
    } else {
      set({ error: res.error || '登录失败', isLoading: false });
    }

    return res;
  },

  register: async (username, email, password, role) => {
    set({ isLoading: true, error: null });
    const res = await authApi.register(username, email, password, role);

    if (res.success && res.data) {
      const token = (res.data as any).token as string;
      const user = (res.data as any).user as User;
      setToken(token);
      set({
        user,
        token,
        isAuthenticated: true,
        isLoading: false,
      });
    } else {
      set({ error: res.error || '注册失败', isLoading: false });
    }

    return res;
  },

  logout: async () => {
    try {
      await authApi.logout();
    } catch (_) {}
    clearToken();
    set({
      user: null,
      token: null,
      isAuthenticated: false,
      error: null,
    });
  },

  checkAuth: async () => {
    if (!get().token) {
      set({ isAuthenticated: false, user: null });
      return;
    }

    set({ isLoading: true });
    const res = await authApi.me();

    if (res.success && res.data) {
      set({
        user: res.data as User,
        isAuthenticated: true,
        isLoading: false,
      });
    } else {
      clearToken();
      set({
        user: null,
        token: null,
        isAuthenticated: false,
        isLoading: false,
      });
    }
  },

  setUser: (user) => set({ user }),

  clearError: () => set({ error: null }),
}));
