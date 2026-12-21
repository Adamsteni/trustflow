"use client";

import { useMemo, useSyncExternalStore } from "react";

export type SettingsState = {
  name: string;
  email: string;
  company: string;
  role: string;
  emailNotifications: boolean;
  dealAlerts: boolean;
  milestoneAlerts: boolean;
  marketingEmails: boolean;
  twoFactor: boolean;
  sessionAlerts: boolean;
};

export const SETTINGS_KEY = "trustflow-settings-v1";
const settingsEvent = "trustflow-settings-updated";
export const defaultSettings: SettingsState = {
  name: "John Adeyemi",
  email: "john@trustflow.app",
  company: "TrustFlow Demo",
  role: "Admin",
  emailNotifications: true,
  dealAlerts: true,
  milestoneAlerts: true,
  marketingEmails: false,
  twoFactor: true,
  sessionAlerts: true,
};

function getSnapshot() {
  try { return localStorage.getItem(SETTINGS_KEY) ?? ""; } catch { return ""; }
}

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(settingsEvent, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(settingsEvent, callback);
  };
}

export function parseSettings(raw: string): SettingsState {
  try {
    const stored = raw ? JSON.parse(raw) as Partial<SettingsState> : {};
    return { ...defaultSettings, ...stored, name: stored.name?.trim() || defaultSettings.name };
  } catch {
    return defaultSettings;
  }
}

export function useProfile() {
  const raw = useSyncExternalStore(subscribe, getSnapshot, () => "");
  return useMemo(() => parseSettings(raw), [raw]);
}

export function saveSettings(settings: SettingsState) {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify({ ...settings, name: settings.name.trim() || defaultSettings.name }));
    window.dispatchEvent(new Event(settingsEvent));
    return true;
  } catch {
    return false;
  }
}
