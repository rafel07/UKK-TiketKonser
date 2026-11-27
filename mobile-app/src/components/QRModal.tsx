import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Modal,
  Platform,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS, UI_LABELS } from '../theme/tokens';
import { MOTION_DURATION, MOTION_EASING, getReduceMotionEnabled } from '../theme/motion';
import { generateQRMatrix } from '../utils/qrMatrix';
import { StatusBadge } from './StatusBadge';
import { triggerHaptic } from '../utils/haptics';

export interface MobileQRTicket {
  id: string;
  ticketCode: string;
  qrToken: string;
  eventTitle: string;
  eventDate: string;
  venueName: string;
  categoryName: string;
  holderName: string;
  status: 'active' | 'used' | 'cancelled';
}

interface QRModalProps {
  ticket: MobileQRTicket | null;
  onClose: () => void;
}

export const QRModal: React.FC<QRModalProps> = ({ ticket, onClose }) => {
  const [flipped, setFlipped] = useState(false);
  const scaleAnim = useRef(new Animated.Value(0.92)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;
  const scanLineY = useRef(new Animated.Value(0)).current;

  const matrix = useMemo(
    () => (ticket ? generateQRMatrix(ticket.qrToken || ticket.ticketCode, 25) : []),
    [ticket]
  );

  useEffect(() => {
    if (!ticket) return;
    setFlipped(false);
    let scanLoop: Animated.CompositeAnimation | null = null;
    let mounted = true;

    getReduceMotionEnabled().then((reduced) => {
      if (!mounted) return;
      Animated.parallel([
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: reduced ? 150 : MOTION_DURATION.base,
          easing: MOTION_EASING.standard,
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: reduced ? 150 : MOTION_DURATION.base,
          easing: MOTION_EASING.snappy,
          useNativeDriver: true,
        }),
      ]).start();

      if (!reduced && ticket.status === 'active') {
        scanLoop = Animated.loop(
          Animated.sequence([
            Animated.timing(scanLineY, { toValue: 174, duration: 1500, useNativeDriver: true }),
            Animated.timing(scanLineY, { toValue: 0, duration: 1500, useNativeDriver: true }),
          ])
        );
        scanLoop.start();
      }
    });

    return () => {
      mounted = false;
      scanLoop?.stop();
    };
  }, [ticket, opacityAnim, scaleAnim, scanLineY]);

  if (!ticket) return null;

  const handleSaveOrShare = async () => {
    triggerHaptic('success');
    const summary = `CONCERTIX E-TICKET\nEvent: ${ticket.eventTitle}\nKategori: ${ticket.categoryName}\nKode: ${ticket.ticketCode}\nToken: ${ticket.qrToken}\n${UI_LABELS.ticketNote}`;
    if (Platform.OS === 'web') {
      Alert.alert('Tersimpan Offline', 'Tiket QR ini tersimpan di cache perangkat dan siap dibuka tanpa internet.');
      return;
    }
    try {
      await Share.share({ message: summary });
    } catch {
      Alert.alert('Info', 'Tiket sudah tersimpan di cache offline.');
    }
  };

  return (
    <Modal visible={Boolean(ticket)} transparent animationType="none" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <Animated.View style={[styles.modalCard, { opacity: opacityAnim, transform: [{ scale: scaleAnim }] }]}>
          {/* Header */}
          <View style={styles.header}>
            <View style={{ flex: 1 }}>
              <Text style={styles.eyebrow}>E-TICKET RESMI CONCERTIX</Text>
              <Text style={styles.title} numberOfLines={2}>
                {ticket.eventTitle}
              </Text>
            </View>
            <TouchableOpacity style={styles.closeBtn} onPress={onClose} accessibilityLabel="Tutup QR">
              <Ionicons name="close" size={22} color="#ffffff" />
            </TouchableOpacity>
          </View>

          <View style={styles.body}>
            <View style={styles.topRow}>
              <StatusBadge variant={ticket.status} />
              <TouchableOpacity
                style={styles.flipBtn}
                onPress={() => {
                  triggerHaptic('light');
                  setFlipped((f) => !f);
                }}
              >
                <Ionicons name="sync-outline" size={15} color={COLORS.blue700} />
                <Text style={styles.flipText}>{flipped ? 'Lihat QR' : 'Info Tiket'}</Text>
              </TouchableOpacity>
            </View>

            {!flipped ? (
              <View style={styles.qrSection}>
                <View style={styles.qrBox}>
                  <View style={styles.qrGrid}>
                    {matrix.map((row, r) => (
                      <View key={r} style={styles.qrRow}>
                        {row.map((cell, c) => (
                          <View
                            key={`${r}-${c}`}
                            style={{
                              width: 7,
                              height: 7,
                              backgroundColor: cell ? COLORS.textMain : '#ffffff',
                            }}
                          />
                        ))}
                      </View>
                    ))}
                  </View>
                  {ticket.status === 'active' && (
                    <Animated.View style={[styles.scanLine, { transform: [{ translateY: scanLineY }] }]} />
                  )}
                </View>

                <Text style={styles.code}>{ticket.ticketCode}</Text>
                <Text style={styles.holder}>Pemegang: {ticket.holderName}</Text>
                <Text style={styles.brightnessHint}>
                  Mode kecerahan maksimal aktif • Tersedia Offline
                </Text>
              </View>
            ) : (
              <View style={styles.infoBox}>
                <View style={styles.infoRow}>
                  <Ionicons name="pricetag-outline" size={16} color={COLORS.blue700} />
                  <Text style={styles.infoText}>Kategori: {ticket.categoryName}</Text>
                </View>
                <View style={styles.infoRow}>
                  <Ionicons name="calendar-outline" size={16} color={COLORS.blue700} />
                  <Text style={styles.infoText}>{ticket.eventDate}</Text>
                </View>
                <View style={styles.infoRow}>
                  <Ionicons name="location-outline" size={16} color={COLORS.blue700} />
                  <Text style={styles.infoText}>{ticket.venueName}</Text>
                </View>
                <View style={styles.infoRow}>
                  <Ionicons name="person-outline" size={16} color={COLORS.blue700} />
                  <Text style={styles.infoText}>{ticket.holderName}</Text>
                </View>
              </View>
            )}

            <View style={styles.noteBox}>
              <Ionicons name="shield-checkmark" size={16} color={COLORS.blue800} />
              <Text style={styles.noteText}>{UI_LABELS.ticketNote}</Text>
            </View>

            <TouchableOpacity style={styles.saveBtn} activeOpacity={0.85} onPress={handleSaveOrShare}>
              <Ionicons name="download-outline" size={18} color="#ffffff" />
              <Text style={styles.saveBtnText}>Simpan QR Tiket</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(10, 25, 47, 0.76)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  modalCard: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.xxl,
    overflow: 'hidden',
  },
  header: {
    backgroundColor: COLORS.blue950,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  eyebrow: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.yellow400,
    letterSpacing: 0.8,
  },
  title: {
    fontSize: 17,
    fontWeight: '800',
    color: '#ffffff',
    marginTop: 4,
  },
  closeBtn: {
    minWidth: 44,
    minHeight: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    padding: 20,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  flipBtn: {
    minHeight: 36,
    paddingHorizontal: 12,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.blue50,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  flipText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.blue700,
  },
  qrSection: {
    alignItems: 'center',
  },
  qrBox: {
    padding: 14,
    borderRadius: RADIUS.xl,
    backgroundColor: '#ffffff',
    borderWidth: 2,
    borderColor: COLORS.borderLight,
    position: 'relative',
    overflow: 'hidden',
  },
  qrGrid: {
    width: 175,
    height: 175,
  },
  qrRow: {
    flexDirection: 'row',
  },
  scanLine: {
    position: 'absolute',
    left: 10,
    right: 10,
    top: 14,
    height: 3,
    backgroundColor: COLORS.blue600,
    borderRadius: 2,
  },
  code: {
    marginTop: 12,
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.textMain,
    letterSpacing: 1,
  },
  holder: {
    fontSize: 13,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  brightnessHint: {
    fontSize: 11,
    color: COLORS.success,
    fontWeight: '700',
    marginTop: 6,
  },
  infoBox: {
    backgroundColor: COLORS.bgPage,
    borderRadius: RADIUS.lg,
    padding: 16,
    gap: 12,
    marginVertical: 10,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  infoText: {
    fontSize: 14,
    color: COLORS.textBody,
    fontWeight: '600',
  },
  noteBox: {
    marginTop: 14,
    padding: 10,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.blue50,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  noteText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.blue800,
    flexShrink: 1,
  },
  saveBtn: {
    minHeight: 46,
    marginTop: 14,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.blue700,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  saveBtnText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 15,
  },
});
