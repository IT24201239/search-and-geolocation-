import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { View, ActivityIndicator } from 'react-native';
import 'react-native-reanimated';

export default function RootLayout() {
  const segments = useSegments();
  const router = useRouter();
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        console.log('Checking authentication...', segments);
        const token = await AsyncStorage.getItem('token');
        const inAuthGroup = segments[0] === '(auth)';

        if (!token && !inAuthGroup) {
          console.log('No token, redirecting to login');
          router.replace('/(auth)/login');
        } else if (token) {
          const role = await AsyncStorage.getItem('userRole');
          console.log('Token found, role:', role);
          const inAdminGroup = segments[0] === '(admin)';
          const inVendorGroup = segments[0] === '(vendor)';

          if (role === 'vendor' && inAdminGroup) {
            router.replace('/(vendor)/dashboard');
          } else if (role === 'tourist' && (inAdminGroup || inVendorGroup)) {
            router.replace('/(tabs)');
          }
        }
      } catch (err) {
        console.error('Auth check error:', err);
      } finally {
        setIsReady(true);
      }
    };

    checkAuth();
  }, [segments]);

  if (!isReady) {
    return (
      <View style={{ flex: 1, backgroundColor: '#E9F1FA', justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#00ABE4" />
      </View>
    );
  }

  return (
    <>
      <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(admin)" />
        <Stack.Screen name="(vendor)" />
        <Stack.Screen name="(tourist)" />
      </Stack>
      <StatusBar style="dark" />
    </>
  );
}
