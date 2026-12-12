/**
 * Decrypts the API base URL produced by scripts/encrypt-api-url.js.
 * Blob format (base64): salt(16) | iv(12) | AES-GCM ciphertext.
 */
const PBKDF2_ITERATIONS = 600000;

export const ENCRYPTED_API_URL = process.env.REACT_APP_ENCRYPTED_API_URL;

function fromBase64(b64) {
  return Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
}

/**
 * Returns the API base URL, or rejects if the password is wrong
 * (AES-GCM authentication fails).
 */
export async function decryptApiUrl(blob, password) {
  const { subtle } = crypto;
  const bytes = fromBase64(blob);
  const salt = bytes.slice(0, 16);
  const iv = bytes.slice(16, 28);
  const ciphertext = bytes.slice(28);

  const material = await subtle.importKey(
    'raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveKey']
  );
  const key = await subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations: PBKDF2_ITERATIONS, hash: 'SHA-256' },
    material,
    { name: 'AES-GCM', length: 256 },
    false,
    ['decrypt']
  );
  const plain = await subtle.decrypt({ name: 'AES-GCM', iv }, key, ciphertext);
  return new TextDecoder().decode(plain);
}
