import AsyncStorage from '@react-native-async-storage/async-storage';

export interface MobilePurchaseIntent {
  concertId: string;
  categoryId: string;
  qty: number;
  createdAt: number;
}

const INTENT_KEY = 'concertix_mobile_purchase_intent_v1';

export async function saveMobilePurchaseIntent(
  intent: Omit<MobilePurchaseIntent, 'createdAt'>
): Promise<void> {
  try {
    const payload: MobilePurchaseIntent = { ...intent, createdAt: Date.now() };
    await AsyncStorage.setItem(INTENT_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage error
  }
}

export async function loadMobilePurchaseIntent(): Promise<MobilePurchaseIntent | null> {
  try {
    const raw = await AsyncStorage.getItem(INTENT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as MobilePurchaseIntent;
    if (Date.now() - parsed.createdAt > 30 * 60 * 1000) {
      await clearMobilePurchaseIntent();
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export async function clearMobilePurchaseIntent(): Promise<void> {
  try {
    await AsyncStorage.removeItem(INTENT_KEY);
  } catch {
    // Ignore
  }
}
