import React, { useState } from 'react';
import { FilePlus2, MessageSquarePlus, ShieldAlert } from 'lucide-react';
import { usePlatformData } from '../context/PlatformDataContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { RiskScoreText, SeverityText, VerdictIndicator } from '../components/StatusText';
import { DemoNotice } from '../components/DemoNotice';
import { HelpTooltip } from '../components/HelpTooltip';
import type { CaseStatus, EvidenceRecord, InvestigationDecision } from '../types';
import {
  formatCurrency,
  formatFullDateTime,
  formatTimestamp,
} from '../utils/formatters';

const INVESTIGATORS = ['Sofia Alverez', 'Marcus Chen', 'Elena Vance'];

export function InvestigationsPage() {
  const {
    cases,
    transactions,
    addCaseNote,
    addCaseEvidence,
    updateCaseAssignment,
    updateCaseStatusAndDecision,
    systemHealth,
  } = usePlatformData();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [selectedCaseId, setSelectedCaseId] = useState(cases[0]?.id || '');
  const [noteText, setNoteText] = useState('');
  const [evidenceTitle, setEvidenceTitle] = useState('');
  const [evidenceType, setEvidenceType] = useState<EvidenceRecord['type']>('BALANCE_AUDIT');
  const [evidenceSummary, setEvidenceSummary] = useState('');

  const activeCase = cases.find((c) => c.id === selectedCaseId) || cases[0] || null;
  const actorName = user?.fullName || 'Lead Investigator';

  const relatedTransactions = activeCase
    ? transactions.filter((t) => activeCase.relatedTransactionIds.includes(t.id))
    : [];

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCase || !noteText.trim()) return;
    addCaseNote(activeCase.id, noteText.trim(), actorName);
    setNoteText('');
    showToast('Investigation note saved', `Added a new finding to ${activeCase.caseNumber}.`);
  };

  const handleAddEvidence = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCase || !evidenceTitle.trim() || !evidenceSummary.trim()) return;
    addCaseEvidence(activeCase.id, {
      title: evidenceTitle.trim(),
      type: evidenceType,
      addedBy: actorName,
      summary: evidenceSummary.trim(),
    });
    setEvidenceTitle('');
    setEvidenceSummary('');
    showToast('Evidence attached', `Recorded evidence on case ${activeCase.caseNumber}.`);
  };

  const handleAssignmentChange = (investigator: string) => {
    if (!activeCase) return;
    updateCaseAssignment(activeCase.id, investigator, actorName);
    showToast('Case reassigned', `${activeCase.caseNumber} assigned to ${investigator}.`, 'info');
  };

  const handleStatusDecisionUpdate = async (
    status: CaseStatus,
    decision: InvestigationDecision,
    label: string
  ) => {
    if (!activeCase) return;
    await updateCaseStatusAndDecision(activeCase.id, status, decision, actorName);
    showToast('Case updated', `${activeCase.caseNumber}: ${label}`);
  };

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Investigations
          </h1>
          <HelpTooltip text="Review escalated cases, inspect account balance history, attach evidence, and record your final decision." />
        </div>
        <p className="text-sm text-slate-500 mt-0.5">
          Step-by-step workspace to review escalated alerts, balance evidence, and final outcomes
        </p>
      </div>

      {systemHealth.mode === 'DEMO_SAMPLE' && (
        <DemoNotice
          title="Sample Investigation Cases"
          description="Notes, evidence, and case decisions update immediately in this demo workspace. Connect Spring Boot (/api/v1/investigations) to save permanently to MySQL."
        />
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Case Queue */}
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl overflow-hidden">
          <div className="px-4 py-3.5 border-b border-slate-200 flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-900">Open Cases</span>
            <span className="font-mono tabular-nums text-slate-500">{cases.length} cases</span>
          </div>
          <div className="divide-y divide-slate-100">
            {cases.map((c) => {
              const selected = activeCase?.id === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setSelectedCaseId(c.id)}
                  className={`w-full text-left p-4 transition-colors ${
                    selected ? 'bg-blue-50/70' : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-slate-900">
                      {c.caseNumber}
                    </span>
                    <SeverityText severity={c.priority} />
                  </div>
                  <div className="text-xs font-medium text-slate-800 mt-1">
                    {c.accountHolder}{' '}
                    <span className="font-mono text-slate-400">· {c.accountId}</span>
                  </div>
                  <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500">
                    <span>
                      {c.status.replace('_', ' ')} · {c.assignedInvestigator}
                    </span>
                    <RiskScoreText score={c.riskScore} />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Workspace */}
        {activeCase && (
          <div className="lg:col-span-8 space-y-6">
            {/* Case Header & Decision Controls */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 border-b border-slate-100 pb-4">
                <div>
                  <div className="flex items-center gap-2.5">
                    <h2 className="text-lg font-bold font-mono text-slate-900">
                      {activeCase.caseNumber}
                    </h2>
                    <SeverityText severity={activeCase.priority} />
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    Account: <strong className="text-slate-800">{activeCase.accountHolder}</strong> (
                    <span className="font-mono">{activeCase.accountId}</span>) · Alert{' '}
                    <span className="font-mono">{activeCase.alertId}</span> · Amount at Risk{' '}
                    <span className="font-mono font-semibold text-slate-900">
                      {formatCurrency(activeCase.totalExposure)}
                    </span>
                  </p>
                </div>
                <div className="text-right">
                  <div className="text-xs text-slate-500">Risk Score</div>
                  <RiskScoreText score={activeCase.riskScore} />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <div>
                  <label className="block text-slate-600 font-medium mb-1">
                    Assigned Investigator
                  </label>
                  <select
                    value={activeCase.assignedInvestigator}
                    onChange={(e) => handleAssignmentChange(e.target.value)}
                    className="w-full h-9 px-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-blue-600 focus:outline-none"
                  >
                    {INVESTIGATORS.map((inv) => (
                      <option key={inv} value={inv}>
                        {inv}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-600 font-medium mb-1">Case Status</label>
                  <select
                    value={activeCase.status}
                    onChange={(e) => {
                      const next = e.target.value as CaseStatus;
                      void handleStatusDecisionUpdate(
                        next,
                        activeCase.decision,
                        `Status changed to ${next.replace('_', ' ')}`
                      );
                    }}
                    className="w-full h-9 px-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-blue-600 focus:outline-none"
                  >
                    <option value="OPEN">Open</option>
                    <option value="IN_PROGRESS">In Progress</option>
                    <option value="ESCALATED">Escalated</option>
                    <option value="CLOSED">Closed</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-600 font-medium mb-1">Final Decision</label>
                  <select
                    value={activeCase.decision}
                    onChange={(e) => {
                      const nextDecision = e.target.value as InvestigationDecision;
                      void handleStatusDecisionUpdate(
                        nextDecision === 'PENDING' ? activeCase.status : 'CLOSED',
                        nextDecision,
                        `Decision set to ${nextDecision.replace('_', ' ')}`
                      );
                    }}
                    className="w-full h-9 px-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-blue-600 focus:outline-none font-medium"
                  >
                    <option value="PENDING">Needs Decision</option>
                    <option value="CONFIRMED_FRAUD">Confirmed Fraud</option>
                    <option value="FALSE_POSITIVE">Safe / False Alarm</option>
                    <option value="ACCOUNT_RESTRICTED">Account Restricted</option>
                  </select>
                </div>
              </div>
            </div>

            {/* PaySim Account Activity & Risk Indicators */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
                <h3 className="text-sm font-semibold text-slate-900">Account Activity Baseline</h3>
                <dl className="grid grid-cols-2 gap-3 text-xs border-t border-slate-100 pt-3">
                  <div>
                    <dt className="text-slate-500">Avg. Transfer Amount</dt>
                    <dd className="font-mono tabular-nums font-semibold text-slate-900 mt-0.5">
                      {formatCurrency(activeCase.accountActivitySummary.avgTransferAmount)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Recent Transfers (24h)</dt>
                    <dd className="font-mono tabular-nums font-semibold text-slate-900 mt-0.5">
                      {activeCase.accountActivitySummary.recentTransfers24h}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Full Balance Drains</dt>
                    <dd className="font-mono tabular-nums font-semibold text-red-600 mt-0.5">
                      {activeCase.accountActivitySummary.balanceDepletionEvents}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Prior Disputes</dt>
                    <dd className="font-mono tabular-nums font-semibold text-slate-900 mt-0.5">
                      {activeCase.accountActivitySummary.priorDisputes}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
                <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-red-600" />
                  Why This Case Is Open
                </h3>
                <ul className="space-y-2 text-xs text-slate-700 border-t border-slate-100 pt-3">
                  {activeCase.riskIndicators.map((ind, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="text-red-500 font-bold" aria-hidden="true">
                        •
                      </span>
                      <span>{ind}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Transaction Timeline */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
              <h3 className="text-sm font-semibold text-slate-900">Case Timeline</h3>
              <div className="divide-y divide-slate-100">
                {activeCase.timeline.map((event) => (
                  <div
                    key={event.id}
                    className="py-3 first:pt-0 last:pb-0 flex items-start justify-between gap-4 text-xs"
                  >
                    <div>
                      <div className="font-semibold text-slate-900">
                        {event.title}{' '}
                        <span className="text-[11px] font-normal text-slate-400">
                          · {event.category}
                        </span>
                      </div>
                      <p className="text-slate-600 mt-0.5">{event.description}</p>
                    </div>
                    <span className="font-mono tabular-nums text-[11px] text-slate-500 shrink-0">
                      {formatFullDateTime(event.timestamp)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Related Transactions */}
            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
              <div className="px-5 py-3.5 border-b border-slate-200">
                <h3 className="text-sm font-semibold text-slate-900">Related Payments</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold text-slate-500">
                      <th className="py-2.5 px-4">Transaction ID</th>
                      <th className="py-2.5 px-4">Sender</th>
                      <th className="py-2.5 px-4 text-right">Amount</th>
                      <th className="py-2.5 px-4 text-right">Risk Score</th>
                      <th className="py-2.5 px-4">Outcome</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {relatedTransactions.map((t) => (
                      <tr key={t.id} className="hover:bg-slate-50">
                        <td className="py-2.5 px-4 font-mono font-semibold text-slate-900">
                          {t.id}
                        </td>
                        <td className="py-2.5 px-4 text-slate-700">{t.senderName}</td>
                        <td className="py-2.5 px-4 text-right font-mono tabular-nums font-semibold">
                          {formatCurrency(t.amount, t.currency)}
                        </td>
                        <td className="py-2.5 px-4 text-right">
                          <RiskScoreText score={t.riskScore} level={t.riskLevel} />
                        </td>
                        <td className="py-2.5 px-4">
                          <VerdictIndicator verdict={t.prediction} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Notes & Evidence */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
                <h3 className="text-sm font-semibold text-slate-900">Investigation Notes</h3>
                <div className="space-y-2.5 max-h-52 overflow-y-auto">
                  {activeCase.notes.map((n) => (
                    <div
                      key={n.id}
                      className="bg-slate-50 border border-slate-100 rounded-lg p-3 text-xs space-y-1"
                    >
                      <div className="flex justify-between text-[11px] text-slate-500">
                        <span className="font-semibold text-slate-700">{n.author}</span>
                        <span className="font-mono tabular-nums">
                          {formatTimestamp(n.timestamp)}
                        </span>
                      </div>
                      <p className="text-slate-700">{n.text}</p>
                    </div>
                  ))}
                </div>
                <form onSubmit={handleAddNote} className="space-y-2">
                  <textarea
                    rows={2}
                    value={noteText}
                    onChange={(e) => setNoteText(e.target.value)}
                    placeholder="Record callback results or review findings..."
                    className="w-full p-2.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-blue-600 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800"
                  >
                    <MessageSquarePlus className="w-3.5 h-3.5" />
                    Save Note
                  </button>
                </form>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
                <h3 className="text-sm font-semibold text-slate-900">Evidence & Records</h3>
                <div className="space-y-2.5 max-h-52 overflow-y-auto">
                  {activeCase.evidence.map((ev) => (
                    <div
                      key={ev.id}
                      className="bg-slate-50 border border-slate-100 rounded-lg p-3 text-xs space-y-1"
                    >
                      <div className="flex justify-between gap-2">
                        <span className="font-semibold text-slate-900">{ev.title}</span>
                        <span className="text-[11px] font-mono text-slate-500">
                          {ev.type.replace('_', ' ')}
                        </span>
                      </div>
                      <p className="text-slate-600">{ev.summary}</p>
                      <div className="text-[11px] text-slate-400">
                        Logged by {ev.addedBy} · {formatTimestamp(ev.addedAt)}
                      </div>
                    </div>
                  ))}
                </div>
                <form onSubmit={handleAddEvidence} className="space-y-2">
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={evidenceTitle}
                      onChange={(e) => setEvidenceTitle(e.target.value)}
                      placeholder="Evidence title *"
                      className="h-9 px-2.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-blue-600 focus:outline-none"
                    />
                    <select
                      value={evidenceType}
                      onChange={(e) =>
                        setEvidenceType(e.target.value as EvidenceRecord['type'])
                      }
                      className="h-9 px-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-blue-600 focus:outline-none"
                    >
                      <option value="BALANCE_AUDIT">Balance Audit</option>
                      <option value="TRANSACTION_TRACE">Transaction Trace</option>
                      <option value="MERCHANT_RECEIPT">Merchant Receipt</option>
                      <option value="CUSTOMER_DISPUTE">Customer Dispute</option>
                    </select>
                  </div>
                  <input
                    type="text"
                    value={evidenceSummary}
                    onChange={(e) => setEvidenceSummary(e.target.value)}
                    placeholder="Short summary of what this record shows *"
                    className="w-full h-9 px-2.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-blue-600 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700"
                  >
                    <FilePlus2 className="w-3.5 h-3.5" />
                    Attach Evidence
                  </button>
                </form>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
