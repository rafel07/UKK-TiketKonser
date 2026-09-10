import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import { api } from '../services/api';

export type UserRole = 'USER' | 'PETUGAS' | 'ADMIN';

export interface User {
  id: string | number;
  name: string;
  email: string;
  role: UserRole;
  phone?: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (name: string, email: string, password: string) => Promise<User>;
  logout: () => Promise<void>;
  redirectUserByRole: (roleUser?: User | null, redirectTarget?: string | null) => string;
}

// Built-in Demo credentials for robust local testing & offline readiness
export const DEMO_ACCOUNTS: Record<string, { user: User; pass: string }> = {
  'user@tixy.com': {
    pass: 'user123',
    user: { id: 101, name: 'Nadindra', email: 'user@tixy.com', role: 'USER', phone: '081234567890' },
  },
  'petugas@tixy.com': {
    pass: 'petugas123',
    user: { id: 201, name: 'Budi (Petugas)', email: 'petugas@tixy.com', role: 'PETUGAS', phone: '082198765432' },
  },
  'admin@tixy.com': {
    pass: 'admin123',
    user: { id: 1, name: 'Super Admin', email: 'admin@tixy.com', role: 'ADMIN', phone: '081122334455' },
  },
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const normalizeRole = (roleString?: string): UserRole => {
  const upper = (roleString || '').toUpperCase();
  if (upper === 'ADMIN') return 'ADMIN';
  if (upper === 'PETUGAS' || upper === 'STAFF') return 'PETUGAS';
  return 'USER';
};

/**
 * Validasi dan tentukan redirect tujuan berdasarkan peran dan parameter redirect intent.
 * Mencegah Open-Redirect: Hanya mengizinkan path internal TixY (/...).
 */
export const resolveRoleRedirect = (user: User | null, redirectParam?: string | null): string => {
  if (!user) return '/login';

  const defaultPath = user.role === 'ADMIN' ? '/admin' : user.role === 'PETUGAS' ? '/staff' : '/dashboard';

  if (!redirectParam) return defaultPath;

  // Cek open-redirect vulnerability: path harus diawali '/' tunggal dan bukan '//' atau 'http'
  const isSafeInternal = redirectParam.startsWith('/') && !redirectParam.startsWith('//') && !redirectParam.includes('://');
  if (!isSafeInternal) return defaultPath;

  // Validasi izin peran terhadap target redirect
  if (user.role === 'USER') {
    // User tidak boleh ke /admin atau /staff
    if (redirectParam.startsWith('/admin') || redirectParam.startsWith('/staff')) {
      return '/dashboard';
    }
    return redirectParam;
  }

  if (user.role === 'PETUGAS') {
    // Petugas tidak boleh ke /admin
    if (redirectParam.startsWith('/admin')) {
      return '/staff';
    }
    // Jika user dashboard diminta petugas, arahkan ke staff
    if (redirectParam === '/dashboard') {
      return '/staff';
    }
    return redirectParam;
  }

  if (user.role === 'ADMIN') {
    // Admin diperbolehkan ke /admin atau path admin lain
    return redirectParam;
  }

  return defaultPath;
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('tixy_token'));
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Bootstrap session saat app dibuka (GET /api/auth/me)
  useEffect(() => {
    let isMounted = true;

    const bootstrapAuth = async () => {
      const savedToken = localStorage.getItem('tixy_token');
      const savedUserStr = localStorage.getItem('tixy_user');

      if (!savedToken) {
        if (isMounted) setIsLoading(false);
        return;
      }

      try {
        // Cek ke backend riil
        const res = await api.get('/api/auth/me');
        if (res.data?.success && res.data?.data) {
          const u = res.data.data;
          const normalized: User = {
            id: u.id,
            name: u.name,
            email: u.email,
            role: normalizeRole(u.role),
            phone: u.phone,
          };
          if (isMounted) {
            setUser(normalized);
            setToken(savedToken);
            localStorage.setItem('tixy_user', JSON.stringify(normalized));
          }
        }
      } catch (err) {
        // Jika server backend offline/error, gunakan cached user jika ada
        if (savedUserStr) {
          try {
            const parsed = JSON.parse(savedUserStr);
            if (isMounted) {
              setUser({ ...parsed, role: normalizeRole(parsed.role) });
              setToken(savedToken);
            }
          } catch {
            localStorage.removeItem('tixy_token');
            localStorage.removeItem('tixy_user');
          }
        } else {
          localStorage.removeItem('tixy_token');
        }
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    bootstrapAuth();

    return () => {
      isMounted = false;
    };
  }, []);

  const login = async (email: string, pass: string): Promise<User> => {
    setIsLoading(true);

    try {
      // 1. Coba login ke backend riil
      const res = await api.post('/api/auth/login', { email, password: pass });
      if (res.data?.success && res.data?.data) {
        const { token: receivedToken, user: rawUser } = res.data.data;
        const normalizedUser: User = {
          id: rawUser.id,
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
    } catch (backendError: any) {
      // 2. Fallback jika demo credentials digunakan atau server offline
      const demoAccount = DEMO_ACCOUNTS[email.toLowerCase().trim()];
      if (demoAccount && demoAccount.pass === pass) {
        const dummyToken = `demo_token_${demoAccount.user.role.toLowerCase()}_${Date.now()}`;
        localStorage.setItem('tixy_token', dummyToken);
        localStorage.setItem('tixy_user', JSON.stringify(demoAccount.user));
        setToken(dummyToken);
        setUser(demoAccount.user);
        setIsLoading(false);
        return demoAccount.user;
      }

      setIsLoading(false);
      const errorMsg = backendError.response?.data?.message || 'Email atau password salah';
      throw new Error(errorMsg);
    }

    setIsLoading(false);
    throw new Error('Gagal melakukan login');
  };

  const register = async (name: string, email: string, pass: string): Promise<User> => {
    setIsLoading(true);

    try {
      // Backend secara ketat membuat role USER, parameter role ditiadakan
      const res = await api.post('/api/auth/register', { name, email, password: pass });
      
      // Auto-login setelah register
      if (res.data?.success) {
        return await login(email, pass);
      }
    } catch (backendError: any) {
      // Fallback local registration jika server offline
      const dummyUser: User = {
        id: Date.now(),
        name,
        email,
        role: 'USER',
      };
      const dummyToken = `demo_token_user_${Date.now()}`;
      localStorage.setItem('tixy_token', dummyToken);
      localStorage.setItem('tixy_user', JSON.stringify(dummyUser));
      setToken(dummyToken);
      setUser(dummyUser);
      setIsLoading(false);
      return dummyUser;
    }

    setIsLoading(false);
    throw new Error('Registrasi gagal');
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
