import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform, ScrollView, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';

export function RegisterScreen() {
  const navigation = useNavigation();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const handleRegister = () => {
    if (name.trim().length < 2 || !email.includes('@') || password.length < 6) {
      Alert.alert('Data belum valid', 'Nama minimal 2 karakter, email harus valid, dan password minimal 6 karakter.');
      return;
    }
    navigation.navigate('Home' as never);
  };
  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.logo}>GerrTiket.</Text>
        <Text style={styles.heading}>Daftar Akun</Text>
        <Text style={styles.subheading}>Bergabunglah dengan kami dan dapatkan akses ke berbagai event eksklusif.</Text>
        
        <View style={styles.formGroup}>
          <Text style={styles.label}>Nama Lengkap</Text>
          <TextInput value={name} onChangeText={setName} placeholder="Masukkan nama lengkap Anda" placeholderTextColor="#94a3b8" style={styles.input} />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Email</Text>
          <TextInput value={email} onChangeText={setEmail} placeholder="Masukkan email Anda" placeholderTextColor="#94a3b8" style={styles.input} keyboardType="email-address" autoCapitalize="none" />
        </View>
        
        <View style={styles.formGroup}>
          <Text style={styles.label}>Password</Text>
          <TextInput value={password} onChangeText={setPassword} placeholder="Buat password yang kuat" placeholderTextColor="#94a3b8" secureTextEntry style={styles.input} />
        </View>

        <TouchableOpacity style={styles.button} onPress={handleRegister}>
          <Text style={styles.buttonText}>Daftar</Text>
        </TouchableOpacity>
        
        <View style={styles.footer}>
          <Text style={styles.footerText}>Sudah punya akun? </Text>
          <TouchableOpacity onPress={() => navigation.navigate('Login' as never)}>
            <Text style={styles.link}>Masuk Sekarang</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#ffffff' },
  content: { flexGrow: 1, padding: 24, justifyContent: 'center' },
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

export default RegisterScreen;
