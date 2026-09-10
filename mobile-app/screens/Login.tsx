import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';

export function LoginScreen() {
  const navigation = useNavigation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const handleLogin = () => {
    if (!email.trim() || !email.includes('@') || !password) {
      Alert.alert('Data belum lengkap', 'Masukkan email dan password yang valid.');
      return;
    }
    navigation.navigate('Home' as never);
  };
  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={styles.content}>
        <Text style={styles.logo}>GerrTiket.</Text>
        <Text style={styles.heading}>Selamat Datang!</Text>
        <Text style={styles.subheading}>Silakan masuk untuk melanjutkan pesanan tiket Anda.</Text>
        
        <View style={styles.formGroup}>
          <Text style={styles.label}>Email</Text>
          <TextInput value={email} onChangeText={setEmail} placeholder="Masukkan email Anda" placeholderTextColor="#94a3b8" style={styles.input} keyboardType="email-address" autoCapitalize="none" />
        </View>
        
        <View style={styles.formGroup}>
          <Text style={styles.label}>Password</Text>
          <TextInput value={password} onChangeText={setPassword} placeholder="Masukkan password Anda" placeholderTextColor="#94a3b8" secureTextEntry style={styles.input} />
        </View>

        <TouchableOpacity style={styles.button} onPress={handleLogin}>
          <Text style={styles.buttonText}>Masuk</Text>
        </TouchableOpacity>
        
        <View style={styles.footer}>
          <Text style={styles.footerText}>Belum punya akun? </Text>
          <TouchableOpacity onPress={() => navigation.navigate('Register' as never)}>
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
  logo: { color: '#2563eb', fontSize: 24, fontWeight: '900', marginBottom: 30 },
  heading: { color: '#1e293b', fontSize: 32, fontWeight: '800', marginBottom: 8 },
  subheading: { color: '#64748b', fontSize: 15, marginBottom: 32, lineHeight: 22 },
  formGroup: { marginBottom: 16 },
  label: { color: '#334155', fontSize: 14, fontWeight: '600', marginBottom: 8 },
  input: { backgroundColor: '#f8fafc', color: '#1e293b', padding: 16, borderRadius: 12, borderWidth: 1, borderColor: '#e2e8f0', fontSize: 15 },
  button: { backgroundColor: '#2563eb', padding: 16, borderRadius: 12, alignItems: 'center', marginTop: 12, shadowColor: '#2563eb', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 4 },
  buttonText: { color: '#ffffff', fontWeight: '700', fontSize: 16 },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 32 },
  footerText: { color: '#64748b' },
  link: { color: '#2563eb', fontWeight: '700' }
});

export default LoginScreen;
