import { Platform, Vibration } from 'react-native';

export function triggerHaptic(type: 'light' | 'success' | 'error' = 'light'): void {
  try {
    if (Platform.OS === 'web') {
      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        navigator.vibrate(type === 'error' ? [40, 40, 40] : type === 'success' ? [20, 30, 40] : 12);
      }
      return;
    }
    if (type === 'error') {
      Vibration.vibrate([0, 60, 40, 60]);
    } else if (type === 'success') {
      Vibration.vibrate([0, 25, 30, 35]);
    } else {
      Vibration.vibrate(12);
    }
  } catch {
    // Ignore unsupported vibration
  }
}
