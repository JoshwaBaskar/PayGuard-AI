import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { usePlatformData } from '../context/PlatformDataContext';
import { DemoNotice } from '../components/DemoNotice';
import { HelpTooltip } from '../components/HelpTooltip';
import { formatCurrency, formatNumber } from '../utils/formatters';

export function AnalyticsPage() {
  const { overview, transactions, systemHealth, dateRange, setDateRange } = usePlatformData();

  const series =
    dateRange === '24h'
      ? overview.volumeSeries.slice(-3)
      : dateRange === '7d'
        ? overview.volumeSeries.slice(-7)
        : overview.volumeSeries;

  const latestDay = overview.volumeSeries[overview.volumeSeries.length - 1];
  const paymentsReceivedToday = latestDay
    ? latestDay.legitimate + latestDay.suspicious + latestDay.fraudulent
    : 0;

  const amountBuckets = [
    {
      range: 'Under $500',
      count: transactions.filter((t) => t.amount < 500).length,
      color: '#2563EB',
    },
    {
      range: '$500 – $2,000',
      count: transactions.filter((t) => t.amount >= 500 && t.amount < 2000).length,
      color: '#0EA5E9',
    },
    {
      range: '$2,000 – $10,000',
      count: transactions.filter((t) => t.amount >= 2000 && t.amount <= 10000).length,
      color: '#D97706',
    },
    {
      range: 'Over $10,000',
      count: transactions.filter((t) => t.amount > 10000).length,
      color: '#DC2626',
    },
  ];

  const trendWithRate = series.map((item) => {
    const total = item.legitimate + item.suspicious + item.fraudulent;
    const rate =
      total > 0 ? Number((((item.fraudulent + item.suspicious) / total) * 100).toFixed(2)) : 0;
    return {
      ...item,
      totalCount: total,
      flaggedCount: item.fraudulent + item.suspicious,
      anomalyRatePct: rate,
    };
  });

  const sortedPaymentTypes = [...overview.paymentMethods].sort((a, b) => b.count - a.count);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Analytics & Trends
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Clear insights into payment activity, suspicious trends, and payment type breakdown
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setDateRange('24h')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
              dateRange === '24h'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Recent 3 Days
          </button>
          <button
            type="button"
            onClick={() => setDateRange('7d')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
              dateRange === '7d'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            This Week (7d)
          </button>
          <button
            type="button"
            onClick={() => setDateRange('13d')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
              dateRange === '13d'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Full Window
          </button>
        </div>
      </div>

      {systemHealth.mode === 'DEMO_SAMPLE' && (
        <DemoNotice
          title="Sample Analytics View"
          description="These charts show demonstration payment data until the Spring Boot /analytics/overview endpoint is connected."
        />
      )}

      {/* Row 1: Daily Payment Activity & Fraud Trends This Week */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="flex items-start justify-between gap-3 mb-4">
            <div>
              <div className="flex items-center gap-1.5">
                <h2 className="text-sm font-semibold text-slate-900">
                  Daily Payment Activity
                </h2>
                <HelpTooltip text="Shows the total number of payments processed each day across all payment types." />
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Payments received today:{' '}
                <strong className="font-mono tabular-nums text-slate-900">
                  {formatNumber(paymentsReceivedToday)}
                </strong>{' '}
                ({latestDay ? formatCurrency(latestDay.totalValue) : '$0'})
              </p>
            </div>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendWithRate} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="dailyPayGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563EB" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 11, fill: '#64748B' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: '#64748B' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0B1528',
                    border: 'none',
                    borderRadius: '10px',
                    color: '#F8FAFC',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="totalCount"
                  name="Payments Received"
                  stroke="#2563EB"
                  strokeWidth={2}
                  fill="url(#dailyPayGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="flex items-start justify-between gap-3 mb-4">
            <div>
              <div className="flex items-center gap-1.5">
                <h2 className="text-sm font-semibold text-slate-900">
                  Suspicious Transactions & Fraud Trends
                </h2>
                <HelpTooltip text="Compares daily counts of payments needing review or flagged as high risk against the overall flagged percentage." />
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Suspicious transactions detected and fraud rate across the selected timeframe
              </p>
            </div>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={trendWithRate} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 11, fill: '#64748B' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  yAxisId="left"
                  tick={{ fontSize: 11, fill: '#64748B' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  unit="%"
                  tick={{ fontSize: 11, fill: '#64748B' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0B1528',
                    border: 'none',
                    borderRadius: '10px',
                    color: '#F8FAFC',
                    fontSize: '12px',
                  }}
                />
                <Bar
                  yAxisId="left"
                  dataKey="suspicious"
                  name="Needs Review"
                  fill="#D97706"
                  radius={[4, 4, 0, 0]}
                />
                <Bar
                  yAxisId="left"
                  dataKey="fraudulent"
                  name="High Risk"
                  fill="#DC2626"
                  radius={[4, 4, 0, 0]}
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="anomalyRatePct"
                  name="Flagged Rate %"
                  stroke="#2563EB"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Row 2: Transaction Amount Distribution & Most Common Payment Types */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-5">
          <div className="mb-4">
            <div className="flex items-center gap-1.5">
              <h2 className="text-sm font-semibold text-slate-900">
                Transaction Amount Distribution
              </h2>
              <HelpTooltip text="Groups recent transactions by dollar size so you can spot whether high-value transfers are growing." />
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Count of monitored transactions by payment amount bracket
            </p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={amountBuckets} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis
                  dataKey="range"
                  tick={{ fontSize: 10, fill: '#64748B' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 11, fill: '#64748B' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0B1528',
                    border: 'none',
                    borderRadius: '10px',
                    color: '#F8FAFC',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="count" name="Transactions" radius={[4, 4, 0, 0]}>
                  {amountBuckets.map((b) => (
                    <Cell key={b.range} fill={b.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-5">
          <div className="mb-4">
            <div className="flex items-center gap-1.5">
              <h2 className="text-sm font-semibold text-slate-900">
                Most Common Payment Types
              </h2>
              <HelpTooltip text="Breaks down PaySim payment types (PAYMENT, CASH_OUT, CASH_IN, TRANSFER, DEBIT) by count, dollar total, and fraud rate." />
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Volume and risk rate across each PaySim payment method
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-[11px] font-semibold text-slate-500">
                  <th className="py-2.5 pr-4">Payment Type</th>
                  <th className="py-2.5 px-4 text-right">Transactions</th>
                  <th className="py-2.5 px-4 text-right">Total Value</th>
                  <th className="py-2.5 pl-4 text-right">Flagged Rate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {sortedPaymentTypes.map((pm) => (
                  <tr key={pm.method} className="hover:bg-slate-50">
                    <td className="py-3 pr-4 font-mono font-semibold text-slate-900">
                      {pm.method}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700">
                      {formatNumber(pm.count)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-900 font-medium">
                      {formatCurrency(pm.value)}
                    </td>
                    <td className="py-3 pl-4 text-right font-mono tabular-nums font-semibold">
                      <span
                        className={
                          pm.fraudRate >= 1.2
                            ? 'text-red-600'
                            : pm.fraudRate >= 0.7
                              ? 'text-amber-600'
                              : 'text-emerald-600'
                        }
                      >
                        {pm.fraudRate.toFixed(2)}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
