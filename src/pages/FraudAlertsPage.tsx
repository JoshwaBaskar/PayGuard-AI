import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  CheckCircle2,
  Eye,
  MessageSquarePlus,
  ShieldAlert,
} from 'lucide-react';
import { usePlatformData } from '../context/PlatformDataContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  AlertStatusText,
  RiskScoreText,
  SeverityText,
} from '../components/StatusText';
import { DemoNotice } from '../components/DemoNotice';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { HelpTooltip } from '../components/HelpTooltip';
import type { AlertSeverity, AlertStatus } from '../types';
import { formatCurrency, formatFullDateTime, formatTimestamp } from '../utils/formatters';

const INVESTIGATORS = ['Sofia Alverez', 'Marcus Chen', 'Elena Vance'];

export function FraudAlertsPage() {
  const { alerts, updateAlertStatus, assignAlertInvestigator, addAlertNote, systemHealth } =
    usePlatformData();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [severityFilter, setSeverityFilter] = useState<'ALL' | AlertSeverity>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | AlertStatus>('ALL');
  const [selectedAlertId, setSelectedAlertId] = useState<string>(alerts[0]?.id || '');
  const [noteInput, setNoteInput] = useState('');
  const [pendingAction, setPendingAction] = useState<'INVESTIGATE' | 'RESOLVE' | null>(null);

  const filteredAlerts = useMemo(() => {
    return alerts.filter((a) => {
      if (severityFilter !== 'ALL' && a.severity !== severityFilter) return false;
      if (statusFilter !== 'ALL' && a.status !== statusFilter) return false;
      return true;
    });
  }, [alerts, severityFilter, statusFilter]);

  const selectedAlert =
    alerts.find((a) => a.id === selectedAlertId) || filteredAlerts[0] || null;

  const actorName = user?.fullName || 'Security Analyst';

  const handleReviewAlert = async () => {
    if (!selectedAlert) return;
    await updateAlertStatus(selectedAlert.id, 'UNDER_REVIEW', actorName);
    showToast(
      'Alert marked for review',
      `${selectedAlert.id} is now listed as Under Review.`
    );
  };

  const handleConfirmPendingAction = async () => {
    if (!selectedAlert || !pendingAction) return;
    if (pendingAction === 'INVESTIGATE') {
      await updateAlertStatus(selectedAlert.id, 'ESCALATED', actorName);
      showToast(
        'Moved to Investigation',
        `${selectedAlert.id} has been escalated to the Investigation Center.`
      );
    } else if (pendingAction === 'RESOLVE') {
      await updateAlertStatus(selectedAlert.id, 'RESOLVED', actorName);
      showToast(
        'Alert resolved',
        `${selectedAlert.id} has been marked resolved and logged in Audit History.`
      );
    }
    setPendingAction(null);
  };

  const handleAssignInvestigator = (investigator: string) => {
    if (!selectedAlert || !investigator) return;
    assignAlertInvestigator(selectedAlert.id, investigator, actorName);
    showToast('Investigator assigned', `${selectedAlert.id} assigned to ${investigator}.`, 'info');
  };

  const handleAddNote = () => {
    if (!selectedAlert || !noteInput.trim()) return;
    addAlertNote(selectedAlert.id, noteInput.trim(), actorName);
    setNoteInput('');
    showToast('Note saved', `Added a review note to ${selectedAlert.id}.`);
  };

  const seriousnessLabel = (severity: AlertSeverity, score: number) => {
    if (severity === 'CRITICAL' || score >= 85) {
      return 'Critical priority — immediate check recommended before funds settle.';
    }
    if (severity === 'HIGH' || score >= 65) {
      return 'High priority — review sender balance activity before approving.';
    }
    if (severity === 'MEDIUM' || score >= 40) {
      return 'Moderate priority — verify account context when convenient.';
    }
    return 'Low priority — minimal anomaly detected.';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Fraud Alerts
            </h1>
            <HelpTooltip text="Alerts are created automatically whenever a payment shows unusual patterns such as draining an entire account balance." />
          </div>
          <p className="text-sm text-slate-500 mt-0.5">
            See what triggered each alert, why it was flagged, and choose the right next step
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
            {(['ALL', 'CRITICAL', 'HIGH', 'MEDIUM', 'LOW'] as const).map((sev) => (
              <button
                key={sev}
                type="button"
                onClick={() => setSeverityFilter(sev)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  severityFilter === sev
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {sev === 'ALL' ? 'All Levels' : sev.charAt(0) + sev.slice(1).toLowerCase()}
              </button>
            ))}
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'ALL' | AlertStatus)}
            aria-label="Filter alerts by status"
            className="h-8 px-2.5 text-xs bg-white border border-slate-200 rounded-lg focus:border-blue-600 focus:outline-none"
          >
            <option value="ALL">All Statuses</option>
            <option value="OPEN">Open</option>
            <option value="UNDER_REVIEW">Under Review</option>
            <option value="ESCALATED">Escalated</option>
            <option value="RESOLVED">Resolved</option>
          </select>
        </div>
      </div>

      {systemHealth.mode === 'DEMO_SAMPLE' && (
        <DemoNotice
          title="Sample Alert Queue"
          description="Your alert actions update immediately in this demo workspace. Connect the Spring Boot API (/api/v1/alerts) to persist changes to MySQL."
        />
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Alert Queue List */}
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between text-xs text-slate-500">
            <span className="font-semibold text-slate-900">Alerts Needing Attention</span>
            <span className="font-mono tabular-nums">{filteredAlerts.length} alerts</span>
          </div>

          {filteredAlerts.length === 0 ? (
            <div className="py-12 px-4 text-center">
              <div className="text-sm font-medium text-slate-900">No alerts match your filters</div>
              <p className="text-xs text-slate-500 mt-1">
                Try switching the level or status filter above to see other alerts.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {filteredAlerts.map((alert) => {
                const active = selectedAlert?.id === alert.id;
                return (
                  <button
                    key={alert.id}
                    type="button"
                    onClick={() => setSelectedAlertId(alert.id)}
                    className={`w-full text-left px-5 py-4 transition-colors ${
                      active ? 'bg-blue-50/70' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <SeverityText severity={alert.severity} />
                        <span className="text-xs font-mono font-semibold text-slate-900">
                          {alert.id}
                        </span>
                        <span className="text-xs text-slate-400">·</span>
                        <span className="text-xs font-mono text-slate-600">
                          {alert.transactionId}
                        </span>
                      </div>
                      <AlertStatusText status={alert.status} />
                    </div>
                    <p className="text-xs text-slate-700 mt-2 leading-relaxed line-clamp-2">
                      {alert.whatHappened}
                    </p>
                    <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                      <span className="font-mono tabular-nums">
                        {formatCurrency(alert.amount, alert.currency)} ·{' '}
                        {formatTimestamp(alert.createdAt)} ·{' '}
                        {alert.assignedInvestigator || 'Unassigned'}
                      </span>
                      <RiskScoreText score={alert.riskScore} />
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Selected Alert Detail & Actions */}
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
          {!selectedAlert ? (
            <div className="py-12 text-center text-xs text-slate-500">
              Select an alert from the list to view plain-language details and take action.
            </div>
          ) : (
            <>
              <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <SeverityText severity={selectedAlert.severity} />
                    <span className="text-slate-300">·</span>
                    <span className="text-sm font-mono font-bold text-slate-900">
                      {selectedAlert.id}
                    </span>
                    <span className="text-slate-300">·</span>
                    <span className="text-xs font-mono text-blue-600">
                      {selectedAlert.transactionId}
                    </span>
                  </div>
                  <div className="text-xs text-slate-500 font-mono tabular-nums mt-1">
                    Created {formatFullDateTime(selectedAlert.createdAt)}
                  </div>
                </div>
                <AlertStatusText status={selectedAlert.status} />
              </div>

              {/* 4 Friendly Explanation Sections */}
              <div className="grid grid-cols-1 gap-3.5 text-xs">
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
                  <div className="font-semibold text-slate-900">1. What happened?</div>
                  <p className="text-slate-700 leading-relaxed">{selectedAlert.whatHappened}</p>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
                  <div className="font-semibold text-slate-900">2. Why was it flagged?</div>
                  <p className="text-slate-700 leading-relaxed">{selectedAlert.whyFlagged}</p>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-slate-900">3. How serious is it?</span>
                    <span className="font-mono tabular-nums font-semibold text-slate-900">
                      {formatCurrency(selectedAlert.amount, selectedAlert.currency)} ·{' '}
                      <RiskScoreText score={selectedAlert.riskScore} />
                    </span>
                  </div>
                  <p className="text-slate-700 leading-relaxed">
                    {seriousnessLabel(selectedAlert.severity, selectedAlert.riskScore)}
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-blue-50/60 border border-blue-200/70 space-y-1">
                  <div className="font-semibold text-blue-950">4. What should you do next?</div>
                  <p className="text-blue-900 leading-relaxed">
                    {selectedAlert.recommendedNextStep}
                  </p>
                </div>
              </div>

              {/* Investigator Assignment */}
              <div className="border-t border-slate-100 pt-4">
                <label className="block text-xs font-medium text-slate-600 mb-1.5">
                  Assigned Team Member
                </label>
                <select
                  value={selectedAlert.assignedInvestigator || ''}
                  onChange={(e) => handleAssignInvestigator(e.target.value)}
                  className="w-full h-9 px-3 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-blue-600 focus:outline-none"
                >
                  <option value="" disabled>
                    Choose an investigator...
                  </option>
                  {INVESTIGATORS.map((inv) => (
                    <option key={inv} value={inv}>
                      {inv}
                    </option>
                  ))}
                </select>
              </div>

              {/* Simple Action Buttons */}
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => void handleReviewAlert()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-200 rounded-lg hover:bg-amber-100 transition-colors"
                >
                  <Eye className="w-3.5 h-3.5" />
                  Review Alert
                </button>
                <button
                  type="button"
                  onClick={() => setPendingAction('INVESTIGATE')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-blue-700 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 transition-colors"
                >
                  <ShieldAlert className="w-3.5 h-3.5" />
                  Investigate
                </button>
                <button
                  type="button"
                  onClick={() => setPendingAction('RESOLVE')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg hover:bg-emerald-100 transition-colors"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Resolve
                </button>

                <Link
                  to="/investigations"
                  className="ml-auto inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700"
                >
                  Open Investigations
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              {/* Team Notes */}
              <div className="space-y-2.5 border-t border-slate-100 pt-4">
                <h3 className="text-xs font-semibold text-slate-900">Team Notes</h3>
                {selectedAlert.notes.length === 0 ? (
                  <p className="text-xs text-slate-400">
                    No notes added yet. Document what you checked for your teammates.
                  </p>
                ) : (
                  <ul className="space-y-1.5 text-xs text-slate-700">
                    {selectedAlert.notes.map((n, idx) => (
                      <li key={idx} className="bg-slate-50 border border-slate-100 rounded-lg p-2.5">
                        {n}
                      </li>
                    ))}
                  </ul>
                )}
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={noteInput}
                    onChange={(e) => setNoteInput(e.target.value)}
                    placeholder="Add a short note about what you verified..."
                    className="flex-1 h-9 px-3 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-blue-600 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddNote}
                    className="inline-flex items-center gap-1.5 px-3.5 h-9 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800"
                  >
                    <MessageSquarePlus className="w-3.5 h-3.5" />
                    Save Note
                  </button>
                </div>
              </div>

              {/* Activity History */}
              <div className="space-y-2.5 border-t border-slate-100 pt-4">
                <h3 className="text-xs font-semibold text-slate-900">Activity Timeline</h3>
                <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                  {selectedAlert.history.map((h) => (
                    <div key={h.id} className="text-xs flex items-start justify-between gap-3">
                      <div>
                        <div className="font-medium text-slate-800">{h.action}</div>
                        <div className="text-[11px] text-slate-500">{h.actor}</div>
                        {h.note && <div className="text-[11px] text-slate-600 mt-0.5">{h.note}</div>}
                      </div>
                      <span className="font-mono tabular-nums text-[11px] text-slate-400 shrink-0">
                        {formatTimestamp(h.timestamp)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(pendingAction && selectedAlert)}
        title={
          pendingAction === 'INVESTIGATE'
            ? 'Move alert to Investigation?'
            : 'Resolve this fraud alert?'
        }
        description={
          pendingAction === 'INVESTIGATE'
            ? `Escalating ${selectedAlert?.id} flags the transaction for formal review in the Investigation Center and records an audit entry.`
            : `Marking ${selectedAlert?.id} as resolved confirms you verified the activity or completed remediation.`
        }
        confirmLabel={pendingAction === 'INVESTIGATE' ? 'Move to Investigation' : 'Confirm Resolve'}
        tone={pendingAction === 'RESOLVE' ? 'success' : 'primary'}
        onConfirm={() => void handleConfirmPendingAction()}
        onCancel={() => setPendingAction(null)}
      />
    </div>
  );
}
