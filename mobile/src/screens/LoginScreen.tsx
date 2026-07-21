import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { useThemeStore } from '../store/useThemeStore';
import { useAuthStore } from '../store/useAuthStore';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import { supabase } from '../lib/supabase';

export const LoginScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const theme = useThemeStore((state) => state.theme);
  const setAuth = useAuthStore((state) => state.setAuth);

  const [emailOrUsername, setEmailOrUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!emailOrUsername || !password) {
      Alert.alert('Validation Error', 'Please enter your email/username and password');
      return;
    }

    setLoading(true);
    try {
      const emailToUse = emailOrUsername.includes('@')
        ? emailOrUsername.trim().toLowerCase()
        : `${emailOrUsername.trim().toLowerCase()}@pulse.chat`;

      const { data, error } = await supabase.auth.signInWithPassword({
        email: emailToUse,
        password,
      });

      if (error) {
        Alert.alert('Login Failed', error.message || 'Invalid email or password');
        return;
      }

      const userObj = {
        id: data.user?.id || 'u-demo',
        name: data.user?.user_metadata?.name || emailOrUsername.split('@')[0],
        username: data.user?.user_metadata?.username || emailOrUsername,
        email: data.user?.email || emailToUse,
        isOnline: true,
      };

      await setAuth(userObj, data.session?.access_token || 'token_' + Date.now(), data.session?.refresh_token || 'refresh_' + Date.now());
    } catch (e: any) {
      Alert.alert('Login Error', e.message || 'Server connection error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Text style={[styles.title, { color: theme.colors.text }]}>Welcome Back</Text>
      <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
        Sign in to continue to Pulse Chat
      </Text>

      <Input
        label="Email or Username"
        placeholder="Enter email or username"
        value={emailOrUsername}
        onChangeText={setEmailOrUsername}
        autoCapitalize="none"
      />

      <Input
        label="Password"
        placeholder="Enter password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />

      <Button title="Sign In" onPress={handleLogin} loading={loading} />

      <TouchableOpacity onPress={() => navigation.navigate('Register')} style={styles.linkWrapper}>
        <Text style={[styles.linkText, { color: theme.colors.textSecondary }]}>
          Don't have an account? <Text style={{ color: theme.colors.primary, fontWeight: '600' }}>Register</Text>
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    paddingHorizontal: 24,
    justifyContent: 'center',
    paddingVertical: 40,
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 14,
    marginBottom: 24,
  },
  linkWrapper: {
    alignItems: 'center',
    marginTop: 20,
  },
  linkText: {
    fontSize: 14,
  },
});
