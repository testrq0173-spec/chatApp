import { Platform } from 'react-native';
import { initializeApp, getApps, getApp, FirebaseApp } from '@firebase/app';
import {
  initializeAuth,
  inMemoryPersistence,
  signInWithPhoneNumber,
  ConfirmationResult,
  Auth,
  getAuth,
  ApplicationVerifier,
} from '@firebase/auth';

export const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY || '',
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN || '',
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID || '',
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID || '',
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || '',
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET || '',
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey &&
  firebaseConfig.projectId &&
  !firebaseConfig.apiKey.includes('your_firebase')
);

let _firebaseAuth: Auth | null = null;

export const getFirebaseAuth = (): Auth | null => {
  if (!isFirebaseConfigured) return null;
  if (_firebaseAuth) return _firebaseAuth;

  try {
    const app: FirebaseApp = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

    try {
      _firebaseAuth = initializeAuth(app, {
        persistence: inMemoryPersistence,
      });
    } catch (e: any) {
      if (
        e.code === 'auth/already-initialized' ||
        (e.message || '').includes('already initialized')
      ) {
        _firebaseAuth = getAuth(app);
      } else {
        throw e;
      }
    }

    return _firebaseAuth;
  } catch (e: any) {
    console.warn('[Firebase] Initialization failed:', e.message);
    return null;
  }
};

/**
 * Send OTP via Firebase Phone Auth with reCAPTCHA verifier for React Native / Expo.
 */
export const sendOTP = async (
  phoneNumber: string,
  appVerifier: ApplicationVerifier
): Promise<{ confirmationResult: ConfirmationResult | null; error?: string }> => {
  if (!isFirebaseConfigured) {
    return {
      confirmationResult: null,
      error:
        'Firebase is not configured. Add your EXPO_PUBLIC_FIREBASE_* keys to mobile/.env from Firebase Console → Project Settings.',
    };
  }

  if (!appVerifier) {
    return {
      confirmationResult: null,
      error: 'reCAPTCHA verifier is not ready. Please try again in a moment.',
    };
  }

  try {
    const auth = getFirebaseAuth();
    if (!auth) {
      return { confirmationResult: null, error: 'Firebase Auth could not be initialized.' };
    }

    const confirmationResult = await signInWithPhoneNumber(auth, phoneNumber, appVerifier);
    return { confirmationResult };
  } catch (e: any) {
    console.error('[Firebase OTP Error]', e);
    const msg = (e.message || e.code || '').toLowerCase();
    if (msg.includes('invalid-phone-number') || msg.includes('invalid phone')) {
      return {
        confirmationResult: null,
        error: 'Invalid phone number format. Use international format like +91 9876543210.',
      };
    }
    if (msg.includes('quota-exceeded') || msg.includes('too-many-requests')) {
      return {
        confirmationResult: null,
        error: 'Too many OTP requests. Please wait a few minutes before trying again.',
      };
    }
    if (msg.includes('captcha') || msg.includes('recaptcha')) {
      return {
        confirmationResult: null,
        error: 'reCAPTCHA check failed. Please try again.',
      };
    }
    return { confirmationResult: null, error: e.message || 'Failed to send OTP. Please try again.' };
  }
};

/**
 * Verify the OTP code entered by the user.
 */
export const verifyOTP = async (
  confirmationResult: ConfirmationResult,
  code: string
): Promise<{ success: boolean; error?: string }> => {
  try {
    if (!confirmationResult) {
      return { success: false, error: 'Invalid session. Please request a new OTP.' };
    }
    await confirmationResult.confirm(code);
    return { success: true };
  } catch (e: any) {
    const msg = (e.message || e.code || '').toLowerCase();
    if (msg.includes('invalid') || msg.includes('wrong') || msg.includes('mismatch')) {
      return { success: false, error: 'Incorrect OTP. Please check and try again.' };
    }
    if (msg.includes('expired')) {
      return { success: false, error: 'OTP has expired. Please request a new one.' };
    }
    return { success: false, error: 'OTP verification failed. Please try again.' };
  }
};
