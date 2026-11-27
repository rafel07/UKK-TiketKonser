import React, { useEffect, useRef } from 'react';
import { Animated, Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS } from '../theme/tokens';
import { getReduceMotionEnabled } from '../theme/motion';
import { triggerHaptic } from '../utils/haptics';

interface AuthGateSheetProps {
  visible: boolean;
  roleBlocked?: boolean;
  onClose: () => void;
  onLoginPress: () => void;
  onRegisterPress: () => void;
}

export const AuthGateSheet: React.FC<AuthGateSheetProps> = ({
  visible,
  roleBlocked = false,
  onClose,
  onLoginPress,
  onRegisterPress,
}) => {
  const slideY = useRef(new Animated.Value(320)).current;

  useEffect(() => {
    if (!visible) {
      slideY.setValue(320);
      return;
    }
    getReduceMotionEnabled().then((reduced) => {
      if (reduced) {
        slideY.setValue(0);
        return;
      }
      Animated.spring(slideY, {
        toValue: 0,
        friction: 8,
        tension: 70,
        useNativeDriver: true,
      }).start();
    });
  }, [visible, slideY]);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <TouchableOpacity style={styles.backdrop} activeOpacity={1} onPress={onClose}>
        <Animated.View
          style={[styles.sheet, { transform: [{ translateY: slideY }] }]}
          onStartShouldSetResponder={() => true}
        >
          <View style={styles.handle} />
          <View style={[styles.iconBox, roleBlocked && { backgroundColor: COLORS.dangerBg }]}>
            <Ionicons
              name={roleBlocked ? 'shield-outline' : 'lock-closed-outline'}
              size={26}
              color={roleBlocked ? COLORS.danger : COLORS.blue700}
            />
          </View>

          <Text style={styles.title}>
            {roleBlocked ? 'Akun Tidak Diizinkan Membeli' : 'Masuk untuk melanjutkan pembelian'}
          </Text>
          <Text style={styles.desc}>
            {roleBlocked
              ? 'Akun Admin dan Petugas tidak diperuntukkan untuk pembelian tiket. Gunakan akun pembeli (User).'
              : 'Pilihan kategori dan jumlah tiketmu sudah disimpan. Masuk atau daftar untuk langsung ke checkout.'}
          </Text>

          {roleBlocked ? (
            <TouchableOpacity style={styles.primaryBtn} onPress={onClose}>
              <Text style={styles.primaryBtnText}>Mengerti</Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.btnRow}>
              <TouchableOpacity
                style={styles.primaryBtnFlex}
                onPress={() => {
                  triggerHaptic('light');
                  onLoginPress();
                }}
              >
                <Text style={styles.primaryBtnText}>Login</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.secondaryBtnFlex}
                onPress={() => {
                  triggerHaptic('light');
                  onRegisterPress();
                }}
              >
                <Text style={styles.secondaryBtnText}>Daftar</Text>
              </TouchableOpacity>
            </View>
          )}
        </Animated.View>
      </TouchableOpacity>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(10, 25, 47, 0.6)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: COLORS.bgCard,
    borderTopLeftRadius: RADIUS.xxl,
    borderTopRightRadius: RADIUS.xxl,
    padding: 24,
    paddingBottom: 32,
    alignItems: 'center',
  },
  handle: {
    width: 44,
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.borderLight,
    marginBottom: 18,
  },
  iconBox: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: COLORS.blue50,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 19,
    fontWeight: '900',
    color: COLORS.textMain,
    textAlign: 'center',
    marginBottom: 8,
  },
  desc: {
    fontSize: 13,
    color: COLORS.textMuted,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 20,
  },
  btnRow: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
  },
  primaryBtn: {
    width: '100%',
    minHeight: 48,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.blue700,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnFlex: {
    flex: 1,
    minHeight: 48,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.blue700,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: { color: '#ffffff', fontWeight: '800', fontSize: 15 },
  secondaryBtnFlex: {
    flex: 1,
    minHeight: 48,
    borderRadius: RADIUS.lg,
    borderWidth: 1.5,
    borderColor: COLORS.borderLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryBtnText: { color: COLORS.textMain, fontWeight: '800', fontSize: 15 },
});
