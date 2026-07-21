import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { ConfirmationResult } from '@firebase/auth';
import { useThemeStore } from '../store/useThemeStore';
import { useAuthStore } from '../store/useAuthStore';
import { supabase } from '../lib/supabase';

interface Props {
  navigation: any;
  route: {
    params: {
      phoneNumber: string;
      confirmationResult: ConfirmationResult;
      mode: 'register' | 'login';
      // For register mode: pending user data
      pendingUser?: {
        name: string;
        username: string;
        email: string;
        password: string;
        mobile: string;
        country: string;
      };
    };
  };
}

export const OTPVerificationScreen = ({ navigation, route }: Props) => {
  const theme = useThemeStore((state) => state.theme);
  const setAuth = useAuthStore((state) => state.setAuth);

  const { phoneNumber, confirmationResult, mode, pendingUser } = route.params;

  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [timer, setTimer] = useState(30);
  const inputRefs = useRef<(TextInput | null)[]>([null, null, null, null, null, null]);

  React.useEffect(() => {
    const interval = setInterval(() => {
      setTimer((t) => (t > 0 ? t - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleOtpChange = (value: string, index: number) => {
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Auto-advance to next input
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
    // Auto-verify when all 6 digits entered
    if (value && index === 5) {
      handleVerify(newOtp.join(''));
    }
  };

  const handleKeyPress = (e: any, index: number) => {
    if (e.nativeEvent.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleVerify = async (code: string) => {
    if (code.length !== 6) {
      Alert.alert('Invalid OTP', 'Please enter all 6 digits');
      return;
    }

    setLoading(true);
    try {
      // 1. Verify OTP with Firebase
      await confirmationResult.confirm(code);

      if (mode === 'register' && pendingUser) {
        // 2a. Register: Create Supabase account after phone verified
        const { data, error } = await supabase.auth.signUp({
          email: pendingUser.email.trim().toLowerCase(),
          password: pendingUser.password,
          options: {
            data: {
              name: pendingUser.name,
              username: pendingUser.username,
              mobile: pendingUser.mobile,
              country: pendingUser.country,
              phone_verified: true,
            },
          },
        });

        if (error) {
          Alert.alert('Registration Error', error.message);
          return;
        }

        const userObj = {
          id: data.user?.id || 'u-' + Date.now(),
          name: pendingUser.name,
          username: pendingUser.username,
          email: pendingUser.email.trim().toLowerCase(),
          mobile: pendingUser.mobile,
          isOnline: true,
        };

        await setAuth(
          userObj,
          data.session?.access_token || 'token_' + Date.now(),
          data.session?.refresh_token || 'refresh_' + Date.now()
        );
      } else if (mode === 'login') {
        // 2b. Login: Fetch existing Supabase session
        Alert.alert(
          'Phone Verified ✅',
          'Your phone number has been verified. Please enter your email and password to complete login.',
          [{ text: 'OK', onPress: () => navigation.navigate('Login') }]
        );
      }
    } catch (e: any) {
      const msg = e.message?.toLowerCase() || '';
      if (msg.includes('invalid') || msg.includes('wrong') || msg.includes('mismatch')) {
        Alert.alert('Wrong OTP', 'The code you entered is incorrect. Please try again.');
      } else if (msg.includes('expired')) {
        Alert.alert('OTP Expired', 'This OTP has expired. Please request a new one.');
      } else {
        Alert.alert('Verification Failed', e.message || 'Could not verify OTP. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (timer > 0) return;
    setResending(true);
    try {
      Alert.alert('Resend OTP', 'Please go back and request a new OTP.');
    } finally {
      setResending(false);
      setTimer(30);
    }
  };

  const otpCode = otp.join('');

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      <View style={styles.inner}>
        {/* Header */}
        <Text style={styles.emoji}>📱</Text>
        <Text style={[styles.title, { color: theme.colors.text }]}>Verify Your Number</Text>
        <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
          We sent a 6-digit OTP to
        </Text>
        <Text style={[styles.phone, { color: theme.colors.primary }]}>{phoneNumber}</Text>

        {/* OTP Input Boxes */}
        <View style={styles.otpRow}>
          {otp.map((digit, idx) => (
            <TextInput
              key={idx}
              ref={(el) => { inputRefs.current[idx] = el; }}
              style={[
                styles.otpBox,
                {
                  backgroundColor: theme.colors.inputBg,
                  borderColor: digit ? theme.colors.primary : theme.colors.border,
                  color: theme.colors.text,
                },
              ]}
              value={digit}
              onChangeText={(v) => handleOtpChange(v.slice(-1), idx)}
              onKeyPress={(e) => handleKeyPress(e, idx)}
              keyboardType="number-pad"
              maxLength={1}
              textAlign="center"
              selectTextOnFocus
            />
          ))}
        </View>

        {/* Verify Button */}
        <TouchableOpacity
          style={[
            styles.verifyBtn,
            {
              backgroundColor: otpCode.length === 6 ? theme.colors.primary : theme.colors.border,
              opacity: loading ? 0.7 : 1,
            },
          ]}
          onPress={() => handleVerify(otpCode)}
          disabled={loading || otpCode.length !== 6}
        >
          {loading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.verifyText}>Verify OTP</Text>
          )}
        </TouchableOpacity>

        {/* Resend */}
        <TouchableOpacity
          onPress={handleResend}
          disabled={timer > 0 || resending}
          style={styles.resendWrapper}
        >
          <Text style={{ color: theme.colors.textSecondary, fontSize: 14 }}>
            Didn't receive the OTP?{' '}
            <Text
              style={{
                color: timer > 0 ? theme.colors.border : theme.colors.primary,
                fontWeight: '600',
              }}
            >
              {timer > 0 ? `Resend in ${timer}s` : 'Resend OTP'}
            </Text>
          </Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  inner: {
    flex: 1,
    paddingHorizontal: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emoji: {
    fontSize: 56,
    marginBottom: 16,
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    textAlign: 'center',
  },
  phone: {
    fontSize: 18,
    fontWeight: '700',
    marginTop: 4,
    marginBottom: 36,
  },
  otpRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 36,
  },
  otpBox: {
    width: 48,
    height: 56,
    borderRadius: 14,
    borderWidth: 2,
    fontSize: 24,
    fontWeight: '700',
  },
  verifyBtn: {
    width: '100%',
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
    marginBottom: 20,
  },
  verifyText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
  },
  resendWrapper: {
    paddingVertical: 8,
  },
});
