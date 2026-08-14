import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { HomeScreen } from './screens/Home';
import { EventDetailScreen } from './screens/EventDetail';
import { TicketScreen } from './screens/TicketSelection';
import { OrdersScreen } from './screens/Orders';
import { LoginScreen } from './screens/Login';
import { RegisterScreen } from './screens/Register';

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <Stack.Navigator initialRouteName="Home">
          <Stack.Screen name="Home" component={HomeScreen} />
          <Stack.Screen name="EventDetail" component={EventDetailScreen} options={{ title: 'Detail Event' }} />
          <Stack.Screen name="Ticket" component={TicketScreen} options={{ title: 'Pilih Tiket' }} />
          <Stack.Screen name="Orders" component={OrdersScreen} options={{ title: 'Riwayat Pesanan' }} />
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="Register" component={RegisterScreen} />
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
