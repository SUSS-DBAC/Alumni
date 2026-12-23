// Antom sandbox helpers: RSA256 signing / verification via WebCrypto.
export const ANTOM_CLIENT_ID = 'SANDBOX_5YJ06S310SJV01411';
export const ANTOM_GATEWAY = 'https://open-sea-global.alipay.com';
export const ANTOM_PUBLIC_KEY_B64 = 'MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAn98CMoxC6kcaAcC8w9M+AHG6P7ljL9CZY2R7Cahkm6zKBqEUQDsel2XHjZ+eHvJ7mrAYFI63NF4fSi8zmDVUZ1QvpbR1KuBWdc2KUw1hwI5Ve5ya4T6koBuWYazc9OH8zObSB4CCWWhmzfz/3BhEl4qO3h/Iad6dElZcS/3XY2viZ7tdSrCaZvAKsuindEtQzOxX8djR/j4z7fCvVzF22YOvOUkpClUsAe5SkcIQoVuoh9dvjkemyVaXihjKRu1up5VrYSd69V42vcvoCXP0dOzT0ldBPqFIUxVSG2qZRMPQpNkpTi9faE1XKwvq1bcQhCnmWDfOqGnFeaCWqDnRtwIDAQAB';

function b64ToBytes(b64) {
  const clean = b64.replace(/-----[^-]+-----/g, '').replace(/\s+/g, '');
  const bin = atob(clean);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}
function bytesToB64(bytes) {
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin);
}
export async function importPrivateKey(pemOrB64) {
  return crypto.subtle.importKey('pkcs8', b64ToBytes(pemOrB64),
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign']);
}
export async function importPublicKey(b64) {
  return crypto.subtle.importKey('spki', b64ToBytes(b64),
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
}
export async function signContent(privateKeyPem, content) {
  const key = await importPrivateKey(privateKeyPem);
  const sig = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, new TextEncoder().encode(content));
  return encodeURIComponent(bytesToB64(new Uint8Array(sig)));
}
export async function verifySignature(content, signatureHeader) {
  const m = /signature=([^,]+)/.exec(signatureHeader || '');
  if (!m) return false;
  let sigB64 = decodeURIComponent(m[1].trim()).replace(/-/g, '+').replace(/_/g, '/');
  while (sigB64.length % 4) sigB64 += '=';
  const key = await importPublicKey(ANTOM_PUBLIC_KEY_B64);
  return crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, b64ToBytes(sigB64), new TextEncoder().encode(content));
}
export function nowIso() { return new Date().toISOString(); }
