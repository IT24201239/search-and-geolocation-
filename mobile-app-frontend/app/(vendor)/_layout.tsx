import { Stack } from 'expo-router';

export default function VendorLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="dashboard" />
      <Stack.Screen name="profile" />
      <Stack.Screen name="services" />
      <Stack.Screen name="messages" />
      <Stack.Screen name="analytics" />
      <Stack.Screen name="bookings" />
      <Stack.Screen name="reviews" />
    </Stack>
  );
}
