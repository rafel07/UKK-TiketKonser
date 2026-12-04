import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import { api } from '../services/api';

export type UserRole = 'SUPERADMIN' | 'ADMIN' | 'USER';

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  phone?: string | null;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (name: string, email: string, password: string, phone?: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  redirectUserByRole: (roleUser?: User | null, redirectTarget?: string | null) => string;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const normalizeRole = (roleString?: string): UserRole => {
  const upper = (roleString || '').toUpperCase();
  if (upper === 'SUPERADMIN') return 'SUPERADMIN';
  if (upper === 'ADMIN') return 'ADMIN';
  return 'USER';
};

export const resolveRoleRedirect = (user: User | null, redirectParam?: string | null): string => {
  if (!user) return '/login';

  const defaultPath = user.role === 'SUPERADMIN' || user.role === 'ADMIN' ? '/admin' : '/home';

  if (!redirectParam) return defaultPath;

  const isSafeInternal =
    redirectParam.startsWith('/') && !redirectParam.startsWith('//') && !redirectParam.includes('://');
  if (!isSafeInternal) return defaultPath;

  if (user.role === 'USER') {
    if (redirectParam.startsWith('/admin')) {
      return '/home';
    }
    return redirectParam;
  }

  if (user.role === 'ADMIN') {
    if (redirectParam === '/admin/users' || redirectParam === '/admin/logs') {
      return '/admin';
    }
    return redirectParam;
  }

  return redirectParam;
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('tixy_token'));
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const fetchMe = async () => {
    const savedToken = localStorage.getItem('tixy_token');
    if (!savedToken) {
      setUser(null);
      setToken(null);
      setIsLoading(false);
      return;
    }

    try {
      const res = await api.get('/api/auth/me');
      if (res.data?.success && res.data?.data) {
        const u = res.data.data;
        const normalized: User = {
          id: Number(u.id),
          name: u.name,
          email: u.email,
          role: normalizeRole(u.role),
          phone: u.phone,
        };
        setUser(normalized);
        setToken(savedToken);
        localStorage.setItem('tixy_user', JSON.stringify(normalized));
      } else {
        throw new Error('Sesi tidak valid');
      }
    } catch {
      setUser(null);
      setToken(null);
      localStorage.removeItem('tixy_token');
      localStorage.removeItem('tixy_user');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void fetchMe();
  }, []);

  const login = async (email: string, pass: string): Promise<User> => {
    setIsLoading(true);
    try {
      const res = await api.post('/api/auth/login', { email, password: pass });
      if (res.data?.success && res.data?.data) {
        const { token: receivedToken, user: rawUser } = res.data.data;
        const normalizedUser: User = {
          id: Number(rawUser.id),
          name: rawUser.name,
          email: rawUser.email,
          role: normalizeRole(rawUser.role),
          phone: rawUser.phone,
        };

        localStorage.setItem('tixy_token', receivedToken);
        localStorage.setItem('tixy_user', JSON.stringify(normalizedUser));
        setToken(receivedToken);
        setUser(normalizedUser);
        setIsLoading(false);
        return normalizedUser;
      }
      throw new Error('Respons login dari server tidak valid');
    } catch (backendError: any) {
      setIsLoading(false);
      const errorMsg = backendError.response?.data?.message || backendError.message || 'Login gagal';
      throw new Error(errorMsg);
    }
  };

  const register = async (name: string, email: string, pass: string, phone?: string): Promise<void> => {
    setIsLoading(true);
    try {
      const res = await api.post('/api/auth/register', { name, email, password: pass, phone });
      if (!res.data?.success) {
        throw new Error('Respons registrasi dari server tidak valid');
      }
      setIsLoading(false);
    } catch (backendError: any) {
      setIsLoading(false);
      const errorMsg = backendError.response?.data?.message || backendError.message || 'Registrasi gagal';
      throw new Error(errorMsg);
    }
  };

  const logout = async (): Promise<void> => {
    try {
      if (token) {
        await api.post('/api/auth/logout').catch(() => {});
      }
    } finally {
      localStorage.removeItem('tixy_token');
      localStorage.removeItem('tixy_user');
      setToken(null);
      setUser(null);
    }
  };

  const refreshUser = async (): Promise<void> => {
    await fetchMe();
  };

  const redirectUserByRole = (roleUser?: User | null, redirectTarget?: string | null): string => {
    return resolveRoleRedirect(roleUser !== undefined ? roleUser : user, redirectTarget);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        login,
        register,
        logout,
        refreshUser,
        redirectUserByRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
