import { Stack } from 'expo-router';

export default function TouristLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="place-detail" />
      <Stack.Screen name="my-trips" />
      <Stack.Screen name="saved" />
      <Stack.Screen name="reviews" />
      <Stack.Screen name="feedback" />
      <Stack.Screen name="create-booking" />
      <Stack.Screen name="payment" />
    </Stack>
  );
}
