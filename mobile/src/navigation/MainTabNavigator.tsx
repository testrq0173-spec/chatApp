import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { MessageSquare, Users, Phone, Settings as SettingsIcon } from 'lucide-react-native';
import { useThemeStore } from '../store/useThemeStore';

import { HomeScreen } from '../screens/HomeScreen';
import { ContactsScreen } from '../screens/ContactsScreen';
import { CallsScreen } from '../screens/CallsScreen';
import { SettingsScreen } from '../screens/SettingsScreen';

const Tab = createBottomTabNavigator();

export const MainTabNavigator: React.FC = () => {
  const theme = useThemeStore((state) => state.theme);

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.textSecondary,
        tabBarStyle: {
          backgroundColor: theme.colors.surface,
          borderTopColor: theme.colors.border,
          height: 60,
          paddingBottom: 8,
          paddingTop: 8,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
        },
        tabBarIcon: ({ color, size }) => {
          const s = size || 22;
          if (route.name === 'ChatsTab') {
            return <MessageSquare size={s} color={color} />;
          } else if (route.name === 'ContactsTab') {
            return <Users size={s} color={color} />;
          } else if (route.name === 'CallsTab') {
            return <Phone size={s} color={color} />;
          } else if (route.name === 'SettingsTab') {
            return <SettingsIcon size={s} color={color} />;
          }
          return <MessageSquare size={s} color={color} />;
        },
      })}
    >
      <Tab.Screen
        name="ChatsTab"
        component={HomeScreen}
        options={{
          tabBarLabel: 'Chats',
          tabBarBadge: 2,
          tabBarBadgeStyle: {
            backgroundColor: theme.colors.primary,
            fontSize: 10,
          },
        }}
      />
      <Tab.Screen
        name="ContactsTab"
        component={ContactsScreen}
        options={{ tabBarLabel: 'Contacts' }}
      />
      <Tab.Screen
        name="CallsTab"
        component={CallsScreen}
        options={{ tabBarLabel: 'Calls' }}
      />
      <Tab.Screen
        name="SettingsTab"
        component={SettingsScreen}
        options={{ tabBarLabel: 'Settings' }}
      />
    </Tab.Navigator>
  );
};

