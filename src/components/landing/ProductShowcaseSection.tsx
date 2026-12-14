import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  SAMPLE_ALERTS,
  SAMPLE_MODEL_PERFORMANCE,
  SAMPLE_OVERVIEW,
} from '../../data/sampleData';
import { RiskScoreGauge } from '../RiskScoreGauge';
import { AlertStatusText, RiskScoreText, SeverityText } from '../StatusText';
import { formatCurrency, formatTimestamp } from '../../utils/formatters';

type ShowcaseTab = 'analytics' | 'detection' | 'alerts' | 'metrics';

export function ProductShowcaseSection() {
  const [activeTab, setActiveTab] = useState<ShowcaseTab>('analytics');

  const tabs: { id: ShowcaseTab; label: string }[] = [
    { id: 'analytics', label: 'Transaction Analytics' },
    { id: 'detection', label: 'Fraud Detection & Risk Gauge' },
    { id: 'alerts', label: 'Fraud Alerts' },
    { id: 'metrics', label: 'Model Performance' },
  ];

  return (
    <section className="py-20 lg:py-24 bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
          <div className="max-w-2xl">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 text-balance">
              Built for clarity under high-stakes payment volume.
            </h2>
            <p className="mt-4 text-base text-slate-600 leading-relaxed">
              Explore interactive workspace modules powered by live React components. All preview
              metrics shown below use clearly labeled sample data.
            </p>
          </div>
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors self-start lg:self-auto whitespace-nowrap shrink-0"
          >
            Open Live Demo Workspace
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Interactive Switcher */}
        <div className="mt-10 flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-xl w-fit">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Interactive Mockup Frame */}
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="mt-6 bg-slate-50 border border-slate-200 rounded-2xl p-5 sm:p-7"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-6 border-b border-slate-200 text-xs text-slate-500">
            <span className="font-semibold text-slate-900">
              PayGuard AI Workspace Preview · {tabs.find((t) => t.id === activeTab)?.label}
            </span>
            <span>Interactive Sample Preview (Connect Backend for Live Data)</span>
          </div>

          {activeTab === 'analytics' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-5">
                <div className="text-sm font-semibold text-slate-900 mb-1">
                  Transaction Throughput (Sample Series)
                </div>
                <div className="text-xs text-slate-500 mb-4">
                  Daily legitimate payment count across monitored rails
                </div>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={SAMPLE_OVERVIEW.volumeSeries}>
                      <defs>
                        <linearGradient id="showcaseGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#2563EB" stopOpacity={0.22} />
                          <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                      <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#0F172A',
                          border: 'none',
                          borderRadius: '8px',
                          color: '#F8FAFC',
                          fontSize: '12px',
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="legitimate"
                        name="Legitimate Txns"
                        stroke="#2563EB"
                        strokeWidth={2}
                        fill="url(#showcaseGrad)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
                <div>
                  <div className="text-sm font-semibold text-slate-900 mb-1">
                    Daily Flagged Activity
                  </div>
                  <div className="text-xs text-slate-500 mb-4">
                    Suspicious vs. fraudulent detections
                  </div>
                  <div className="h-52 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={SAMPLE_OVERVIEW.volumeSeries.slice(-6)}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                        <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#64748B' }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fontSize: 10, fill: '#64748B' }} axisLine={false} tickLine={false} />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: '#0F172A',
                            border: 'none',
                            borderRadius: '8px',
                            color: '#F8FAFC',
                            fontSize: '12px',
                          }}
                        />
                        <Bar dataKey="suspicious" name="Suspicious" fill="#D97706" radius={[3, 3, 0, 0]} />
                        <Bar dataKey="fraudulent" name="Fraudulent" fill="#DC2626" radius={[3, 3, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'detection' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 flex flex-col items-center">
                <div className="text-xs font-medium text-slate-500 mb-2">
                  Sample Wire Transfer Evaluation · TXN-984210
                </div>
                <RiskScoreGauge score={94} verdict="HIGH_RISK" />
                <div className="mt-3 text-xs text-slate-600">
                  Illustrative Probability: <strong className="font-mono text-red-600">94.00%</strong>
                </div>
              </div>

              <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                <div className="text-sm font-semibold text-slate-900">
                  Contributing Risk Signals (Sample Output)
                </div>
                {[
                  {
                    label: '24h Transaction Velocity (11 outbound attempts)',
                    pts: '+26 pts',
                    pct: '84%',
                  },
                  {
                    label: 'New Corporate Account Tenure (19 days)',
                    pts: '+22 pts',
                    pct: '72%',
                  },
                  {
                    label: 'Headless Browser & Proxy ASN Signal',
                    pts: '+18 pts',
                    pct: '60%',
                  },
                ].map((sig) => (
                  <div key={sig.label} className="space-y-1.5">
                    <div className="flex justify-between text-xs">
                      <span className="font-medium text-slate-800">{sig.label}</span>
                      <span className="font-mono font-semibold text-red-600">{sig.pts}</span>
                    </div>
                    <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-red-500 rounded-full" style={{ width: sig.pct }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'alerts' && (
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="divide-y divide-slate-100">
                {SAMPLE_ALERTS.slice(0, 4).map((alert) => (
                  <div
                    key={alert.id}
                    className="px-5 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2.5 text-xs">
                        <SeverityText severity={alert.severity} />
                        <span className="font-mono font-semibold text-slate-900">{alert.id}</span>
                        <span className="text-slate-400">·</span>
                        <span className="font-mono text-slate-600">{alert.transactionId}</span>
                      </div>
                      <p className="text-xs text-slate-600">{alert.whatHappened}</p>
                    </div>
                    <div className="flex items-center gap-4 text-xs shrink-0">
                      <span className="font-mono tabular-nums font-semibold text-slate-900">
                        {formatCurrency(alert.amount)}
                      </span>
                      <RiskScoreText score={alert.riskScore} />
                      <AlertStatusText status={alert.status} />
                      <span className="font-mono tabular-nums text-slate-400 hidden md:inline">
                        {formatTimestamp(alert.createdAt)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'metrics' && (
            <div className="space-y-4">
              <div className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-4 py-2.5">
                {SAMPLE_MODEL_PERFORMANCE.isTrained
                  ? 'Live PaySim Model Metrics from Python FastAPI ML service.'
                  : 'PaySim Pipeline Ready — Real Precision, Recall, F1, PR-AUC, and ROC-AUC populate once the Python FastAPI ML service completes training.'}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                {[
                  {
                    label: 'Precision',
                    val: SAMPLE_MODEL_PERFORMANCE.isTrained
                      ? `${(SAMPLE_MODEL_PERFORMANCE.metrics.precision * 100).toFixed(2)}%`
                      : 'Pending',
                  },
                  {
                    label: 'Recall',
                    val: SAMPLE_MODEL_PERFORMANCE.isTrained
                      ? `${(SAMPLE_MODEL_PERFORMANCE.metrics.recall * 100).toFixed(2)}%`
                      : 'Pending',
                  },
                  {
                    label: 'F1-Score',
                    val: SAMPLE_MODEL_PERFORMANCE.isTrained
                      ? `${(SAMPLE_MODEL_PERFORMANCE.metrics.f1Score * 100).toFixed(2)}%`
                      : 'Pending',
                  },
                  {
                    label: 'PR-AUC',
                    val: SAMPLE_MODEL_PERFORMANCE.isTrained
                      ? SAMPLE_MODEL_PERFORMANCE.metrics.prAuc.toFixed(4)
                      : 'Pending',
                  },
                  {
                    label: 'ROC-AUC',
                    val: SAMPLE_MODEL_PERFORMANCE.isTrained
                      ? SAMPLE_MODEL_PERFORMANCE.metrics.rocAuc.toFixed(4)
                      : 'Pending',
                  },
                ].map((m) => (
                  <div key={m.label} className="bg-white border border-slate-200 rounded-xl p-4">
                    <div className="text-xs text-slate-500">{m.label}</div>
                    <div className="mt-1 text-xl font-bold font-mono tabular-nums text-slate-900">
                      {m.val}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </section>
  );
}
