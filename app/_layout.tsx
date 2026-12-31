import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { initializeDatabase } from '../src/services/database';

export default function RootLayout() {
  useEffect(() => {
    initializeDatabase().catch((error: unknown) => {
      console.error('Failed to initialize local database:', error);
    });
  }, []);

  return (
    <>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false, animation: 'none' }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="onboarding" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="lessons" />
        <Stack.Screen name="worlds/[worldId]" />
        <Stack.Screen name="parent" />
        <Stack.Screen name="settings" />
      </Stack>
    </>
  );
}
