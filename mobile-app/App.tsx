import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Platform, StatusBar, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { RootStackParamList } from './types/navigation';
import { COLORS } from './src/theme/tokens';
import { clearAuthSession, getAuthToken, getMe, getStoredUser } from './services/api';

import LandingScreen from './screens/Landing';
import MainTabsScreen from './screens/MainTabs';
import EventDetailScreen from './screens/EventDetail';
import CheckoutScreen from './screens/Checkout';
import PaymentScreen from './screens/Payment';
import OrderDetailScreen from './screens/OrderDetail';
import ProfileScreen from './screens/Profile';
import LoginScreen from './screens/Login';
import RegisterScreen from './screens/Register';

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
  const [initialRoute, setInitialRoute] = useState<'Landing' | 'MainTabs' | null>(null);

  useEffect(() => {
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      document.title = 'Concertix — Platform Tiket Konser & Festival Musik #1 Indonesia';
    }
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const [token, user] = await Promise.all([getAuthToken(), getStoredUser()]);
        if (token && user) {
          const role = String(user.role || 'USER').toUpperCase();
          if (role === 'USER' || role === 'CUSTOMER') {
            try {
              await getMe();
              setInitialRoute('MainTabs');
              return;
            } catch {
              await clearAuthSession();
            }
          } else {
            await clearAuthSession();
          }
        }
      } catch {}
      setInitialRoute('Landing');
    })();
  }, []);

  if (!initialRoute) {
    return (
      <SafeAreaProvider>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.bgPage }}>
          <ActivityIndicator size="large" color={COLORS.blue700} />
        </View>
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <StatusBar barStyle="dark-content" />
        <Stack.Navigator
          initialRouteName={initialRoute}
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: COLORS.bgPage },
            animation: 'slide_from_right',
          }}
        >
          <Stack.Screen name="Landing" component={LandingScreen} />
          <Stack.Screen name="MainTabs" component={MainTabsScreen} />
          <Stack.Screen name="EventDetail" component={EventDetailScreen} />
          <Stack.Screen name="Checkout" component={CheckoutScreen} />
          <Stack.Screen name="Payment" component={PaymentScreen} />
          <Stack.Screen name="OrderDetail" component={OrderDetailScreen} />
          <Stack.Screen name="Profile" component={ProfileScreen} />
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="Register" component={RegisterScreen} />
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
