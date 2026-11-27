import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

const getBaseUrl = (): string => {
  if (Platform.OS === 'android') {
    return 'http://10.0.2.2:3000';
  }
  if (typeof window !== 'undefined' && window.location?.hostname) {
    return `http://${window.location.hostname}:3000`;
  }
  return 'http://localhost:3000';
};

export const API_BASE_URL = getBaseUrl();

export type AuthUser = {
  id: number;
  name: string;
  email: string;
  role: string;
};

type AuthResponse = {
  token: string;
  user: AuthUser;
};

type ApiResponse<T> = {
  success: boolean;
  message: string;
  data?: T;
  errors?: Array<{ message?: string }>;
};

const post = async <T>(path: string, body: Record<string, string>): Promise<T> => {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}/api/auth${path}`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error(`Tidak dapat terhubung ke server (${API_BASE_URL}). Pastikan backend aktif.`);
  }

  let result: ApiResponse<T>;
  try {
    result = await response.json() as ApiResponse<T>;
  } catch {
    throw new Error('Format respon server tidak valid.');
  }

  if (!response.ok || !result.success || !result.data) {
    const errorMsg = result.message || result.errors?.[0]?.message || 'Permintaan autentikasi gagal.';
    throw new Error(errorMsg);
  }
  return result.data;
};

export const registerUser = (name: string, email: string, password: string) =>
  post<AuthUser>('/register', { name, email, password });

export const loginUser = async (email: string, password: string): Promise<AuthResponse> => {
  const auth = await post<AuthResponse>('/login', { email, password });
  await AsyncStorage.setItem('tixy_token', auth.token);
  await AsyncStorage.setItem('tixy_user', JSON.stringify(auth.user));
  return auth;
};