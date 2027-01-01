const iterations = 600000;
const hex = bytes => [...bytes].map(byte => byte.toString(16).padStart(2, '0')).join('');
const bytes = value => Uint8Array.from(value.match(/.{2}/g) || [], pair => parseInt(pair, 16));

function cryptoApi() {
  if (!globalThis.crypto?.subtle) throw new Error('Cần mở EconPlay qua HTTPS hoặc localhost để sử dụng tài khoản.');
  return globalThis.crypto;
}

async function derive(password, salt, rounds) {
  const crypto = cryptoApi();
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password.normalize('NFC')), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: bytes(salt), iterations: rounds, hash: 'SHA-256' }, key, 256);
  return hex(new Uint8Array(bits));
}

export async function hashPassword(password) {
  const salt = hex(cryptoApi().getRandomValues(new Uint8Array(16)));
  return `pbkdf2-sha256$${iterations}$${salt}$${await derive(password, salt, iterations)}`;
}

export function isPasswordHash(value) {
  return typeof value === 'string' && /^pbkdf2-sha256\$\d+\$[a-f0-9]{32}\$[a-f0-9]{64}$/.test(value);
}

export async function verifyPassword(password, stored) {
  if (!isPasswordHash(stored)) return false;
  const [, rounds, salt, expected] = stored.split('$');
  const count = Number(rounds);
  if (count < 100000 || count > 2000000) return false;
  const actual = await derive(password, salt, count);
  let difference = 0;
  for (let i = 0; i < expected.length; i++) difference |= expected.charCodeAt(i) ^ actual.charCodeAt(i);
  return difference === 0;
}
