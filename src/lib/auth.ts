"use client";

import { useMemo, useSyncExternalStore } from "react";
import { parseSettings, saveSettings, SETTINGS_KEY, type SettingsState } from "@/lib/profile";

export type AuthUser = {
  name: string;
  email: string;
  company: string;
  role: string;
};

export type AuthState = {
  user: AuthUser | null;
  isSignedIn: boolean;
};

export type SignInInput = {
  email: string;
  password: string;
};

export type SignUpInput = {
  name: string;
  email: string;
  company: string;
  password: string;
  confirmPassword: string;
  acceptTerms: boolean;
};

export type AuthResult =
  | { ok: true; user: AuthUser }
  | { ok: false; error: string };

type Account = AuthUser & { passwordHash: string };

type Session = {
  user: AuthUser;
  signedInAt: string;
};

const SESSION_KEY = "trustflow-auth-session-v1";
const ACCOUNTS_KEY = "trustflow-auth-accounts-v1";
const authEvent = "trustflow-auth-updated";
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const demoAccount: Account = {
  name: "John Adeyemi",
  email: "john@trustflow.app",
  company: "TrustFlow Demo",
  role: "Admin",
  passwordHash: hashPassword("demo1234"),
};

function hashPassword(password: string) {
  // Demo-only, non-cryptographic hash. This is not real authentication.
  let hash = 5381;
  for (let i = 0; i < password.length; i += 1) {
    hash = (hash * 33) ^ password.charCodeAt(i);
  }
  return String(hash >>> 0);
}

function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function saveAccounts(accounts: Account[]) {
  try {
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
  } catch {
    // Storage can be unavailable in private browsing; state still works in memory.
  }
}

function getAccounts(): Account[] {
  const stored = readJSON<Account[] | null>(ACCOUNTS_KEY, null);
  const accounts = Array.isArray(stored)
    ? stored.filter(
        (account) =>
          account &&
          typeof account.email === "string" &&
          typeof account.passwordHash === "string",
      )
    : [];

  if (accounts.length === 0) {
    const seeded = [demoAccount];
    saveAccounts(seeded);
    return seeded;
  }

  return accounts;
}

function toPublicUser(account: Account): AuthUser {
  return {
    name: account.name,
    email: account.email,
    company: account.company,
    role: account.role,
  };
}

function writeSession(user: AuthUser) {
  const session: Session = {
    user,
    signedInAt: new Date().toISOString(),
  };

  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } catch {
    return false;
  }

  let currentSettingsRaw = "";
  try {
    currentSettingsRaw = localStorage.getItem(SETTINGS_KEY) ?? "";
  } catch {
    // Use defaults below if settings cannot be read.
  }

  const currentSettings: SettingsState = parseSettings(currentSettingsRaw);
  saveSettings({
    ...currentSettings,
    name: user.name,
    email: user.email,
    company: user.company,
    role: user.role,
  });

  window.dispatchEvent(new Event(authEvent));
  return true;
}

export function signIn({ email, password }: SignInInput): AuthResult {
  const normalizedEmail = normalizeEmail(email);

  if (!emailPattern.test(normalizedEmail)) {
    return { ok: false, error: "Enter a valid email address." };
  }
  if (!password) {
    return { ok: false, error: "Enter your password." };
  }

  const account = getAccounts().find(
    (item) => normalizeEmail(item.email) === normalizedEmail,
  );

  if (!account) {
    return {
      ok: false,
      error: "No account found for that email. Create one or use the demo account.",
    };
  }
  if (account.passwordHash !== hashPassword(password)) {
    return { ok: false, error: "Incorrect password. Try again." };
  }

  const user = toPublicUser(account);
  if (!writeSession(user)) {
    return { ok: false, error: "Browser storage is unavailable. Enable local storage to continue." };
  }
  return { ok: true, user };
}

export function signUp({
  name,
  email,
  company,
  password,
  confirmPassword,
  acceptTerms,
}: SignUpInput): AuthResult {
  const cleanName = name.trim();
  const cleanCompany = company.trim();
  const normalizedEmail = normalizeEmail(email);

  if (cleanName.length < 2) {
    return { ok: false, error: "Enter your full name." };
  }
  if (!emailPattern.test(normalizedEmail)) {
    return { ok: false, error: "Enter a valid email address." };
  }
  if (password.length < 6) {
    return { ok: false, error: "Use at least 6 characters for your password." };
  }
  if (password !== confirmPassword) {
    return { ok: false, error: "Passwords do not match." };
  }
  if (!acceptTerms) {
    return { ok: false, error: "Please accept the demo terms to continue." };
  }

  const accounts = getAccounts();
  if (accounts.some((account) => normalizeEmail(account.email) === normalizedEmail)) {
    return { ok: false, error: "An account already exists for that email. Try signing in." };
  }

  const account: Account = {
    name: cleanName,
    email: normalizedEmail,
    company: cleanCompany || "Personal",
    role: "Member",
    passwordHash: hashPassword(password),
  };

  saveAccounts([...accounts, account]);
  const user = toPublicUser(account);
  if (!writeSession(user)) {
    return { ok: false, error: "Browser storage is unavailable. Enable local storage to continue." };
  }
  return { ok: true, user };
}

export function continueAsDemo(): AuthResult {
  return signIn({ email: "john@trustflow.app", password: "demo1234" });
}

export function signOut() {
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch {
    // Nothing to clear if storage is unavailable.
  }
  window.dispatchEvent(new Event(authEvent));
}

function parseSession(raw: string): AuthState {
  if (!raw) return { user: null, isSignedIn: false };

  try {
    const session = JSON.parse(raw) as Partial<Session>;
    const storedUser = session.user;
    if (!storedUser || typeof storedUser.email !== "string") {
      return { user: null, isSignedIn: false };
    }

    return {
      user: {
        name: storedUser.name || "TrustFlow User",
        email: storedUser.email,
        company: storedUser.company || "TrustFlow Demo",
        role: storedUser.role || "Member",
      },
      isSignedIn: true,
    };
  } catch {
    return { user: null, isSignedIn: false };
  }
}

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(authEvent, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(authEvent, callback);
  };
}

function getSnapshot() {
  try {
    return localStorage.getItem(SESSION_KEY) ?? "";
  } catch {
    return "";
  }
}

function getServerSnapshot() {
  return "";
}

export function useAuth() {
  const raw = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  return useMemo(() => parseSession(raw), [raw]);
}
