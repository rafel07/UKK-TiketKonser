import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types/navigation';
import { COLORS, RADIUS, SHADOWS } from '../src/theme/tokens';
import { registerUser } from '../services/api';

type Props = NativeStackScreenProps<RootStackParamList, 'Register'>;

export default function RegisterScreen({ navigation }: Props) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleRegister = async () => {
    setErrorMsg('');
    if (!name.trim() || !email.trim() || !password) {
      setErrorMsg('Nama lengkap, email, dan kata sandi wajib diisi.');
      return;
    }
    if (password.length < 6) {
      setErrorMsg('Kata sandi minimal 6 karakter.');
      return;
    }

    setLoading(true);
    try {
      await registerUser({
        name: name.trim(),
        email: email.trim(),
        password,
        phone: phone.trim() || undefined,
      });

      if (Platform.OS === 'web') {
        navigation.replace('Login');
        return;
      }

      Alert.alert(
        'Registrasi Berhasil',
        'Akun pembeli berhasil dibuat. Silakan login untuk mulai memesan tiket.',
        [{ text: 'Login Sekarang', onPress: () => navigation.replace('Login') }]
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Registrasi gagal.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.scrollBody} keyboardShouldPersistTaps="handled">
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={20} color={COLORS.textMain} />
            <Text style={styles.backText}>Kembali</Text>
          </TouchableOpacity>

          <View style={styles.card}>
            <View style={styles.badge}>
              <Ionicons name="person-add" size={22} color={COLORS.blue900} />
            </View>
            <Text style={styles.title}>Buat Akun Pembeli</Text>
            <Text style={styles.subtitle}>
              Daftar gratis untuk memesan tiket konser resmi dan mengakses E-Ticket QR Anda.
            </Text>

            {!!errorMsg && (
              <View style={styles.errorBox}>
                <Ionicons name="alert-circle" size={18} color={COLORS.danger} />
                <Text style={styles.errorText}>{errorMsg}</Text>
              </View>
            )}

            <Text style={styles.label}>Nama Lengkap</Text>
            <TextInput
              style={styles.input}
              placeholder="Nama sesuai KTP"
              placeholderTextColor={COLORS.textLight}
              value={name}
              onChangeText={setName}
            />

            <Text style={styles.label}>Email</Text>
            <TextInput
              style={styles.input}
              placeholder="nama@email.com"
              placeholderTextColor={COLORS.textLight}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              value={email}
              onChangeText={setEmail}
            />

            <Text style={styles.label}>No. Handphone (Opsional)</Text>
            <TextInput
              style={styles.input}
              placeholder="0812xxxxxxxx"
              placeholderTextColor={COLORS.textLight}
              keyboardType="phone-pad"
              value={phone}
              onChangeText={setPhone}
            />

            <Text style={styles.label}>Kata Sandi</Text>
            <View style={styles.passwordWrap}>
              <TextInput
                style={styles.passwordInput}
                placeholder="Minimal 6 karakter"
                placeholderTextColor={COLORS.textLight}
                secureTextEntry={!showPassword}
                value={password}
                onChangeText={setPassword}
              />
              <TouchableOpacity style={styles.eyeBtn} onPress={() => setShowPassword((v) => !v)}>
                <Ionicons
                  name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                  size={20}
                  color={COLORS.textMuted}
                />
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={[styles.submitBtn, loading && styles.submitDisabled]}
              disabled={loading}
              onPress={handleRegister}
            >
              {loading ? (
                <ActivityIndicator color="#ffffff" size="small" />
              ) : (
                <Text style={styles.submitText}>Daftar Sekarang</Text>
              )}
            </TouchableOpacity>

            <View style={styles.footerRow}>
              <Text style={styles.footerText}>Sudah punya akun?</Text>
              <TouchableOpacity onPress={() => navigation.replace('Login')}>
                <Text style={styles.footerLink}>Masuk di sini</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bgPage },
  scrollBody: { padding: 20, flexGrow: 1, justifyContent: 'center' },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    marginBottom: 16,
  },
  backText: { fontSize: 14, fontWeight: '700', color: COLORS.textMain },
  card: {
    backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.xxl,
    padding: 22,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    ...SHADOWS.card,
  },
  badge: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: COLORS.yellow400,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  title: { fontSize: 22, fontWeight: '900', color: COLORS.textMain, marginBottom: 6 },
  subtitle: { fontSize: 13, color: COLORS.textMuted, lineHeight: 19, marginBottom: 18 },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.dangerBg,
    borderRadius: RADIUS.lg,
    padding: 12,
    marginBottom: 14,
  },
  errorText: { flex: 1, fontSize: 12, fontWeight: '600', color: COLORS.danger },
  label: { fontSize: 13, fontWeight: '700', color: COLORS.textMain, marginBottom: 6, marginTop: 10 },
  input: {
    minHeight: 48,
    backgroundColor: COLORS.bgPage,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    borderRadius: RADIUS.lg,
    paddingHorizontal: 14,
    fontSize: 14,
    color: COLORS.textMain,
  },
  passwordWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 48,
    backgroundColor: COLORS.bgPage,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    borderRadius: RADIUS.lg,
  },
  passwordInput: { flex: 1, paddingHorizontal: 14, fontSize: 14, color: COLORS.textMain },
  eyeBtn: { paddingHorizontal: 14, paddingVertical: 12 },
  submitBtn: {
    minHeight: 48,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.blue700,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 22,
  },
  submitDisabled: { opacity: 0.7 },
  submitText: { color: '#ffffff', fontSize: 15, fontWeight: '800' },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    marginTop: 18,
  },
  footerText: { fontSize: 13, color: COLORS.textMuted },
  footerLink: { fontSize: 13, fontWeight: '800', color: COLORS.blue700 },
});
