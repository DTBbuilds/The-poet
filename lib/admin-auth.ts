"use client";

import { GitHubConfig } from "./github";

const STORAGE_KEY = "poet_admin_config";
const PIN_HASH_KEY = "poet_admin_pin_hash";
const SESSION_KEY = "poet_admin_session";
const SESSION_DURATION = 30 * 60 * 1000; // 30 minutes

// Simple hash function for PIN (not cryptographically secure, but adequate for local storage)
async function hashPin(pin: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(pin + "poet_salt_2024");
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
}

// Encrypt config with PIN-derived key
async function encryptConfig(
  config: GitHubConfig,
  pin: string
): Promise<string> {
  const key = await deriveKey(pin);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const encoder = new TextEncoder();
  const data = encoder.encode(JSON.stringify(config));

  const encrypted = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    key,
    data
  );

  const combined = new Uint8Array(iv.length + encrypted.byteLength);
  combined.set(iv);
  combined.set(new Uint8Array(encrypted), iv.length);

  return btoa(String.fromCharCode.apply(null, Array.from(combined)));
}

// Decrypt config with PIN-derived key
async function decryptConfig(
  encryptedData: string,
  pin: string
): Promise<GitHubConfig | null> {
  try {
    const key = await deriveKey(pin);
    const combined = new Uint8Array(
      atob(encryptedData)
        .split("")
        .map((c) => c.charCodeAt(0))
    );

    const iv = combined.slice(0, 12);
    const data = combined.slice(12);

    const decrypted = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv },
      key,
      data
    );

    const decoder = new TextDecoder();
    return JSON.parse(decoder.decode(decrypted));
  } catch {
    return null;
  }
}

async function deriveKey(pin: string): Promise<CryptoKey> {
  const encoder = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    encoder.encode(pin),
    "PBKDF2",
    false,
    ["deriveKey"]
  );

  return crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt: encoder.encode("poet_blog_salt"),
      iterations: 100000,
      hash: "SHA-256",
    },
    keyMaterial,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"]
  );
}

// Check if GitHub config is set up (encrypted)
export function isConfigured(): boolean {
  if (typeof window === "undefined") return false;
  return localStorage.getItem(STORAGE_KEY) !== null;
}

// Check if PIN is set
export function isPinSet(): boolean {
  if (typeof window === "undefined") return false;
  return localStorage.getItem(PIN_HASH_KEY) !== null;
}

// Check if session is valid
export function isSessionValid(): boolean {
  if (typeof window === "undefined") return false;
  const session = localStorage.getItem(SESSION_KEY);
  if (!session) return false;

  try {
    const { expiry } = JSON.parse(session);
    return Date.now() < expiry;
  } catch {
    return false;
  }
}

// Create session
function createSession(): void {
  const session = {
    expiry: Date.now() + SESSION_DURATION,
  };
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

// Extend session
export function extendSession(): void {
  if (isSessionValid()) {
    createSession();
  }
}

// Clear session
export function clearSession(): void {
  localStorage.removeItem(SESSION_KEY);
}

// Set up PIN and encrypt config
export async function setupPin(
  config: GitHubConfig,
  pin: string
): Promise<void> {
  const pinHash = await hashPin(pin);
  const encryptedConfig = await encryptConfig(config, pin);

  localStorage.setItem(PIN_HASH_KEY, pinHash);
  localStorage.setItem(STORAGE_KEY, encryptedConfig);
  createSession();
}

// Verify PIN and get config
export async function verifyPin(pin: string): Promise<GitHubConfig | null> {
  const storedHash = localStorage.getItem(PIN_HASH_KEY);
  const encryptedConfig = localStorage.getItem(STORAGE_KEY);

  if (!storedHash || !encryptedConfig) return null;

  const pinHash = await hashPin(pin);
  if (pinHash !== storedHash) return null;

  const config = await decryptConfig(encryptedConfig, pin);
  if (config) {
    createSession();
  }
  return config;
}

// Get stored config (legacy - for migration)
export function getStoredConfig(): GitHubConfig | null {
  if (typeof window === "undefined") return null;

  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) return null;

  // Check if it's encrypted (base64) or plain JSON
  try {
    const parsed = JSON.parse(stored);
    // If it parses as JSON with token, it's legacy unencrypted
    if (parsed.token) {
      return parsed;
    }
  } catch {
    // It's encrypted, need PIN to decrypt
  }

  return null;
}

// Store config (legacy - for initial setup before PIN)
export function storeConfig(config: GitHubConfig): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
}

// Clear all auth data
export function clearConfig(): void {
  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem(PIN_HASH_KEY);
  localStorage.removeItem(SESSION_KEY);
}

// Check if authenticated (has valid session or legacy config)
export function isAuthenticated(): boolean {
  return isSessionValid() || getStoredConfig() !== null;
}
