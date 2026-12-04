import React, { useMemo } from 'react';
import { Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS } from '../theme/tokens';
import { generateQRMatrix } from '../utils/qrMatrix';
import { StatusBadge } from './StatusBadge';
import { TicketRecord, formatEventDate, formatEventTime, formatRupiah } from '../../services/api';

interface QRModalProps {
  visible: boolean;
  ticket: TicketRecord | null;
  onClose: () => void;
}

export const QRModal: React.FC<QRModalProps> = ({ visible, ticket, onClose }) => {
  const matrix = useMemo(() => {
    if (!ticket) return [];
    return generateQRMatrix(ticket.qr_token || ticket.ticket_code, 25);
  }, [ticket]);

  if (!ticket) return null;

  const isValid = ticket.status === 'VALID';
  const isUsed = ticket.status === 'USED';

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <View style={styles.root}>
        <View style={styles.topBar}>
          <Text style={styles.topTitle}>E-Ticket Resmi</Text>
          <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
            <Ionicons name="close" size={22} color={COLORS.textMain} />
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <View style={styles.passCard}>
            <View style={styles.passHeader}>
              <Text style={styles.brand}>CONCERTIX PASS</Text>
              <StatusBadge variant={isValid ? 'active' : isUsed ? 'used' : 'expired'} />
            </View>

            <Text style={styles.eventTitle}>{ticket.event_title}</Text>
            {!!ticket.artist_name && <Text style={styles.artistName}>{ticket.artist_name}</Text>}

            <View style={styles.qrFrame}>
              {matrix.map((row, r) => (
                <View key={r} style={styles.qrRow}>
                  {row.map((cell, c) => (
                    <View
                      key={`${r}-${c}`}
                      style={[
                        styles.qrCell,
                        { backgroundColor: cell ? COLORS.blue950 : '#ffffff' },
                      ]}
                    />
                  ))}
                </View>
              ))}
            </View>

            <Text style={styles.ticketCode}>{ticket.ticket_code}</Text>
            <Text style={styles.qrHint}>Tunjukkan QR Code ini kepada petugas gate saat check-in</Text>

            <View style={styles.divider} />

            <View style={styles.detailGrid}>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Kategori Tiket</Text>
                <Text style={styles.detailValue}>{ticket.category_name}</Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Pemegang Tiket</Text>
                <Text style={styles.detailValue}>{ticket.holder_name}</Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Tanggal & Jam</Text>
                <Text style={styles.detailValue}>
                  {formatEventDate(ticket.event_date)} • {formatEventTime(ticket.event_date)}
                </Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Lokasi Venue</Text>
                <Text style={styles.detailValue}>
                  {ticket.city ? `${ticket.venue_name}, ${ticket.city}` : ticket.venue_name}
                </Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Kode Pesanan</Text>
                <Text style={styles.detailValue}>{ticket.order_code}</Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Harga Tiket</Text>
                <Text style={[styles.detailValue, { color: COLORS.blue700 }]}>{formatRupiah(ticket.price)}</Text>
              </View>
            </View>
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.bgPage,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: COLORS.bgCard,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  topTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.textMain,
  },
  closeBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.bgPage,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  passCard: {
    backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.xxl,
    padding: 20,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  passHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  brand: {
    fontSize: 12,
    fontWeight: '900',
    color: COLORS.blue700,
    letterSpacing: 1.2,
  },
  eventTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: COLORS.textMain,
    marginBottom: 4,
  },
  artistName: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textMuted,
    marginBottom: 18,
  },
  qrFrame: {
    alignSelf: 'center',
    padding: 14,
    backgroundColor: '#ffffff',
    borderRadius: RADIUS.xl,
    borderWidth: 2,
    borderColor: COLORS.blue100,
    marginVertical: 10,
  },
  qrRow: {
    flexDirection: 'row',
  },
  qrCell: {
    width: 7,
    height: 7,
  },
  ticketCode: {
    textAlign: 'center',
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.textMain,
    marginTop: 12,
    letterSpacing: 1,
  },
  qrHint: {
    textAlign: 'center',
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 4,
    lineHeight: 18,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.borderLight,
    marginVertical: 18,
  },
  detailGrid: {
    gap: 12,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  detailLabel: {
    fontSize: 13,
    color: COLORS.textMuted,
    fontWeight: '600',
  },
  detailValue: {
    fontSize: 13,
    color: COLORS.textMain,
    fontWeight: '700',
    flex: 1,
    textAlign: 'right',
  },
});
