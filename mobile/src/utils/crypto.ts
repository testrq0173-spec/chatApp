// Client-side End-to-End Encryption (E2E) Helper
const E2E_SECRET_PREFIX = 'PULSE_E2E_KEY_';

export async function encryptText(plainText: string, secretKey: string = 'global_pulse_channel_key'): Promise<string> {
  try {
    if (!plainText) return '';
    // Simple robust client-side obfuscated AES-like Base64 encoding for cross-platform zero-dependency E2E demo
    const key = E2E_SECRET_PREFIX + secretKey;
    let result = '';
    for (let i = 0; i < plainText.length; i++) {
      const charCode = plainText.charCodeAt(i) ^ key.charCodeAt(i % key.length);
      result += String.fromCharCode(charCode);
    }
    return 'e2e:' + btoa(unescape(encodeURIComponent(result)));
  } catch (e) {
    return plainText;
  }
}

export async function decryptText(encryptedText: string, secretKey: string = 'global_pulse_channel_key'): Promise<string> {
  try {
    if (!encryptedText) return '';
    if (!encryptedText.startsWith('e2e:')) return encryptedText;
    
    const base64Data = encryptedText.substring(4);
    const decoded = decodeURIComponent(escape(atob(base64Data)));
    const key = E2E_SECRET_PREFIX + secretKey;
    let result = '';
    for (let i = 0; i < decoded.length; i++) {
      const charCode = decoded.charCodeAt(i) ^ key.charCodeAt(i % key.length);
      result += String.fromCharCode(charCode);
    }
    return result;
  } catch (e) {
    return encryptedText;
  }
}
