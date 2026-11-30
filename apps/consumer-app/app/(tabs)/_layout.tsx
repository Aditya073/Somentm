import type { ComponentProps } from 'react';
import type { ColorValue } from 'react-native';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Guard } from '../../lib/gate';
import { colors, font } from '../../lib/theme';

type IconName = ComponentProps<typeof Ionicons>['name'];

const tab = (title: string, icon: IconName) => ({
  title,
  tabBarIcon: ({ color, size }: { color: ColorValue; size: number }) => (
    <Ionicons name={icon} color={color as string} size={size} />
  ),
});

export default function TabsLayout() {
  return (
    <Guard expect="ready">
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: colors.text,
          tabBarInactiveTintColor: colors.textMuted,
          tabBarStyle: { backgroundColor: colors.bg, borderTopColor: colors.border },
          tabBarLabelStyle: { fontFamily: font.medium, fontSize: 11 },
        }}
      >
        <Tabs.Screen name="home" options={tab('Home', 'home-outline')} />
        <Tabs.Screen name="services" options={tab('Services', 'construct-outline')} />
        <Tabs.Screen name="requests" options={tab('Requests', 'list-outline')} />
        <Tabs.Screen name="account" options={tab('Account', 'person-outline')} />
      </Tabs>
    </Guard>
  );
}