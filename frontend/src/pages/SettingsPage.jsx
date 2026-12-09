import { useState } from 'react';
import useAuth from '../hooks/useAuth';

export default function SettingsPage() {
  const { user } = useAuth();
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [realtimeAlerts, setRealtimeAlerts] = useState(true);
  const [saved, setSaved] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="max-w-xl space-y-5">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Settings</h1>
        <p className="text-sm text-slate-500">
          Configure workspace preferences for {user?.name || 'your account'}.
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="bg-white border border-slate-200 rounded-lg p-6 space-y-4"
      >
        <label className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-slate-900">Real-time task alerts</p>
            <p className="text-xs text-slate-500">
              Receive instant notifications when tasks are assigned or updated.
            </p>
          </div>
          <input
            type="checkbox"
            checked={realtimeAlerts}
            onChange={(e) => setRealtimeAlerts(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-slate-900"
          />
        </label>

        <label className="flex items-center justify-between gap-4 pt-3 border-t border-slate-100">
          <div>
            <p className="text-sm font-medium text-slate-900">Email notifications</p>
            <p className="text-xs text-slate-500">
              Receive summary updates for assigned tasks.
            </p>
          </div>
          <input
            type="checkbox"
            checked={emailNotifications}
            onChange={(e) => setEmailNotifications(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-slate-900"
          />
        </label>

        <div className="pt-3 flex items-center justify-between">
          {saved ? (
            <span className="text-xs font-medium text-emerald-700">
              Preferences saved.
            </span>
          ) : (
            <span />
          )}
          <button
            type="submit"
            className="px-4 py-2 bg-slate-900 text-white text-sm font-medium rounded-md hover:bg-slate-800"
          >
            Save Settings
          </button>
        </div>
      </form>
    </div>
  );
}
