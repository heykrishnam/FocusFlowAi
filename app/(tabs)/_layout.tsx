import { useFocusEffect } from '@react-navigation/native';
import { Tabs, router } from 'expo-router';
import React from 'react';

import { HapticTab } from '@/components/haptic-tab';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { IconButton } from 'react-native-paper';
import { getCurrentUser, logout } from '../../utils/auth';

export default function TabLayout() {
  const colorScheme = useColorScheme();

  useFocusEffect(
    React.useCallback(() => {
      let isActive = true;
      (async () => {
        const user = await getCurrentUser();
        if (isActive && !user) {
          router.replace('/(auth)/login');
        }
      })();
      return () => {
        isActive = false;
      };
    }, [])
  );

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Colors[colorScheme ?? 'light'].primary,
        headerShown: true,
        headerStyle: { backgroundColor: Colors[colorScheme ?? 'light'].surface },
        headerTitleStyle: { color: Colors[colorScheme ?? 'light'].onSurface, fontWeight: '700' },
        headerTintColor: Colors[colorScheme ?? 'light'].onSurface,
        tabBarStyle: { backgroundColor: Colors[colorScheme ?? 'light'].surface, height: 64 },
        tabBarItemStyle: { paddingVertical: 8 },
        tabBarLabelStyle: { fontSize: 13, fontWeight: '700' },
        headerRight: () => (
          <IconButton
            icon="logout"
            onPress={async () => {
              // Confirm logout
              const { Alert } = await import('react-native');
              Alert.alert('Logout', 'Are you sure you want to logout?', [
                { text: 'Cancel', style: 'cancel' },
                {
                  text: 'Logout',
                  style: 'destructive',
                  onPress: async () => {
                    await logout();
                    Alert.alert('Success', 'You have been logged out');
                    router.replace('/(auth)/login');
                  },
                },
              ]);
            }}
          />
        ),
        tabBarButton: HapticTab,
      }}>
      <Tabs.Screen
        name="index"
        options={{
          tabBarLabel: '✓ Tasks',
          title: 'Tasks',
          tabBarIcon: ({ color }) => <IconSymbol size={34} name="list.bullet" color={color} />,
        }}
      />
      <Tabs.Screen
        name="timer"
        options={{
          tabBarLabel: '⏱ Focus',
          title: 'Focus Timer',
          tabBarIcon: ({ color }) => <IconSymbol size={34} name="timer" color={color} />,
        }}
      />
      <Tabs.Screen
        name="ai-insights"
        options={{
          tabBarLabel: '🤖 Insights',
          title: 'AI Insights',
          tabBarIcon: ({ color }) => <IconSymbol size={34} name="brain" color={color} />,
        }}
      />
    </Tabs>
  );
}
