import { Settings } from "lucide-react";

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-accent">Settings</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          Settings
        </h1>
        <p className="mt-2 text-sm text-muted sm:text-base">
          Manage your account, notifications, and workspace preferences.
        </p>
      </div>

      <div className="panel flex min-h-72 flex-col items-center justify-center px-6 py-12 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-accent-soft text-accent">
          <Settings size={26} />
        </div>
        <h2 className="mt-5 text-lg font-semibold text-foreground">Settings page placeholder</h2>
        <p className="mt-2 max-w-md text-sm text-muted">
          We’ll add profile and preference controls here in a later stage, while keeping the same dark design system.
        </p>
      </div>
    </div>
  );
}
