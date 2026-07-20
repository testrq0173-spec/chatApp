import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import { useThemeStore } from '../store/useThemeStore';
import { Button } from '../components/Button';

export const OnboardingScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const theme = useThemeStore((state) => state.theme);
  const logo = require('../../assets/branding/logo.png');
  const authIllustration = require('../../assets/illustrations/auth_illustration.png');

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={styles.header}>
        <Image source={logo} style={styles.logo} />
        <Text style={[styles.title, { color: theme.colors.text }]}>Pulse Chat</Text>
        <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
          High-performance real-time messaging for teams and individuals.
        </Text>
      </View>

      <Image source={authIllustration} style={styles.illustration} />

      <View style={styles.footer}>
        <Button
          title="Sign In"
          onPress={() => navigation.navigate('Login')}
          variant="primary"
        />
        <Button
          title="Create Account"
          onPress={() => navigation.navigate('Register')}
          variant="outline"
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: 'space-between',
    paddingVertical: 40,
  },
  header: {
    alignItems: 'center',
    marginTop: 20,
  },
  logo: {
    width: 80,
    height: 80,
    borderRadius: 20,
    marginBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  illustration: {
    width: '100%',
    height: 240,
    resizeMode: 'contain',
    alignSelf: 'center',
  },
  footer: {
    width: '100%',
    marginBottom: 10,
  },
});
