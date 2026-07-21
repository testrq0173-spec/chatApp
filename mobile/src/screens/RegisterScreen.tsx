import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert, Platform } from 'react-native';
import { useThemeStore } from '../store/useThemeStore';
import { useAuthStore } from '../store/useAuthStore';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import { supabase } from '../lib/supabase';
import { CountryPickerTrigger, DEFAULT_COUNTRY, Country } from '../components/CountryPickerModal';
import { sendOTP } from '../lib/firebase';

export const RegisterScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const theme = useThemeStore((state) => state.theme);
  const setAuth = useAuthStore((state) => state.setAuth);

  const [name, setName] = useState('test');
  const [username, setUsername] = useState('test');
  const [email, setEmail] = useState('test@gmail.com');
  const [selectedCountry, setSelectedCountry] = useState<Country>(DEFAULT_COUNTRY); // Default India 🇮🇳 +91
  const [mobileNumber, setMobileNumber] = useState('7008522248');
  const [password, setPassword] = useState('123456');
  const [loading, setLoading] = useState(false);

  const fullMobile = `${selectedCountry.dialCode}${mobileNumber.trim().replace(/\s/g, '')}`;

  const handleRegister = async () => {
    if (!name || !username || !email || !mobileNumber || !password) {
      Alert.alert('Validation Error', 'All fields including mobile number are required');
      return;
    }
    if (password.length < 6) {
      Alert.alert('Validation Error', 'Password must be at least 6 characters');
      return;
    }

    setLoading(true);
    try {
      if (Platform.OS !== 'web') {
        // Native: Send Firebase OTP first, then create Supabase account after phone verified
        const { confirmationResult, error } = await sendOTP(fullMobile);

        if (error || !confirmationResult) {
          Alert.alert('OTP Error', error || 'Failed to send OTP. Please check your phone number.');
          console.error(error);
          
          return;
        }

        // Navigate to OTP screen with all registration data
        navigation.navigate('OTPVerification', {
          phoneNumber: fullMobile,
          confirmationResult,
          mode: 'register',
          pendingUser: {
            name: name.trim(),
            username: username.trim().toLowerCase(),
            email: email.trim().toLowerCase(),
            password,
            mobile: fullMobile,
            country: selectedCountry.code,
          },
        });
      } else {
        // Web fallback: Create Supabase account directly (no Firebase on web)
        const { data, error } = await supabase.auth.signUp({
          email: email.trim().toLowerCase(),
          password,
          options: {
            data: {
              name: name.trim(),
              username: username.trim().toLowerCase(),
              mobile: fullMobile,
              country: selectedCountry.code,
            },
          },
        });

        if (error) {
          const msg = error.message.toLowerCase();
          if (msg.includes('already registered') || msg.includes('already exists') || msg.includes('user_already_exists')) {
            Alert.alert('Duplicate Account', 'This email address is already registered. Please sign in or use another email.');
          } else if (msg.includes('rate limit') || msg.includes('limit exceeded')) {
            Alert.alert('Email Rate Limit Exceeded', 'Too many requests. Please wait a few minutes and try again.');
          } else {
            Alert.alert('Registration Error', error.message);
          }
          return;
        }

        const userObj = {
          id: data.user?.id || 'u-' + Date.now(),
          name: name.trim(),
          username: username.trim().toLowerCase(),
          email: email.trim().toLowerCase(),
          mobile: fullMobile,
          isOnline: true,
        };

        await setAuth(userObj, data.session?.access_token || 'token_' + Date.now(), data.session?.refresh_token || 'refresh_' + Date.now());
      }
    } catch (e: any) {
      Alert.alert('Registration Failed', e.message || 'Network/Server error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Text style={[styles.title, { color: theme.colors.text }]}>Create Account</Text>
      <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
        Join Pulse Chat today
      </Text>

      <Input label="Full Name" placeholder="John Doe" value={name} onChangeText={setName} />
      <Input label="Username" placeholder="johndoe" value={username} onChangeText={setUsername} autoCapitalize="none" />
      <Input label="Email" placeholder="john@example.com" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
      
      {/* Mobile Number with Country Selection */}
      <View style={styles.phoneFieldWrapper}>
        <Text style={[styles.fieldLabel, { color: theme.colors.textSecondary }]}>Mobile Number</Text>
        <View style={styles.phoneInputRow}>
          <CountryPickerTrigger selectedCountry={selectedCountry} onSelectCountry={setSelectedCountry} />
          <View style={{ flex: 1 }}>
            <Input
              placeholder="98765 43210"
              value={mobileNumber}
              onChangeText={setMobileNumber}
              keyboardType="phone-pad"
            />
          </View>
        </View>
      </View>

      <Input label="Password" placeholder="Minimum 6 characters" value={password} onChangeText={setPassword} secureTextEntry />

      <Button title="Register" onPress={handleRegister} loading={loading} />

      <TouchableOpacity onPress={() => navigation.navigate('Login')} style={styles.linkWrapper}>
        <Text style={[styles.linkText, { color: theme.colors.textSecondary }]}>
          Already have an account? <Text style={{ color: theme.colors.primary, fontWeight: '600' }}>Sign In</Text>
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
    marginBottom: 20,
  },
  phoneFieldWrapper: {
    marginBottom: 16,
  },
  fieldLabel: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 6,
  },
  phoneInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  linkWrapper: {
    alignItems: 'center',
    marginTop: 20,
  },
  linkText: {
    fontSize: 14,
  },
});
