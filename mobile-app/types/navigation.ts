import { EventRecord, TicketCategoryRecord } from '../services/api';

export type MainTabKey = 'Home' | 'Events' | 'Tiket' | 'Pesanan';

export type RootStackParamList = {
  Landing: undefined;
  MainTabs: { initialTab?: MainTabKey; artistId?: number } | undefined;
  EventDetail: { eventId: number };
  Checkout: {
    event: EventRecord;
    category: TicketCategoryRecord;
    quantity: number;
  };
  Payment: {
    orderIdOrCode: number | string;
  };
  OrderDetail: {
    orderIdOrCode: number | string;
  };
  Profile: undefined;
  Login: undefined;
  Register: undefined;
};
