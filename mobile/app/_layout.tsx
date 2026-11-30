import React from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: '#EEF2F5' },
          animation: 'slide_from_right'
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="onboarding" options={{ headerShown: false }} />
        <Stack.Screen name="gym-live" options={{ presentation: 'fullScreenModal' }} />
        <Stack.Screen name="running-hud" options={{ presentation: 'fullScreenModal' }} />
        <Stack.Screen name="swim-tap" options={{ presentation: 'fullScreenModal' }} />
        <Stack.Screen name="sports-hud" options={{ presentation: 'fullScreenModal' }} />
        <Stack.Screen name="sunday-wrapped" options={{ presentation: 'modal' }} />
        <Stack.Screen name="rest-shield" options={{ presentation: 'card' }} />
        <Stack.Screen name="vocal-nudges" options={{ presentation: 'card' }} />
        <Stack.Screen name="sensors" options={{ presentation: 'card' }} />
      </Stack>
    </SafeAreaProvider>
  );
}
