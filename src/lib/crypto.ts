import { VaultCredentials } from "@/types/vault";

const KEY_STORAGE_KEY = "calmvault_enc_key";

export const bufToB64 = (buf: ArrayBuffer | Uint8Array): string => {
  const bytes = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  let binary = "";
  bytes.forEach((b) => (binary += String.fromCharCode(b)));
  return btoa(binary);
};

export const b64ToBuf = (b64: string): Uint8Array => {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
};

export const generateSalt = (): string => {
  return bufToB64(crypto.getRandomValues(new Uint8Array(16)));
};

export async function importEncryptionKey(rawKeyB64: string): Promise<CryptoKey> {
  return crypto.subtle.importKey("raw", Buffer.from(b64ToBuf(rawKeyB64)), { name: "AES-GCM" }, false, [
    "encrypt",
    "decrypt",
  ]);
}

export function saveKeyToSession(rawKeyB64: string) {
  if (typeof window !== "undefined") {
    sessionStorage.setItem(KEY_STORAGE_KEY, rawKeyB64);
  }
}

export function clearKeyFromSession() {
  if (typeof window !== "undefined") {
    sessionStorage.removeItem(KEY_STORAGE_KEY);
  }
}

export async function restoreKeyFromSession(): Promise<CryptoKey | null> {
  if (typeof window === "undefined") return null;
  const rawKeyB64 = sessionStorage.getItem(KEY_STORAGE_KEY);
  if (!rawKeyB64) return null;

  try {
    return await importEncryptionKey(rawKeyB64);
  } catch {
    sessionStorage.removeItem(KEY_STORAGE_KEY);
    return null;
  }
}

export async function deriveKeys(password: string, saltB64: string) {
  const enc = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, [
    "deriveBits",
  ]);

  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt: Buffer.from(b64ToBuf(saltB64)), iterations: 100000, hash: "SHA-256" },
    keyMaterial,
    512,
  );

  const encKeyBytes = bits.slice(0, 32);
  const authKeyBytes = bits.slice(32, 64);

  const encryptionKey = await crypto.subtle.importKey(
    "raw",
    encKeyBytes,
    { name: "AES-GCM" },
    false,
    ["encrypt", "decrypt"],
  );

  const authHashBuf = await crypto.subtle.digest("SHA-256", authKeyBytes);
  const authHash = bufToB64(authHashBuf);
  const rawKeyB64 = bufToB64(encKeyBytes);

  return { encryptionKey, authHash, rawKeyB64 };
}

export async function encryptEntry(key: CryptoKey, data: VaultCredentials) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const encoded = new TextEncoder().encode(JSON.stringify(data));
  const ciphertext = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, encoded);

  return {
    encryptedData: bufToB64(ciphertext),
    iv: bufToB64(iv),
  };
}

export async function decryptEntry(
  key: CryptoKey,
  encryptedData: string,
  iv: string,
): Promise<VaultCredentials> {
  const decrypted = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: Buffer.from(b64ToBuf(iv)) },
    key,
    Buffer.from(b64ToBuf(encryptedData)),
  );
  return JSON.parse(new TextDecoder().decode(decrypted));
}
