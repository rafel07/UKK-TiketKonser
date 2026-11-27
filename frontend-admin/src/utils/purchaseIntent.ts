export interface PurchaseIntent {
  concertId: string;
  categoryId: number;
  qty: number;
  returnTo: string;
  createdAt: number;
}

const INTENT_STORAGE_KEY = 'concertix_purchase_intent';

/**
 * Prevents open-redirect attacks by allowing only relative internal paths.
 */
export function isSafeInternalPath(path: string | null | undefined): string {
  if (!path || typeof path !== 'string') return '/events';
  const trimmed = path.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//') || trimmed.includes('://')) {
    return '/events';
  }
  return trimmed;
}

export function savePurchaseIntent(intent: Omit<PurchaseIntent, 'createdAt'>): void {
  try {
    const payload: PurchaseIntent = {
      ...intent,
      returnTo: isSafeInternalPath(intent.returnTo),
      createdAt: Date.now(),
    };
    sessionStorage.setItem(INTENT_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadPurchaseIntent(): PurchaseIntent | null {
  try {
    const raw = sessionStorage.getItem(INTENT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PurchaseIntent;
    // Expire intent after 30 minutes
    if (Date.now() - parsed.createdAt > 30 * 60 * 1000) {
      clearPurchaseIntent();
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function clearPurchaseIntent(): void {
  try {
    sessionStorage.removeItem(INTENT_STORAGE_KEY);
  } catch {
    // Ignore
  }
}
