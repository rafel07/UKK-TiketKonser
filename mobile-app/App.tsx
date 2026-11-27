import React, { useEffect } from 'react';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { LandingScreen } from './screens/Landing';
import { MainTabsScreen } from './screens/MainTabs';
import { EventDetailScreen } from './screens/EventDetail';
import { CheckoutScreen } from './screens/Checkout';
import { PaymentScreen } from './screens/Payment';
import { LoginScreen } from './screens/Login';
import { RegisterScreen } from './screens/Register';
import type { RootStackParamList } from './types/navigation';
import { COLORS } from './src/theme/tokens';

const Stack = createNativeStackNavigator<RootStackParamList>();

const ConcertixTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: COLORS.blue700,
    background: COLORS.bgPage,
    card: COLORS.bgCard,
    text: COLORS.textMain,
    border: COLORS.borderLight,
  },
};

const linking = {
  prefixes: ['tiketapp://', 'concertix://'],
  config: {
    screens: {
      Landing: '',
      MainTabs: 'app',
      EventDetail: 'concert/:id',
      Login: 'login',
      Register: 'register',
    },
  },
};

export default function App() {
  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.title = 'Concertix — Platform Tiket Konser & Festival Musik #1 Indonesia';
      const setFavicon = (url: string) => {
        let link: HTMLLinkElement | null = document.querySelector("link[rel~='icon']");
        if (!link) {
          link = document.createElement('link');
          link.rel = 'icon';
          document.head.appendChild(link);
        }
        link.type = 'image/png';
        link.href = url;

        let shortcut: HTMLLinkElement | null = document.querySelector("link[rel~='shortcut']");
        if (!shortcut) {
          shortcut = document.createElement('link');
          shortcut.rel = 'shortcut icon';
          document.head.appendChild(shortcut);
        }
        shortcut.type = 'image/png';
        shortcut.href = url;
      };
      setFavicon('/concertix-icon.png');
    }
  }, []);

  return (
    <SafeAreaProvider>
      <NavigationContainer
        theme={ConcertixTheme}
        linking={linking}
        documentTitle={{
          formatter: () => 'Concertix — Platform Tiket Konser & Festival Musik #1 Indonesia',
        }}
      >
        <Stack.Navigator
          initialRouteName="Landing"
          screenOptions={{
            headerStyle: { backgroundColor: COLORS.bgCard },
            headerTintColor: COLORS.textMain,
            headerTitleStyle: { fontWeight: '700' },
            headerShadowVisible: false,
          }}
        >
          <Stack.Screen name="Landing" component={LandingScreen} options={{ headerShown: false }} />
          <Stack.Screen name="MainTabs" component={MainTabsScreen} options={{ headerShown: false }} />
          <Stack.Screen name="EventDetail" component={EventDetailScreen} options={{ headerShown: false }} />
          <Stack.Screen name="Checkout" component={CheckoutScreen} options={{ title: 'Checkout Tiket' }} />
          <Stack.Screen name="Payment" component={PaymentScreen} options={{ title: 'Pembayaran' }} />
          <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
          <Stack.Screen name="Register" component={RegisterScreen} options={{ headerShown: false }} />
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
