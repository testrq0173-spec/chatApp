import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Switch, TouchableOpacity, Alert } from 'react-native';
import { Moon, Sun, Bell, CheckCheck, ShieldCheck, CloudUpload, LogOut, ChevronRight } from 'lucide-react-native';
import { useThemeStore } from '../store/useThemeStore';
import { useAuthStore } from '../store/useAuthStore';
import { Avatar } from '../components/Avatar';
import { supabase } from '../lib/supabase';

export const SettingsScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const theme = useThemeStore((state) => state.theme);
  const mode = useThemeStore((state) => state.mode);
  const toggleTheme = useThemeStore((state) => state.toggleTheme);
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [readReceipts, setReadReceipts] = useState(true);

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to log out of Pulse Chat?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          await supabase.auth.signOut();
          logout();
        },
      },
    ]);
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: theme.colors.surface, borderBottomColor: theme.colors.border }]}>
        <Text style={[styles.headerTitle, { color: theme.colors.text }]}>Settings</Text>
      </View>

      {/* User Profile Card */}
      <View style={[styles.profileCard, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
        <Avatar size={64} isOnline={true} showStatus={true} />
        <View style={styles.profileText}>
          <Text style={[styles.userName, { color: theme.colors.text }]}>{user?.name || 'Demo User'}</Text>
          <Text style={[styles.userHandle, { color: theme.colors.textSecondary }]}>
            {user?.email || 'user@pulse.chat'}
          </Text>
          <Text style={[styles.userBio, { color: theme.colors.primary }]}>Active Now • Online</Text>
        </View>
      </View>

      {/* Settings Sections */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.colors.textSecondary }]}>PREFERENCES</Text>
        
        {/* Dark Mode */}
        <View style={[styles.row, { backgroundColor: theme.colors.surface, borderBottomColor: theme.colors.border }]}>
          <View style={styles.rowLeft}>
            {mode === 'dark' ? (
              <Moon size={20} color={theme.colors.primary} style={{ marginRight: 12 }} />
            ) : (
              <Sun size={20} color={theme.colors.primary} style={{ marginRight: 12 }} />
            )}
            <Text style={[styles.rowText, { color: theme.colors.text }]}>Dark Mode</Text>
          </View>
          <Switch value={mode === 'dark'} onValueChange={toggleTheme} trackColor={{ false: '#CBD5E1', true: theme.colors.primary }} />
        </View>

        {/* Notifications */}
        <View style={[styles.row, { backgroundColor: theme.colors.surface, borderBottomColor: theme.colors.border }]}>
          <View style={styles.rowLeft}>
            <Bell size={20} color={theme.colors.primary} style={{ marginRight: 12 }} />
            <Text style={[styles.rowText, { color: theme.colors.text }]}>Push Notifications</Text>
          </View>
          <Switch value={notificationsEnabled} onValueChange={setNotificationsEnabled} trackColor={{ false: '#CBD5E1', true: theme.colors.primary }} />
        </View>

        {/* Read Receipts */}
        <View style={[styles.row, { backgroundColor: theme.colors.surface, borderBottomColor: theme.colors.border }]}>
          <View style={styles.rowLeft}>
            <CheckCheck size={20} color={theme.colors.primary} style={{ marginRight: 12 }} />
            <Text style={[styles.rowText, { color: theme.colors.text }]}>Read Receipts (Double Checks)</Text>
          </View>
          <Switch value={readReceipts} onValueChange={setReadReceipts} trackColor={{ false: '#CBD5E1', true: theme.colors.primary }} />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.colors.textSecondary }]}>ACCOUNT & SECURITY</Text>
        
        <TouchableOpacity style={[styles.row, { backgroundColor: theme.colors.surface, borderBottomColor: theme.colors.border }]}>
          <View style={styles.rowLeft}>
            <ShieldCheck size={20} color={theme.colors.primary} style={{ marginRight: 12 }} />
            <Text style={[styles.rowText, { color: theme.colors.text }]}>Privacy & Encryption</Text>
          </View>
          <ChevronRight size={18} color={theme.colors.textSecondary} />
        </TouchableOpacity>

        <TouchableOpacity style={[styles.row, { backgroundColor: theme.colors.surface, borderBottomColor: theme.colors.border }]}>
          <View style={styles.rowLeft}>
            <CloudUpload size={20} color={theme.colors.primary} style={{ marginRight: 12 }} />
            <Text style={[styles.rowText, { color: theme.colors.text }]}>Chat Backup</Text>
          </View>
          <ChevronRight size={18} color={theme.colors.textSecondary} />
        </TouchableOpacity>

        {/* Logout */}
        <TouchableOpacity style={[styles.row, { backgroundColor: theme.colors.surface }]} onPress={handleLogout}>
          <View style={styles.rowLeft}>
            <LogOut size={20} color={theme.colors.error} style={{ marginRight: 12 }} />
            <Text style={[styles.rowText, { color: theme.colors.error, fontWeight: '600' }]}>Logout</Text>
          </View>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 14,
    borderBottomWidth: 1,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '700',
  },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    margin: 16,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
  },
  profileText: {
    marginLeft: 16,
    flex: 1,
  },
  userName: {
    fontSize: 18,
    fontWeight: '700',
  },
  userHandle: {
    fontSize: 13,
    marginTop: 2,
  },
  userBio: {
    fontSize: 12,
    fontWeight: '500',
    marginTop: 4,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '700',
    marginLeft: 18,
    marginBottom: 8,
    letterSpacing: 0.5,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rowText: {
    fontSize: 15,
    fontWeight: '500',
  },
});
