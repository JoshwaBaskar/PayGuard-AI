import { useMemo, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Compass,
  DollarSign,
  Download,
  ShieldAlert,
  ShieldCheck,
  TrendingUp,
  X,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { usePlatformData } from '../context/PlatformDataContext';
import { useToast } from '../context/ToastContext';
import { KpiCard } from '../components/KpiCard';
import { DemoNotice } from '../components/DemoNotice';
import { HelpTooltip } from '../components/HelpTooltip';
import {
  AlertStatusText,
  RiskScoreText,
  SeverityText,
  TransactionStatusText,
} from '../components/StatusText';
import { TransactionDrawer } from '../components/TransactionDrawer';
import type { Transaction } from '../types';
import {
  exportRowsToCsv,
  formatCompactCurrency,
  formatCurrency,
  formatNumber,
  formatTimestamp,
  formatTransactionType,
} from '../utils/formatters';

export function OverviewPage() {
  const { overview, transactions, alerts, systemHealth, dateRange, loading } =
    usePlatformData();
  const { showToast } = useToast();
  const outletCtx = useOutletContext<{ openTour?: () => void } | null>();

  const [selectedTxn, setSelectedTxn] = useState<Transaction | null>(null);
  const [activityMetric, setActivityMetric] = useState<'count' | 'value'>('count');
  const [showWelcomeTip, setShowWelcomeTip] = useState(true);

  const chartSeries = useMemo(() => {
    if (dateRange === '24h') return overview.volumeSeries.slice(-3);
    if (dateRange === '7d') return overview.volumeSeries.slice(-7);
    return overview.volumeSeries;
  }, [overview.volumeSeries, dateRange]);

  const distributionData = [
    {
      name: 'Safe',
      value:
        overview.totalTransactions -
        overview.fraudulentDetected -
        overview.suspiciousTransactions,
      color: '#16A34A',
    },
    {
      name: 'Needs Review',
      value: overview.suspiciousTransactions,
      color: '#D97706',
    },
    {
      name: 'High Risk',
      value: overview.fraudulentDetected,
      color: '#DC2626',
    },
  ];

  const openAlerts = alerts.filter((a) => a.status !== 'RESOLVED').slice(0, 4);

  const handleDownloadSnapshot = () => {
    exportRowsToCsv(
      `payguard-summary-${new Date().toISOString().slice(0, 10)}.csv`,
      [
        { key: 'id', label: 'Transaction ID' },
        { key: 'senderName', label: 'Sender' },
        { key: 'type', label: 'Payment Type' },
        { key: 'amount', label: 'Amount' },
        { key: 'status', label: 'Status' },
        { key: 'riskScore', label: 'Fraud Risk (%)' },
      ],
      transactions as unknown as Record<string, unknown>[]
    );
    showToast(
      'Report Downloaded',
      'Your payment summary CSV report has been saved to your device.'
    );
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-14 w-80 bg-slate-200 rounded-lg animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-32 bg-white border border-slate-200 rounded-xl animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Friendly Welcome Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Good morning! Welcome to PayGuard AI.
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Here’s what’s happening with your payment security today.
          </p>
        </div>

        {/* Helpful Shortcuts */}
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleDownloadSnapshot}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" />
            Download Report
          </button>
          <Link
            to="/fraud-alerts"
            className="px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap"
          >
            Review Alert ({openAlerts.length})
          </Link>
          <Link
            to="/fraud-detection"
            className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors shadow-sm shadow-blue-600/20 whitespace-nowrap"
          >
            Analyze Payment
          </Link>
        </div>
      </div>

      {/* Gentle First-Time Welcome Banner */}
      {showWelcomeTip && (
        <div className="bg-gradient-to-r from-blue-50 via-white to-slate-50 border border-blue-200/80 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-lg bg-blue-600 text-white flex items-center justify-center shrink-0">
              <Compass className="w-4 h-4" />
            </div>
            <div>
              <div className="text-sm font-semibold text-slate-900">
                New to PayGuard AI? Take a 30-second guided tour.
              </div>
              <p className="text-xs text-slate-600 mt-0.5">
                Learn how to check a payment for risk, review flagged alerts, and manage cases step by step.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
            <button
              type="button"
              onClick={() => outletCtx?.openTour?.()}
              className="px-3.5 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap"
            >
              Start Quick Guide
            </button>
            <button
              type="button"
              onClick={() => setShowWelcomeTip(false)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              aria-label="Dismiss welcome tip"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {systemHealth.mode === 'DEMO_SAMPLE' && (
        <DemoNotice
          title="Sample Data Mode"
          description="You are viewing demonstration PaySim payment data. Connect your Spring Boot and Python ML services in Settings to monitor live transactions."
        />
      )}

      {/* Clear Overview Metrics with Plain-Language Tooltips */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <KpiCard
          label="Total Payments Checked"
          value={formatNumber(overview.totalTransactions)}
          context="Payments screened in the selected period"
          tooltip="The total number of incoming payments monitored by PayGuard AI."
          icon={<Activity className="w-4 h-4" />}
        />
        <KpiCard
          label="Total Payment Value"
          value={formatCompactCurrency(overview.totalTransactionValue)}
          context="Combined dollar value processed"
          tooltip="Total monetary value of all payments processed across payment types."
          tone="blue"
          icon={<DollarSign className="w-4 h-4" />}
        />
        <KpiCard
          label="High-Risk Payments Blocked"
          value={formatNumber(overview.fraudulentDetected)}
          context="Flagged as high risk before settlement"
          tooltip="Payments stopped or held because they showed strong fraud indicators."
          tone="red"
          icon={<ShieldAlert className="w-4 h-4" />}
        />
        <KpiCard
          label="Payments Needing Review"
          value={formatNumber(overview.suspiciousTransactions)}
          context="Waiting for a quick team check"
          tooltip="Unusual payments that are not confirmed fraud yet and need analyst review."
          tone="amber"
          icon={<AlertTriangle className="w-4 h-4" />}
        />
        <KpiCard
          label="Flagged Rate"
          value={`${overview.fraudDetectionRate.toFixed(2)}%`}
          context="Percentage of payments flagged as risky"
          tooltip="Share of total payments that triggered a high-risk fraud flag."
          tone="green"
          icon={<ShieldCheck className="w-4 h-4" />}
        />
        <KpiCard
          label="Average Risk Score"
          value={`${overview.averageRiskScore.toFixed(1)}%`}
          context="Lower means healthier payment traffic"
          tooltip="Average estimated fraud risk (0% to 100%) across all monitored payments."
          icon={<TrendingUp className="w-4 h-4" />}
        />
      </div>

      {/* Focused Simple Visual Analytics (2 clean charts side-by-side) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-white border border-slate-200/90 rounded-xl p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
            <div>
              <div className="flex items-center gap-1.5">
                <h2 className="text-base font-semibold text-slate-900">
                  Daily Payment Activity
                </h2>
                <HelpTooltip text="Shows how many safe payments—or how much total payment value—were processed each day." />
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                {activityMetric === 'count'
                  ? 'Daily safe payment count across your selected date range'
                  : 'Daily total payment value (USD) across your selected date range'}
              </p>
            </div>
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start sm:self-auto">
              <button
                type="button"
                onClick={() => setActivityMetric('count')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                  activityMetric === 'count'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Payment Count
              </button>
              <button
                type="button"
                onClick={() => setActivityMetric('value')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                  activityMetric === 'value'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Dollar Value
              </button>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartSeries} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="friendlyBlueGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563EB" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 12, fill: '#64748B' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tickFormatter={(v) =>
                    activityMetric === 'value'
                      ? `$${(Number(v) / 1000000).toFixed(1)}M`
                      : formatNumber(Number(v))
                  }
                  tick={{ fontSize: 12, fill: '#64748B' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  formatter={(v) =>
                    activityMetric === 'value'
                      ? formatCurrency(Number(v))
                      : formatNumber(Number(v))
                  }
                  contentStyle={{
                    backgroundColor: '#0B1730',
                    border: 'none',
                    borderRadius: '8px',
                    color: '#F8FAFC',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey={activityMetric === 'count' ? 'legitimate' : 'totalValue'}
                  name={activityMetric === 'count' ? 'Safe Payments' : 'Total Value'}
                  stroke="#2563EB"
                  strokeWidth={2.2}
                  fill="url(#friendlyBlueGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-4 bg-white border border-slate-200/90 rounded-xl p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)] flex flex-col">
          <div>
            <div className="flex items-center gap-1.5">
              <h2 className="text-base font-semibold text-slate-900">
                Payment Safety Split
              </h2>
              <HelpTooltip text="Shows the share of payments marked Safe, Needs Review, or High Risk." />
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Breakdown of monitored sample payments
            </p>
          </div>

          <div className="relative h-48 w-full mt-3">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={distributionData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={52}
                  outerRadius={76}
                  paddingAngle={2}
                >
                  {distributionData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value) => formatNumber(Number(value))}
                  contentStyle={{
                    backgroundColor: '#0B1730',
                    border: 'none',
                    borderRadius: '8px',
                    color: '#F8FAFC',
                    fontSize: '12px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-xs text-slate-500">Checked</span>
              <span className="text-base font-bold font-mono tabular-nums text-slate-900">
                {formatNumber(overview.totalTransactions)}
              </span>
            </div>
          </div>

          <div className="mt-auto space-y-2.5 border-t border-slate-100 pt-4">
            {distributionData.map((d) => {
              const pct = ((d.value / overview.totalTransactions) * 100).toFixed(2);
              return (
                <div key={d.name} className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-2 text-slate-700 font-medium">
                    <span
                      className="w-2.5 h-2.5 rounded-sm shrink-0"
                      style={{ backgroundColor: d.color }}
                    />
                    {d.name}
                  </span>
                  <span className="font-mono tabular-nums text-slate-900 font-semibold">
                    {formatNumber(d.value)} <span className="text-slate-400 font-normal">({pct}%)</span>
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Recent Activity & Important Fraud Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white border border-slate-200/90 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.03)] overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Recent Payment Activity</h2>
              <p className="text-xs text-slate-500">
                Click any payment to see account balance changes
              </p>
            </div>
            <Link
              to="/transactions"
              className="text-xs font-semibold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1 whitespace-nowrap"
            >
              See All Payments <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-500">
                  <th className="py-3 px-4">Sender</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4 text-right">Amount</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {transactions.slice(0, 5).map((txn) => (
                  <tr
                    key={txn.id}
                    onClick={() => setSelectedTxn(txn)}
                    className="hover:bg-slate-50 cursor-pointer transition-colors"
                  >
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="font-semibold text-slate-900">{txn.senderName}</div>
                      <div className="font-mono text-slate-400">{txn.id}</div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap">
                      {formatTransactionType(txn.type)}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums font-semibold text-slate-900 whitespace-nowrap">
                      {formatCurrency(txn.amount, txn.currency)}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <TransactionStatusText status={txn.status} />
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <span className="text-xs font-semibold text-blue-600 hover:text-blue-700">
                        View Details
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-slate-200/90 rounded-xl p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)] flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Important Fraud Alerts</h2>
              <p className="text-xs text-slate-500">Payments needing your review</p>
            </div>
            <Link
              to="/fraud-alerts"
              className="text-xs font-semibold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1"
            >
              Open Alerts <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="divide-y divide-slate-100 flex-1">
            {openAlerts.map((alert) => (
              <div key={alert.id} className="py-3.5 first:pt-0 last:pb-0 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <SeverityText severity={alert.severity} />
                    <span className="text-xs font-mono text-slate-400">· {alert.id}</span>
                  </div>
                  <AlertStatusText status={alert.status} />
                </div>
                <p className="text-xs text-slate-700 leading-relaxed">{alert.whatHappened}</p>
                <div className="flex items-center justify-between text-xs pt-0.5">
                  <span className="font-mono tabular-nums text-slate-500">
                    {formatCurrency(alert.amount)} · Risk <RiskScoreText score={alert.riskScore} /> ·{' '}
                    {formatTimestamp(alert.createdAt)}
                  </span>
                  <Link
                    to="/fraud-alerts"
                    className="font-semibold text-blue-600 hover:text-blue-700"
                  >
                    Review Alert
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <TransactionDrawer transaction={selectedTxn} onClose={() => setSelectedTxn(null)} />
    </div>
  );
}
