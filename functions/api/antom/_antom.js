// Antom sandbox helpers: RSA256 signing / verification via WebCrypto.
export const ANTOM_CLIENT_ID = '5YJ06S310SJV01411';
export const ANTOM_GATEWAY = 'https://open-sea-global.alipay.com';
export const ANTOM_PUBLIC_KEY_B64 = 'MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAidjAq+S4pUT/74iD/P5hyGDf1GXEdUm9vtDayuS/NqYEKFZFwXs8l1Gr+xOjdlygb885Lmn2I8AB9R5qR/jf/jdwoXOFJ5eoDDI74ynT/XDNEUrpkbacIGeaBZ0MSoKn/7sX5pyuH0prCJ+OEkxJvfFZxafl7hlPJt1P5nzkPKa5xdswTaCYjj4+W2PdxMYx9DWRM90yUrSela0iE1FLM9SveAfRRizx4wo/F8VTari/T93ndqp7ejT6RlvIYUB3z1jpU+vAoY2yr33vuAraRczy7lJbi/AlPTQs7fB1NtSQFJnu3oT3TdgsAkoed9x5OKbEscFitPbSjtYExcWXzwIDAQAB';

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
