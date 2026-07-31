import { NavigationContainer, DarkTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { CartProvider } from './src/cart';
import { initApiBase } from './src/api';
import { colors } from './src/theme';
import HomeScreen from './src/screens/HomeScreen';
import ProductScreen from './src/screens/ProductScreen';
import CartScreen from './src/screens/CartScreen';
import CheckoutScreen from './src/screens/CheckoutScreen';
import SettingsScreen from './src/screens/SettingsScreen';

const Stack = createNativeStackNavigator();

const navTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: colors.ink,
    card: colors.forest,
    text: colors.sand,
    primary: colors.brass,
    border: colors.line,
  },
};

export default function App() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    initApiBase().finally(() => setReady(true));
  }, []);

  if (!ready) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.ink, justifyContent: 'center' }}>
        <ActivityIndicator color={colors.brass} />
      </View>
    );
  }

  return (
    <CartProvider>
      <NavigationContainer theme={navTheme}>
        <StatusBar style="light" />
        <Stack.Navigator
          screenOptions={{
            headerStyle: { backgroundColor: colors.ink },
            headerTintColor: colors.brass,
            headerTitleStyle: { color: colors.sand, fontWeight: '600' },
            contentStyle: { backgroundColor: colors.ink },
          }}
        >
          <Stack.Screen name="Home" component={HomeScreen} options={{ headerShown: false }} />
          <Stack.Screen name="Product" component={ProductScreen} options={{ title: 'Pipe detail' }} />
          <Stack.Screen name="Cart" component={CartScreen} options={{ title: 'Your cart' }} />
          <Stack.Screen name="Checkout" component={CheckoutScreen} options={{ title: 'Checkout' }} />
          <Stack.Screen name="Settings" component={SettingsScreen} options={{ title: 'API Settings' }} />
        </Stack.Navigator>
      </NavigationContainer>
    </CartProvider>
  );
}
