import React, { useState } from 'react';
import { RefreshCw, Save, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { usePlatformData } from '../context/PlatformDataContext';
import { useToast } from '../context/ToastContext';
import { HelpTooltip } from '../components/HelpTooltip';
import { API_CONFIG } from '../services/apiClient';

export function SettingsPage() {
  const { user } = useAuth();
  const { systemHealth, refreshHealth, addAuditEvent } = usePlatformData();
  const { showToast } = useToast();

  const [suspiciousThreshold, setSuspiciousThreshold] = useState(45);
  const [highRiskThreshold, setHighRiskThreshold] = useState(75);
  const [autoBlockCritical, setAutoBlockCritical] = useState(true);
  const [checking, setChecking] = useState(false);

  const isAdmin = user?.role === 'ADMIN';

  const handleSaveThresholds = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) {
      addAuditEvent({
        actorName: user?.fullName || 'Unknown',
        actorRole: user?.role || 'INVESTIGATOR',
        action: 'SETTINGS_MODIFY_ATTEMPT',
        resourceType: 'SETTINGS',
        resourceId: 'RISK_THRESHOLDS',
        ipAddress: '10.24.16.41',
        outcome: 'DENIED',
        details: 'Threshold modification attempted without ADMIN role.',
      });
      showToast(
        'Admin permission required',
        'Only ADMIN accounts can modify fraud risk thresholds.',
        'error'
      );
      return;
    }

    addAuditEvent({
      actorName: user.fullName,
      actorRole: user.role,
      action: 'SETTINGS_UPDATED',
      resourceType: 'SETTINGS',
      resourceId: 'RISK_THRESHOLDS',
      ipAddress: '10.24.12.14',
      outcome: 'SUCCESS',
      details: `Updated thresholds: Review >= ${suspiciousThreshold}, High Risk >= ${highRiskThreshold}, Auto-Hold = ${autoBlockCritical}`,
    });
    showToast(
      'Settings saved',
      'Your fraud scoring thresholds have been updated for this session.'
    );
  };

  const handleProbeServices = async () => {
    setChecking(true);
    await refreshHealth();
    setChecking(false);
    showToast('Connection checked', 'Refreshed service status for Spring Boot and FastAPI.', 'info');
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Settings
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Manage fraud risk thresholds, check backend service connections, and review team roles
        </p>
      </div>

      {/* Service Connectivity */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-3">
          <div>
            <div className="flex items-center gap-1.5">
              <h2 className="text-sm font-semibold text-slate-900">
                Connected Services
              </h2>
              <HelpTooltip text="PayGuard AI connects to Spring Boot for business logic & MySQL storage, and Python FastAPI for PaySim ML risk scoring." />
            </div>
            <p className="text-xs text-slate-500">
              Configured through <span className="font-mono">.env</span> environment variables
            </p>
          </div>
          <button
            type="button"
            onClick={() => void handleProbeServices()}
            disabled={checking}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${checking ? 'animate-spin' : ''}`} />
            Check Connection
          </button>
        </div>

        <dl className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <dt className="text-slate-500">Spring Boot Core API (VITE_API_BASE_URL)</dt>
            <dd className="font-mono text-slate-900 mt-1 break-all">
              {API_CONFIG.springBootBaseUrl || 'Not configured (Demo Mode active)'}
            </dd>
            <dd
              className={`mt-2 font-semibold ${
                systemHealth.springBootConnected ? 'text-emerald-600' : 'text-amber-600'
              }`}
            >
              {systemHealth.springBootConnected ? 'Connected' : 'Sample Mode · Offline'}
            </dd>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <dt className="text-slate-500">Python FastAPI ML Service (VITE_ML_API_URL)</dt>
            <dd className="font-mono text-slate-900 mt-1 break-all">
              {API_CONFIG.mlBaseUrl || 'Not configured (Demo Mode active)'}
            </dd>
            <dd
              className={`mt-2 font-semibold ${
                systemHealth.mlServiceConnected ? 'text-emerald-600' : 'text-amber-600'
              }`}
            >
              {systemHealth.mlServiceConnected ? 'Connected' : 'Demo Rules · Offline'}
            </dd>
          </div>
        </dl>
      </div>

      {/* Risk Thresholds */}
      <form
        onSubmit={handleSaveThresholds}
        className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5"
      >
        <div className="border-b border-slate-100 pb-3">
          <div className="flex items-center gap-1.5">
            <h2 className="text-sm font-semibold text-slate-900">
              Fraud Risk Thresholds
            </h2>
            <HelpTooltip text="Set the risk score boundaries that decide when a payment is flagged for review or treated as High Risk." />
          </div>
          <p className="text-xs text-slate-500">
            Requires <span className="font-mono font-semibold">ADMIN</span> access to change
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-xs">
          <div>
            <label className="block font-medium text-slate-700 mb-1.5">
              Needs Review Threshold (0–100) *
            </label>
            <input
              type="number"
              min={10}
              max={70}
              value={suspiciousThreshold}
              onChange={(e) => setSuspiciousThreshold(Number(e.target.value))}
              className="w-full h-9 px-3 font-mono bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-blue-600 focus:outline-none"
            />
            <p className="text-[11px] text-slate-500 mt-1">
              Payments scoring at or above this value enter the review queue.
            </p>
          </div>

          <div>
            <label className="block font-medium text-slate-700 mb-1.5">
              High-Risk Threshold (0–100) *
            </label>
            <input
              type="number"
              min={50}
              max={99}
              value={highRiskThreshold}
              onChange={(e) => setHighRiskThreshold(Number(e.target.value))}
              className="w-full h-9 px-3 font-mono bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-blue-600 focus:outline-none"
            />
            <p className="text-[11px] text-slate-500 mt-1">
              Payments scoring at or above this value trigger urgent alerts.
            </p>
          </div>
        </div>

        <label className="flex items-center gap-2.5 text-xs text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={autoBlockCritical}
            onChange={(e) => setAutoBlockCritical(e.target.checked)}
            className="rounded border-slate-300 text-blue-600 focus:ring-blue-600"
          />
          Automatically hold settlement for payments above the High-Risk threshold
        </label>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Save className="w-3.5 h-3.5" />
            Save Changes
          </button>
        </div>
      </form>

      {/* RBAC Matrix */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-blue-600" />
          <h2 className="text-sm font-semibold text-slate-900">
            Team Roles & Permissions
          </h2>
        </div>
        <p className="text-xs text-slate-500">
          Permissions are enforced server-side via JWT tokens in Spring Security.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-[11px] font-semibold text-slate-500">
                <th className="py-2 pr-4">Role</th>
                <th className="py-2 px-4">What They Can Do</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              <tr>
                <td className="py-2.5 pr-4 font-mono font-semibold text-slate-900">ADMIN</td>
                <td className="py-2.5 px-4 text-slate-600">
                  Full platform access, team management, risk threshold configuration, and audit oversight.
                </td>
              </tr>
              <tr>
                <td className="py-2.5 pr-4 font-mono font-semibold text-slate-900">ANALYST</td>
                <td className="py-2.5 px-4 text-slate-600">
                  Monitor transactions, view analytics, run payment risk checks, and triage fraud alerts.
                </td>
              </tr>
              <tr>
                <td className="py-2.5 pr-4 font-mono font-semibold text-slate-900">INVESTIGATOR</td>
                <td className="py-2.5 px-4 text-slate-600">
                  Review assigned fraud alerts, manage investigation cases, attach evidence, and close cases.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
