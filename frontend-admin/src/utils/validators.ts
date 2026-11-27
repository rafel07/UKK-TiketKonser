export interface FieldErrors {
  [key: string]: string | undefined;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_ID_REGEX = /^(\+62|62|0)8[1-9][0-9]{6,11}$/;
const NIK_REGEX = /^[0-9]{16}$/;

export function validateEmail(email: string): string | undefined {
  const trimmed = email.trim();
  if (!trimmed) return 'Email wajib diisi.';
  if (!EMAIL_REGEX.test(trimmed)) return 'Format email tidak valid (contoh: nama@email.com).';
  if (trimmed.length > 150) return 'Email maksimal 150 karakter.';
  return undefined;
}

export function validatePassword(password: string, minLength = 6): string | undefined {
  if (!password) return 'Password wajib diisi.';
  if (password.length < minLength) return `Password minimal ${minLength} karakter.`;
  if (password.length > 100) return 'Password maksimal 100 karakter.';
  return undefined;
}

export function validateName(name: string): string | undefined {
  const trimmed = name.trim();
  if (!trimmed) return 'Nama lengkap wajib diisi.';
  if (trimmed.length < 2) return 'Nama minimal 2 karakter.';
  if (trimmed.length > 100) return 'Nama maksimal 100 karakter.';
  return undefined;
}

export function validatePhone(phone: string): string | undefined {
  const cleaned = phone.replace(/[\s-]/g, '').trim();
  if (!cleaned) return 'Nomor WhatsApp/HP wajib diisi.';
  if (!PHONE_ID_REGEX.test(cleaned)) return 'Gunakan format nomor HP Indonesia yang valid (contoh: 081234567890).';
  return undefined;
}

export function validateNIK(nik: string): string | undefined {
  const cleaned = nik.trim();
  if (!cleaned) return 'Nomor KTP / Identitas wajib diisi.';
  if (!NIK_REGEX.test(cleaned)) return 'NIK KTP harus terdiri dari tepat 16 digit angka.';
  return undefined;
}

export function getPasswordStrength(password: string): {
  score: 0 | 1 | 2 | 3;
  label: string;
  color: string;
} {
  if (!password) return { score: 0, label: '', color: '#e2e8f0' };
  let score = 0;
  if (password.length >= 6) score++;
  if (/[A-Z]/.test(password) && /[0-9]/.test(password)) score++;
  if (password.length >= 10 && /[^A-Za-z0-9]/.test(password)) score++;

  if (score <= 1) return { score: 1, label: 'Lemah', color: '#ef4444' };
  if (score === 2) return { score: 2, label: 'Sedang', color: '#f59e0b' };
  return { score: 3, label: 'Kuat', color: '#10b981' };
}

export function validateLoginForm(email: string, password: string): FieldErrors {
  const errors: FieldErrors = {};
  const emailErr = validateEmail(email);
  if (emailErr) errors.email = emailErr;
  const passErr = validatePassword(password, 1);
  if (passErr) errors.password = passErr;
  return errors;
}

export function validateRegisterForm(name: string, email: string, password: string): FieldErrors {
  const errors: FieldErrors = {};
  const nameErr = validateName(name);
  if (nameErr) errors.name = nameErr;
  const emailErr = validateEmail(email);
  if (emailErr) errors.email = emailErr;
  const passErr = validatePassword(password, 6);
  if (passErr) errors.password = passErr;
  return errors;
}
