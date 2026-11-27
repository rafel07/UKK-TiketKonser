import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../types/navigation';
import { loginUser } from '../services/auth';
import { loadMobilePurchaseIntent } from '../src/utils/purchaseIntent';

export function LoginScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const showAlert = (title: string, message: string) => {
    setErrorMessage(message);
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      window.alert(`${title}\n${message}`);
    } else {
      Alert.alert(title, message);
    }
  };

  const handleLogin = async () => {
    setErrorMessage('');
    if (!email.trim() || !email.includes('@')) {
      showAlert('Data belum lengkap', 'Masukkan format email yang valid.');
      return;
    }
    if (!password) {
      showAlert('Data belum lengkap', 'Masukkan password Anda.');
      return;
    }

    setIsSubmitting(true);
    try {
      await loginUser(email.trim().toLowerCase(), password);
      const intent = await loadMobilePurchaseIntent();
      if (intent && navigation.canGoBack()) {
        navigation.goBack();
      } else if (intent) {
        navigation.navigate('EventDetail', { id: intent.concertId });
      } else {
        navigation.navigate('MainTabs');
      }
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Login gagal. Silakan coba kembali.';
      showAlert('Login Gagal', msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={styles.content}>
        <Text style={styles.logo}>CONCERTIX</Text>
        <Text style={styles.heading}>Selamat Datang!</Text>
        <Text style={styles.subheading}>Silakan masuk untuk melanjutkan pesanan tiket Anda.</Text>

        {errorMessage ? (
          <View style={styles.errorBanner}>
            <Text style={styles.errorBannerText}>{errorMessage}</Text>
          </View>
        ) : null}

        <View style={styles.formGroup}>
          <Text style={styles.label}>Email</Text>
          <TextInput
            value={email}
            onChangeText={(t) => { setEmail(t); setErrorMessage(''); }}
            placeholder="Masukkan email Anda"
            placeholderTextColor="#94a3b8"
            style={styles.input}
            keyboardType="email-address"
            autoCapitalize="none"
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Password</Text>
          <TextInput
            value={password}
            onChangeText={(t) => { setPassword(t); setErrorMessage(''); }}
            placeholder="Masukkan password Anda"
            placeholderTextColor="#94a3b8"
            secureTextEntry
            style={styles.input}
          />
        </View>

        <TouchableOpacity
          style={[styles.button, isSubmitting && styles.buttonDisabled]}
          onPress={handleLogin}
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <ActivityIndicator color="#ffffff" />
          ) : (
            <Text style={styles.buttonText}>Masuk</Text>
          )}
        </TouchableOpacity>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Belum punya akun? </Text>
          <TouchableOpacity onPress={() => navigation.navigate('Register')}>
            <Text style={styles.link}>Daftar Sekarang</Text>
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#ffffff' },
  content: { flex: 1, padding: 24, justifyContent: 'center' },
  logo: { color: '#2563eb', fontSize: 24, fontWeight: '900', marginBottom: 24 },
  heading: { color: '#1e293b', fontSize: 32, fontWeight: '800', marginBottom: 8 },
  subheading: { color: '#64748b', fontSize: 15, marginBottom: 24, lineHeight: 22 },
  errorBanner: {
    backgroundColor: '#fef2f2',
    borderWidth: 1,
    borderColor: '#fca5a5',
    borderRadius: 10,
    padding: 12,
    marginBottom: 20,
  },
  errorBannerText: { color: '#b91c1c', fontSize: 14, fontWeight: '600', textAlign: 'center' },
  formGroup: { marginBottom: 16 },
  label: { color: '#334155', fontSize: 14, fontWeight: '600', marginBottom: 8 },
  input: {
    backgroundColor: '#f8fafc',
    color: '#1e293b',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    fontSize: 15,
  },
  button: {
    backgroundColor: '#2563eb',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 12,
    shadowColor: '#2563eb',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  buttonDisabled: { opacity: 0.7 },
  buttonText: { color: '#ffffff', fontWeight: '700', fontSize: 16 },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 32 },
  footerText: { color: '#64748b' },
  link: { color: '#2563eb', fontWeight: '700' },
});

export default LoginScreen;
