import type { ApiResponse } from '../types';

const API_BASE = import.meta.env.VITE_API_BASE || '/api';

const getToken = (): string | null => {
  return localStorage.getItem('auth_token');
};

const setToken = (token: string): void => {
  localStorage.setItem('auth_token', token);
};

const clearToken = (): void => {
  localStorage.removeItem('auth_token');
};

interface FetchOptions extends RequestInit {
  auth?: boolean;
  body?: any;
}

export async function apiFetch<T = any>(
  endpoint: string,
  options: FetchOptions = {}
): Promise<ApiResponse<T>> {
  const { auth = false, body, headers, ...rest } = options;

  const requestHeaders: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(headers as Record<string, string>),
  };

  if (auth) {
    const token = getToken();
    if (token) {
      requestHeaders['Authorization'] = `Bearer ${token}`;
    }
  }

  try {
    const res = await fetch(`${API_BASE}${endpoint}`, {
      ...rest,
      headers: requestHeaders,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });

    const data = await res.json().catch(() => ({
      success: false,
      error: '解析响应失败',
    }));

    return data as ApiResponse<T>;
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : '网络请求失败',
    };
  }
}

export const authApi = {
  login: (email: string, password: string) =>
    apiFetch('/auth/login', {
      method: 'POST',
      body: { email, password },
    }),

  register: (username: string, email: string, password: string, role: 'player' | 'developer') =>
    apiFetch('/auth/register', {
      method: 'POST',
      body: { username, email, password, role },
    }),

  logout: () =>
    apiFetch('/auth/logout', {
      method: 'POST',
      auth: true,
    }),

  me: () =>
    apiFetch('/auth/me', {
      auth: true,
    }),
};

export const gameApi = {
  list: (params?: Record<string, string>) => {
    const query = params ? `?${new URLSearchParams(params).toString()}` : '';
    return apiFetch(`/games${query}`);
  },

  get: (id: string) => apiFetch(`/games/${id}`),

  create: (data: any) =>
    apiFetch('/games', {
      method: 'POST',
      auth: true,
      body: data,
    }),

  update: (id: string, data: any) =>
    apiFetch(`/games/${id}`, {
      method: 'PUT',
      auth: true,
      body: data,
    }),

  claim: (id: string) =>
    apiFetch(`/games/${id}/claim`, {
      method: 'POST',
      auth: true,
    }),

  generateCodes: (id: string, count: number) =>
    apiFetch(`/games/${id}/codes`, {
      method: 'POST',
      auth: true,
      body: { count },
    }),

  getCodes: (id: string, status?: string) => {
    const query = status ? `?status=${status}` : '';
    return apiFetch(`/games/${id}/codes${query}`, { auth: true });
  },
};

export const reportApi = {
  list: (params?: Record<string, string>) => {
    const query = params ? `?${new URLSearchParams(params).toString()}` : '';
    return apiFetch(`/reports${query}`, { auth: true });
  },

  mine: () =>
    apiFetch('/reports/mine', { auth: true }),

  get: (id: string) =>
    apiFetch(`/reports/${id}`, { auth: true }),

  submit: (data: any) =>
    apiFetch('/reports', {
      method: 'POST',
      auth: true,
      body: data,
    }),

  getByGame: (gameId: string) =>
    apiFetch(`/reports/game/${gameId}`, { auth: true }),
};

export const userApi = {
  profile: (id: string) => apiFetch(`/users/profile/${id}`),

  reputation: () =>
    apiFetch('/users/me/reputation', { auth: true }),

  myCodes: () =>
    apiFetch('/users/me/codes', { auth: true }),

  stats: () => apiFetch('/users/stats'),

  leaderboard: (type = 'reputation', limit = 20) =>
    apiFetch(`/users/leaderboard?type=${type}&limit=${limit}`),
};

export { getToken, setToken, clearToken };
