import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Modal, Image } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRoute, useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const PAYMENTS = [
  { id: 'bca', name: 'BCA Virtual Account', icon: 'card-outline' },
  { id: 'mandiri', name: 'Mandiri Virtual Account', icon: 'card-outline' },
  { id: 'gopay', name: 'GoPay', icon: 'wallet-outline' },
  { id: 'qris', name: 'QRIS', icon: 'qr-code-outline' },
];

export function TicketScreen() {
  const route = useRoute();
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const { event } = (route.params || {}) as any;
  const tickets = event?.ticketCategories || [];
  const [selected, setSelected] = useState<string | null>(null);
  const [payment, setPayment] = useState<string | null>(null);
  const [showQris, setShowQris] = useState(false);

  const processOrder = async () => {
    const order = { 
      id: `ord_${Date.now()}`, 
      eventTitle: event?.title || 'Event', 
      ticketName: (tickets.find((t: any) => t.id === selected) || tickets[0]).name,
      paymentMethod: (PAYMENTS.find(p=>p.id===payment) || PAYMENTS[0]).name,
      total: (tickets.find((t: any) => t.id === selected) || tickets[0]).price,
      createdAt: new Date().toISOString() 
    };
    try {
      const raw = await AsyncStorage.getItem('gerrtiket_orders');
      const arr = raw ? JSON.parse(raw) : [];
      arr.unshift(order);
      await AsyncStorage.setItem('gerrtiket_orders', JSON.stringify(arr));
    } catch {
      return;
    }
    
    setShowQris(false);
    navigation.navigate('Orders' as never);
  };

  const handleBuyClick = () => {
    if (payment === 'qris') {
      setShowQris(true);
    } else {
      processOrder();
    }
  };

  const selectedTicket = tickets.find((t: any) => t.id === selected) || tickets[0];

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.section}>
          <Text style={styles.heading}>Pilih Kelas Tiket</Text>
          {tickets.map((item: any) => (
            <TouchableOpacity key={item.id} style={[styles.card, selected===item.id && styles.selectedCard]} onPress={() => setSelected(item.id)}>
              <View>
                <Text style={styles.title}>{item.name}</Text>
                <Text style={styles.price}>Rp {item.price.toLocaleString()}</Text>
              </View>
              <View style={[styles.radio, selected===item.id && styles.radioSelected]}>
                {selected===item.id && <View style={styles.radioInner} />}
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {selected && (
          <View style={styles.section}>
            <Text style={styles.heading}>Metode Pembayaran</Text>
            {PAYMENTS.map((item) => (
              <TouchableOpacity key={item.id} style={[styles.paymentCard, payment===item.id && styles.selectedPaymentCard]} onPress={() => setPayment(item.id)}>
                <View style={styles.paymentInfo}>
                  <View style={styles.paymentIconBox}>
                    <Ionicons name={item.icon as any} size={20} color={payment===item.id ? "#2563eb" : "#64748b"} />
                  </View>
                  <Text style={[styles.paymentTitle, payment===item.id && { color: '#2563eb' }]}>{item.name}</Text>
                </View>
                <View style={[styles.radio, payment===item.id && styles.radioSelected]}>
                  {payment===item.id && <View style={styles.radioInner} />}
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}
        <View style={{ height: 100 }} />
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: Math.max(20, insets.bottom) }]}>
        <TouchableOpacity style={[styles.buyBtn, { opacity: (selected && payment) ? 1 : 0.5 }]} disabled={!selected || !payment} onPress={handleBuyClick}>
          <Text style={styles.buyText}>Pesan Sekarang</Text>
        </TouchableOpacity>
      </View>

      {/* Modal QRIS */}
      <Modal visible={showQris} animationType="slide" transparent={true}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Pembayaran QRIS</Text>
              <TouchableOpacity onPress={() => setShowQris(false)}>
                <Ionicons name="close" size={24} color="#64748b" />
              </TouchableOpacity>
            </View>
            
            <Text style={styles.qrisInstruction}>Scan QR Code di bawah ini menggunakan aplikasi M-Banking atau e-Wallet Anda.</Text>
            
            <View style={styles.qrContainer}>
              {/* Gambar dummy QR Code */}
              <Image source={{ uri: 'https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=gerrtiket-demo' }} style={styles.qrImage} />
              <View style={styles.qrisLogoBadge}>
                <Text style={styles.qrisLogoText}>QRIS</Text>
              </View>
            </View>

            <View style={styles.amountContainer}>
              <Text style={styles.amountLabel}>Total Pembayaran</Text>
              <Text style={styles.amountValue}>Rp {selectedTicket.price.toLocaleString()}</Text>
            </View>

            <TouchableOpacity style={styles.simulateBtn} onPress={processOrder}>
              <Text style={styles.simulateBtnText}>Simulasi: Saya Sudah Bayar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  section: { padding: 20, paddingTop: 10 },
  heading: { color: '#0f172a', fontSize: 18, fontWeight: '800', marginBottom: 16, marginTop: 10 },
  card: { backgroundColor: '#ffffff', padding: 18, borderRadius: 16, marginBottom: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderWidth: 2, borderColor: '#f1f5f9', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 2 },
  selectedCard: { borderColor: '#2563eb', backgroundColor: '#eff6ff' },
  title: { color: '#1e293b', fontWeight: '800', fontSize: 16, marginBottom: 4 },
  price: { color: '#64748b', fontSize: 15, fontWeight: '600' },
  paymentCard: { backgroundColor: '#ffffff', padding: 14, borderRadius: 14, marginBottom: 10, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderWidth: 1, borderColor: '#e2e8f0' },
  selectedPaymentCard: { borderColor: '#2563eb', backgroundColor: '#eff6ff' },
  paymentInfo: { flexDirection: 'row', alignItems: 'center' },
  paymentIconBox: { width: 40, height: 40, borderRadius: 10, backgroundColor: '#f1f5f9', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  paymentTitle: { color: '#1e293b', fontWeight: '700', fontSize: 15 },
  radio: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: '#cbd5e1', justifyContent: 'center', alignItems: 'center' },
  radioSelected: { borderColor: '#2563eb' },
  radioInner: { width: 12, height: 12, borderRadius: 6, backgroundColor: '#2563eb' },
  footer: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: '#ffffff', padding: 20, paddingBottom: 30, borderTopWidth: 1, borderTopColor: '#f1f5f9' },
  buyBtn: { backgroundColor: '#2563eb', padding: 16, borderRadius: 16, alignItems: 'center', shadowColor: '#2563eb', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 12, elevation: 8 },
  buyText: { fontWeight: '800', color: '#ffffff', fontSize: 16 },
  
  /* Modal Styles */
  modalOverlay: { flex: 1, backgroundColor: 'rgba(15, 23, 42, 0.6)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: '#ffffff', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: 40, alignItems: 'center' },
  modalHeader: { width: '100%', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  modalTitle: { fontSize: 18, fontWeight: '800', color: '#0f172a' },
  qrisInstruction: { fontSize: 14, color: '#64748b', textAlign: 'center', marginBottom: 24, lineHeight: 20 },
  qrContainer: { width: 220, height: 220, backgroundColor: '#ffffff', padding: 10, borderRadius: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 12, elevation: 8, marginBottom: 24, position: 'relative', alignItems: 'center', justifyContent: 'center' },
  qrImage: { width: '100%', height: '100%', resizeMode: 'contain' },
  qrisLogoBadge: { position: 'absolute', backgroundColor: '#ef4444', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 8, top: -12 },
  qrisLogoText: { color: '#ffffff', fontWeight: '900', fontSize: 14 },
  amountContainer: { width: '100%', backgroundColor: '#f8fafc', padding: 16, borderRadius: 12, alignItems: 'center', marginBottom: 24 },
  amountLabel: { fontSize: 13, color: '#64748b', marginBottom: 4 },
  amountValue: { fontSize: 24, fontWeight: '900', color: '#2563eb' },
  simulateBtn: { width: '100%', backgroundColor: '#10b981', padding: 16, borderRadius: 16, alignItems: 'center' },
  simulateBtnText: { color: '#ffffff', fontWeight: '800', fontSize: 16 }
});

export default TicketScreen;
