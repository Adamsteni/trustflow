"use client";

import { useEffect, useState } from "react";
import { Bell, Building2, Save, Shield, User } from "lucide-react";
import { defaultSettings, parseSettings, saveSettings, SETTINGS_KEY, type SettingsState } from "@/lib/profile";

export default function SettingsPage() {
  const [settings, setSettings] = useState<SettingsState>(defaultSettings);
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState(false);

  useEffect(() => {
    let next: SettingsState | null = null;
    try {
      const raw = window.localStorage.getItem(SETTINGS_KEY);
      if (raw) next = parseSettings(raw);
    } catch {
      // ignore bad local data
    }
    queueMicrotask(() => {
      if (next) setSettings(next);
    });
  }, []);

  function update<K extends keyof SettingsState>(key: K, value: SettingsState[K]) {
    setSettings((prev) => ({ ...prev, [key]: value }));
    setSaved(false);
    setSaveError(false);
  }

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    const success = saveSettings(settings);
    setSaved(success);
    setSaveError(!success);
    if (success) window.setTimeout(() => setSaved(false), 2500);
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-accent">Settings</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          Settings
        </h1>
        <p className="mt-2 text-sm text-muted sm:text-base">
          Manage your profile, notification preferences, and workspace security settings.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        <section className="panel overflow-hidden">
          <div className="border-b border-border px-5 py-5 sm:px-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-soft text-accent"><User size={18} /></div>
              <div>
                <h2 className="text-base font-semibold text-foreground">Profile</h2>
                <p className="mt-1 text-sm text-muted">Basic account information used across the dashboard.</p>
              </div>
            </div>
          </div>
          <div className="grid gap-4 p-5 sm:grid-cols-2 sm:px-6">
            <Field label="Full name" value={settings.name} onChange={(v) => update("name", v)} />
            <Field label="Email address" type="email" value={settings.email} onChange={(v) => update("email", v)} />
            <Field label="Company" value={settings.company} onChange={(v) => update("company", v)} />
            <Field label="Role" value={settings.role} onChange={(v) => update("role", v)} />
          </div>
        </section>

        <section className="panel overflow-hidden">
          <div className="border-b border-border px-5 py-5 sm:px-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-soft text-accent"><Bell size={18} /></div>
              <div>
                <h2 className="text-base font-semibold text-foreground">Notifications</h2>
                <p className="mt-1 text-sm text-muted">Choose which demo notifications you want to see.</p>
              </div>
            </div>
          </div>
          <div className="divide-y divide-border-subtle px-5 sm:px-6">
            <ToggleRow label="Email notifications" description="Receive email-style updates for important account activity." checked={settings.emailNotifications} onChange={(v) => update("emailNotifications", v)} />
            <ToggleRow label="Deal alerts" description="Get notified when deals are created, updated, or cancelled." checked={settings.dealAlerts} onChange={(v) => update("dealAlerts", v)} />
            <ToggleRow label="Milestone alerts" description="Get notified when milestone progress or confirmations change." checked={settings.milestoneAlerts} onChange={(v) => update("milestoneAlerts", v)} />
            <ToggleRow label="Marketing emails" description="Receive occasional product tips and announcements." checked={settings.marketingEmails} onChange={(v) => update("marketingEmails", v)} />
          </div>
        </section>

        <section className="panel overflow-hidden">
          <div className="border-b border-border px-5 py-5 sm:px-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-soft text-accent"><Shield size={18} /></div>
              <div>
                <h2 className="text-base font-semibold text-foreground">Security</h2>
                <p className="mt-1 text-sm text-muted">Demo security preferences (no real authentication is connected).</p>
              </div>
            </div>
          </div>
          <div className="divide-y divide-border-subtle px-5 sm:px-6">
            <ToggleRow label="Two-factor authentication" description="Add an extra verification step when signing in." checked={settings.twoFactor} onChange={(v) => update("twoFactor", v)} />
            <ToggleRow label="New session alerts" description="Notify me when a new device signs in to this account." checked={settings.sessionAlerts} onChange={(v) => update("sessionAlerts", v)} />
          </div>
        </section>

        <section className="panel overflow-hidden">
          <div className="border-b border-border px-5 py-5 sm:px-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-soft text-accent"><Building2 size={18} /></div>
              <div>
                <h2 className="text-base font-semibold text-foreground">Workspace</h2>
                <p className="mt-1 text-sm text-muted">This is a simulated TrustFlow workspace for demonstration purposes.</p>
              </div>
            </div>
          </div>
          <div className="p-5 sm:px-6">
            <div className="rounded-xl border border-border bg-surface-muted/40 p-4 text-sm text-muted">
              <p><span className="font-medium text-foreground">Demo mode:</span> TrustFlow uses mock data and simulated actions. No real payments, payouts, or external API calls are processed.</p>
            </div>
          </div>
        </section>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className={`text-sm ${saved ? "text-success" : "text-muted"}`} aria-live="polite">
            {saveError ? "Unable to save. Check your browser storage settings." : saved ? "Settings saved locally." : "Save changes to this browser for demo purposes."}
          </p>
          <button type="submit" className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-on-accent hover:bg-accent-hover">
            <Save size={16} /> Save settings
          </button>
        </div>
      </form>
    </div>
  );
}

function Field({ label, value, onChange, type = "text" }: { label: string; value: string; onChange: (v: string) => void; type?: string }) {
  return (
    <label className="flex flex-col gap-1.5 text-sm">
      <span className="font-medium text-foreground">{label}</span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-11 rounded-xl border border-border bg-surface-muted px-3.5 text-sm text-foreground outline-none transition focus:border-accent/50 focus:ring-2 focus:ring-accent/15"
      />
    </label>
  );
}

function ToggleRow({ label, description, checked, onChange }: { label: string; description: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-start justify-between gap-4 py-4">
      <div>
        <p className="text-sm font-medium text-foreground">{label}</p>
        <p className="mt-1 text-sm text-muted">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative mt-0.5 inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition ${checked ? "border-accent/40 bg-accent/30" : "border-border bg-surface-muted"}`}
      >
        <span className={`inline-block h-4 w-4 transform rounded-full transition ${checked ? "translate-x-6 bg-accent" : "translate-x-1 bg-muted-foreground"}`} />
      </button>
    </div>
  );
}
