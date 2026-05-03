import { useEffect } from 'react';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function Index() {
  const router = useRouter();

  useEffect(() => {
    const init = async () => {
      // Clear storage so the app always starts fresh at the login page
      await AsyncStorage.clear();
      router.replace('/(auth)/login');
    };
    init();
  }, []);

  return null;
}
