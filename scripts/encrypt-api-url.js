/**
 * Build-time helper: encrypts the API base URL with the dashboard password
 * and writes it to .env.local as REACT_APP_ENCRYPTED_API_URL, so neither the
 * URL nor the password ends up in clear in the published bundle.
 *
 * Usage: API_BASE_URL=... DASHBOARD_PASSWORD=... node scripts/encrypt-api-url.js
 *
 * Blob format (base64): salt(16) | iv(12) | AES-GCM ciphertext.
 * Must stay in sync with src/apiConfig.js.
 */
const fs = require('fs');
const path = require('path');

const PBKDF2_ITERATIONS = 600000;
const { webcrypto } = require('crypto');
const { subtle } = webcrypto;

async function deriveKey(password, salt) {
  const material = await subtle.importKey(
    'raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveKey']
  );
  return subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations: PBKDF2_ITERATIONS, hash: 'SHA-256' },
    material,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt']
  );
}

/** Returns the base64 blob holding `url` encrypted with `password`. */
async function encryptApiUrl(url, password) {
  const salt = webcrypto.getRandomValues(new Uint8Array(16));
  const iv = webcrypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(password, salt);
  const ciphertext = await subtle.encrypt(
    { name: 'AES-GCM', iv }, key, new TextEncoder().encode(url)
  );
  return Buffer.concat([salt, iv, Buffer.from(ciphertext)]).toString('base64');
}

async function main() {
  const { API_BASE_URL, DASHBOARD_PASSWORD } = process.env;
  if (!API_BASE_URL || !DASHBOARD_PASSWORD) {
    console.error('API_BASE_URL and DASHBOARD_PASSWORD must be set.');
    process.exit(1);
  }
  const blob = await encryptApiUrl(API_BASE_URL, DASHBOARD_PASSWORD);
  const envFile = path.join(__dirname, '..', '.env.local');
  fs.writeFileSync(envFile, `REACT_APP_ENCRYPTED_API_URL=${blob}\n`);
  console.log(`Encrypted API URL written to ${envFile}`);
}

if (require.main === module) {
  main();
}

module.exports = { encryptApiUrl };
