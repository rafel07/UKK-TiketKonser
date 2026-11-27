import type { MobileConcertItem } from '../src/components/ConcertCard';
import type { MobileOrderRecord } from '../src/data/mockConcerts';

export type EventItem = MobileConcertItem;
export type MainTabKey = 'Beranda' | 'Konser' | 'Tiket' | 'Pesanan' | 'Profil';

export type RootStackParamList = {
  Landing: undefined;
  MainTabs: { initialTab?: MainTabKey } | undefined;
  EventDetail: { event?: MobileConcertItem; id?: string };
  Checkout: {
    event: MobileConcertItem;
    category: { id: string; name: string; price: number };
    quantity: number;
  };
  Payment: { order: MobileOrderRecord };
  Login: undefined;
  Register: undefined;
};
