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
      <Stack screenOptions={{ headerShown: false }} />
    </>
  );
}
