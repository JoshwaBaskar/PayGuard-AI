import {
  AlertOctagon,
  AlertTriangle,
  CheckCircle2,
  Clock,
  SearchCheck,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import type {
  AlertSeverity,
  AlertStatus,
  FraudVerdict,
  RiskLevel,
  TransactionStatus,
} from '../types';

export function VerdictIndicator({ verdict }: { verdict: FraudVerdict }) {
  if (verdict === 'HIGH_RISK') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-600 whitespace-nowrap">
        <ShieldAlert className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        High Risk
      </span>
    );
  }
  if (verdict === 'SUSPICIOUS') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-600 whitespace-nowrap">
        <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        Needs Review
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 whitespace-nowrap">
      <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      Safe
    </span>
  );
}

export function TransactionStatusText({ status }: { status: TransactionStatus }) {
  switch (status) {
    case 'SAFE':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 whitespace-nowrap">
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          Safe
        </span>
      );
    case 'NEEDS_REVIEW':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 whitespace-nowrap">
          <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          Needs Review
        </span>
      );
    case 'HIGH_RISK':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700 whitespace-nowrap">
          <ShieldAlert className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          High Risk
        </span>
      );
    case 'UNDER_INVESTIGATION':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 whitespace-nowrap">
          <SearchCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          Under Investigation
        </span>
      );
  }
}

export function SeverityText({ severity }: { severity: AlertSeverity }) {
  switch (severity) {
    case 'CRITICAL':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-600 whitespace-nowrap">
          <AlertOctagon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          Critical
        </span>
      );
    case 'HIGH':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-600 whitespace-nowrap">
          <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          High
        </span>
      );
    case 'MEDIUM':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-600 whitespace-nowrap">
          <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          Medium
        </span>
      );
    case 'LOW':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 whitespace-nowrap">
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          Low
        </span>
      );
  }
}

export function AlertStatusText({ status }: { status: AlertStatus }) {
  const labels: Record<AlertStatus, { text: string; cls: string }> = {
    OPEN: { text: 'Needs Review', cls: 'text-red-700' },
    UNDER_REVIEW: { text: 'In Review', cls: 'text-amber-700' },
    ESCALATED: { text: 'Under Investigation', cls: 'text-blue-700' },
    RESOLVED: { text: 'Resolved', cls: 'text-emerald-700' },
  };
  const cfg = labels[status];
  return <span className={`text-xs font-semibold whitespace-nowrap ${cfg.cls}`}>{cfg.text}</span>;
}

export function RiskScoreText({ score, level }: { score: number; level?: RiskLevel }) {
  const color =
    score >= 75 || level === 'Critical' || level === 'High'
      ? 'text-red-600'
      : score >= 35 || level === 'Medium'
        ? 'text-amber-600'
        : 'text-emerald-600';

  return (
    <span className={`font-mono tabular-nums text-xs font-semibold ${color}`}>
      {score}%
    </span>
  );
}
