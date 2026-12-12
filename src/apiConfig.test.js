/**
 * @jest-environment node
 */
import { webcrypto } from 'crypto';
import { decryptApiUrl } from './apiConfig';
import { encryptApiUrl } from '../scripts/encrypt-api-url';

// Jest 27 does not expose Web Crypto; browsers do.
globalThis.crypto = globalThis.crypto || webcrypto;

const URL = 'https://example.test/api:abc';

test('decrypts the API URL with the right password', async () => {
  const blob = await encryptApiUrl(URL, 'correct horse');
  expect(await decryptApiUrl(blob, 'correct horse')).toBe(URL);
});

test('rejects a wrong password', async () => {
  const blob = await encryptApiUrl(URL, 'correct horse');
  await expect(decryptApiUrl(blob, 'wrong')).rejects.toThrow();
});

test('ciphertext does not contain the URL in clear', async () => {
  const blob = await encryptApiUrl(URL, 'correct horse');
  expect(blob).not.toContain('example.test');
  expect(Buffer.from(blob, 'base64').toString('latin1')).not.toContain('example.test');
});
