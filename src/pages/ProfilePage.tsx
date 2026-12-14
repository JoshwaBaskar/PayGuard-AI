import React, { useState } from 'react';
import { Save, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { formatFullDateTime } from '../utils/formatters';

export function ProfilePage() {
  const { user, session, updateProfile } = useAuth();
  const { showToast } = useToast();

  const [fullName, setFullName] = useState(user?.fullName || '');
  const [department, setDepartment] = useState(user?.department || '');
  const [mfaEnabled, setMfaEnabled] = useState(user?.mfaEnabled ?? true);

  if (!user) {
    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center max-w-md mx-auto">
        <h1 className="text-lg font-semibold text-slate-900">Not Signed In</h1>
        <p className="text-xs text-slate-500 mt-1">
          Sign in to view and update your account settings.
        </p>
      </div>
    );
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateProfile({ fullName, department, mfaEnabled });
    showToast('Profile saved', 'Your account details have been updated.');
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Your Profile
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Update your name, team department, and two-step verification preference
        </p>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <div className="text-lg font-bold text-slate-900">{user.fullName}</div>
            <div className="text-xs text-slate-500">
              {user.email} · <span className="font-mono font-semibold text-slate-700">{user.role}</span>
            </div>
          </div>
          <div className="text-xs text-slate-500 font-mono tabular-nums">
            Last Sign-In: {formatFullDateTime(user.lastLoginAt)}
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-medium text-slate-700 mb-1.5">Full Name *</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full h-9 px-3 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-medium text-slate-700 mb-1.5">Team / Department *</label>
              <input
                type="text"
                required
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full h-9 px-3 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-medium text-slate-700 mb-1.5">
                Assigned Role (Managed by Admin)
              </label>
              <input
                type="text"
                disabled
                value={user.role}
                className="w-full h-9 px-3 text-sm font-mono bg-slate-100 border border-slate-200 rounded-lg text-slate-600"
              />
            </div>

            <div>
              <label className="block font-medium text-slate-700 mb-1.5">User ID</label>
              <input
                type="text"
                disabled
                value={user.id}
                className="w-full h-9 px-3 text-sm font-mono bg-slate-100 border border-slate-200 rounded-lg text-slate-600"
              />
            </div>
          </div>

          <label className="flex items-center gap-2.5 text-xs text-slate-700 cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={mfaEnabled}
              onChange={(e) => setMfaEnabled(e.target.checked)}
              className="rounded border-slate-300 text-blue-600 focus:ring-blue-600"
            />
            Require Multi-Factor Authentication (MFA) on sign-in
          </label>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Save className="w-3.5 h-3.5" />
              Save Changes
            </button>
          </div>
        </form>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
          <ShieldCheck className="w-4 h-4 text-blue-600" />
          Session Details
        </div>
        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs border-t border-slate-100 pt-3">
          <div>
            <dt className="text-slate-500">Session Type</dt>
            <dd className="font-semibold text-slate-900 mt-0.5">
              {session?.isDemoSession ? 'Demo Workspace (Spring Boot Offline)' : 'Live JWT Session'}
            </dd>
          </div>
          <div>
            <dt className="text-slate-500">Session Expires</dt>
            <dd className="font-mono tabular-nums text-slate-900 mt-0.5">
              {session ? formatFullDateTime(session.expiresAt) : '—'}
            </dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
