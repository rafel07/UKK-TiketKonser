import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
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
import { getMe, getStoredUser, logoutUser, updateMe } from '../services/api';

type Props = NativeStackScreenProps<RootStackParamList, 'Profile'>;

export default function ProfileScreen({ navigation }: Props) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    (async () => {
      const local = await getStoredUser();
      if (local) {
        setName(local.name || '');
        setEmail(local.email || '');
        setPhone(local.phone || '');
      }
      try {
        const fresh = await getMe();
        setName(fresh.name || '');
        setEmail(fresh.email || '');
        setPhone(fresh.phone || '');
      } catch {}
      setLoading(false);
    })();
  }, []);

  const handleSave = async () => {
    setFeedback(null);
    if (!name.trim()) {
      setFeedback({ type: 'error', text: 'Nama lengkap tidak boleh kosong.' });
      Alert.alert('Validasi', 'Nama lengkap tidak boleh kosong.');
      return;
    }
    setSaving(true);
    try {
      await updateMe({ name: name.trim(), phone: phone.trim() || undefined });
      setFeedback({ type: 'success', text: 'Profil Anda telah diperbarui.' });
      Alert.alert('Berhasil', 'Profil Anda telah diperbarui.');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal memperbarui profil.';
      setFeedback({ type: 'error', text: msg });
      Alert.alert('Gagal', msg);
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    const performLogout = async () => {
      await logoutUser();
      navigation.reset({
        index: 0,
        routes: [{ name: 'Landing' }],
      });
    };

    if (Platform.OS === 'web') {
      await performLogout();
      return;
    }

    Alert.alert('Keluar Akun', 'Apakah Anda yakin ingin keluar dari akun Concertix?', [
      { text: 'Batal', style: 'cancel' },
      { text: 'Keluar', style: 'destructive', onPress: performLogout },
    ]);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right', 'bottom']}>
      <View style={styles.topBar}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={20} color={COLORS.textMain} />
        </TouchableOpacity>
        <Text style={styles.topTitle}>Profil Pembeli</Text>
        <View style={{ width: 38 }} />
      </View>

      {loading ? (
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color={COLORS.blue700} />
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.scrollBody}>
          <View style={styles.card}>
            <View style={styles.avatarRow}>
              <View style={styles.avatarCircle}>
                <Ionicons name="person" size={28} color="#ffffff" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.userName}>{name || 'Pembeli Concertix'}</Text>
                <Text style={styles.userEmail}>{email}</Text>
              </View>
            </View>

            {!!feedback && (
              <View
                style={[
                  styles.feedbackBox,
                  feedback.type === 'success' ? styles.feedbackSuccess : styles.feedbackError,
                ]}
              >
                <Ionicons
                  name={feedback.type === 'success' ? 'checkmark-circle' : 'alert-circle'}
                  size={17}
                  color={feedback.type === 'success' ? COLORS.success : COLORS.danger}
                />
                <Text
                  style={[
                    styles.feedbackText,
                    { color: feedback.type === 'success' ? '#047857' : COLORS.danger },
                  ]}
                >
                  {feedback.text}
                </Text>
              </View>
            )}

            <Text style={styles.label}>Nama Lengkap</Text>
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
              placeholder="Nama lengkap"
              placeholderTextColor={COLORS.textLight}
            />

            <Text style={styles.label}>Email Akun</Text>
            <TextInput
              style={[styles.input, styles.inputDisabled]}
              value={email}
              editable={false}
            />

            <Text style={styles.label}>No. Handphone</Text>
            <TextInput
              style={styles.input}
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
              placeholder="0812xxxxxxxx"
              placeholderTextColor={COLORS.textLight}
            />

            <TouchableOpacity
              style={[styles.saveBtn, saving && { opacity: 0.7 }]}
              disabled={saving}
              onPress={handleSave}
            >
              {saving ? (
                <ActivityIndicator size="small" color="#ffffff" />
              ) : (
                <Text style={styles.saveText}>Simpan Perubahan</Text>
              )}
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
            <Ionicons name="log-out-outline" size={18} color={COLORS.danger} />
            <Text style={styles.logoutText}>Keluar dari Akun</Text>
          </TouchableOpacity>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bgPage },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: COLORS.bgCard,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.bgPage,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topTitle: { fontSize: 16, fontWeight: '800', color: COLORS.textMain },
  centerBox: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  scrollBody: { padding: 18 },
  card: {
    backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.xl,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    marginBottom: 16,
    ...SHADOWS.card,
  },
  avatarRow: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 16 },
  avatarCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.blue700,
    alignItems: 'center',
    justifyContent: 'center',
  },
  userName: { fontSize: 17, fontWeight: '800', color: COLORS.textMain },
  userEmail: { fontSize: 13, color: COLORS.textMuted, marginTop: 2 },
  label: { fontSize: 12, fontWeight: '700', color: COLORS.textMain, marginBottom: 6, marginTop: 12 },
  input: {
    minHeight: 46,
    backgroundColor: COLORS.bgPage,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    borderRadius: RADIUS.lg,
    paddingHorizontal: 14,
    fontSize: 14,
    color: COLORS.textMain,
  },
  inputDisabled: { opacity: 0.65 },
  saveBtn: {
    minHeight: 46,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.blue700,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
  },
  saveText: { fontSize: 14, fontWeight: '800', color: '#ffffff' },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    minHeight: 48,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.dangerBg,
    borderWidth: 1,
    borderColor: '#fecaca',
  },
  logoutText: { fontSize: 14, fontWeight: '800', color: COLORS.danger },
  feedbackBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: RADIUS.lg,
    marginBottom: 8,
  },
  feedbackSuccess: { backgroundColor: COLORS.successBg },
  feedbackError: { backgroundColor: COLORS.dangerBg },
  feedbackText: { flex: 1, fontSize: 12, fontWeight: '700' },
});
