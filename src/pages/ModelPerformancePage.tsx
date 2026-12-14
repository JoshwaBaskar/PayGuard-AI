import { useCallback } from 'react';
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
import { BrainCircuit } from 'lucide-react';
import { useAsync } from '../hooks/useAsync';
import { modelService } from '../services/modelService';
import { KpiCard } from '../components/KpiCard';
import { DemoNotice } from '../components/DemoNotice';
import { HelpTooltip } from '../components/HelpTooltip';
import { formatNumber } from '../utils/formatters';

export function ModelPerformancePage() {
  const fetchMetrics = useCallback(() => modelService.getModelPerformance(), []);
  const { data, loading } = useAsync(fetchMetrics, true);

  if (loading || !data) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-64 bg-slate-200 rounded-lg animate-pulse" />
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-28 bg-white border border-slate-200 rounded-xl animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  const isTrained = data.isTrained;
  const pct = (val: number) => (isTrained ? `${(val * 100).toFixed(2)}%` : 'Pending');
  const dec = (val: number) => (isTrained ? val.toFixed(4) : 'Pending');
  const cm = data.confusionMatrix;

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Model Performance
          </h1>
          <HelpTooltip text="Shows how accurately the PaySim machine learning models distinguish fraudulent payments from normal ones without relying on simple accuracy alone." />
        </div>
        <p className="text-sm text-slate-500 mt-0.5">
          PaySim fraud model comparison (Decision Tree, Random Forest, XGBoost) and validation metrics
        </p>
      </div>

      {!isTrained && (
        <DemoNotice
          tone="warning"
          title="Model Evaluation Pending FastAPI Training"
          description="PayGuard AI does not display fabricated evaluation scores. Connect and train the Python FastAPI ML service (/api/v1/model/performance) on the PaySim dataset to populate real Precision, Recall, F1, PR-AUC, ROC-AUC, and Confusion Matrix results."
        />
      )}

      {/* 5 Imbalance-Aware Evaluation Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <KpiCard
          label="Precision"
          value={pct(data.metrics.precision)}
          context="When flagged, how often it is truly fraud"
          tooltip="High precision means fewer false alarms for legitimate customers."
          tone="blue"
        />
        <KpiCard
          label="Recall"
          value={pct(data.metrics.recall)}
          context="Share of actual fraud caught"
          tooltip="High recall means very few fraudulent transactions slip past undetected."
          tone="green"
        />
        <KpiCard
          label="F1-Score"
          value={pct(data.metrics.f1Score)}
          context="Balance of Precision & Recall"
          tooltip="Combines Precision and Recall into one balanced score for imbalanced datasets."
        />
        <KpiCard
          label="PR-AUC"
          value={dec(data.metrics.prAuc)}
          context="Precision-Recall curve area"
          tooltip="Key metric for rare-fraud datasets like PaySim (0.129% fraud prevalence)."
          tone="amber"
        />
        <KpiCard
          label="ROC-AUC"
          value={dec(data.metrics.rocAuc)}
          context="Overall separation score"
          tooltip="Measures how well the model ranks fraudulent transactions higher than safe ones."
        />
      </div>

      {/* Model Comparison Table */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-1.5">
              <h2 className="text-sm font-semibold text-slate-900">
                PaySim Classifier Comparison
              </h2>
              <HelpTooltip text="The ML service trains Decision Tree, Random Forest, and XGBoost on the same stratified PaySim split and selects the top performer." />
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Stratified 80/20 split with class-imbalance handling (no accuracy-only evaluation)
            </p>
          </div>
          <span className="text-xs font-mono text-slate-500">
            {isTrained ? 'Trained Metrics' : 'Awaiting Training Run'}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-[11px] font-semibold text-slate-500">
                <th className="py-2.5 pr-4">Model</th>
                <th className="py-2.5 px-4 text-right">Precision</th>
                <th className="py-2.5 px-4 text-right">Recall</th>
                <th className="py-2.5 px-4 text-right">F1-Score</th>
                <th className="py-2.5 px-4 text-right">PR-AUC</th>
                <th className="py-2.5 px-4 text-right">ROC-AUC</th>
                <th className="py-2.5 pl-4 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.modelComparison.map((row) => (
                <tr key={row.modelName} className="hover:bg-slate-50">
                  <td className="py-3 pr-4 font-semibold text-slate-900">{row.modelName}</td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700">
                    {isTrained ? `${(row.precision * 100).toFixed(2)}%` : 'Pending'}
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700">
                    {isTrained ? `${(row.recall * 100).toFixed(2)}%` : 'Pending'}
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700">
                    {isTrained ? `${(row.f1Score * 100).toFixed(2)}%` : 'Pending'}
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700">
                    {isTrained ? row.prAuc.toFixed(4) : 'Pending'}
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700">
                    {isTrained ? row.rocAuc.toFixed(4) : 'Pending'}
                  </td>
                  <td className="py-3 pl-4 text-right font-medium">
                    {row.isSelected ? (
                      <span className="text-blue-600">Primary Target</span>
                    ) : (
                      <span className="text-slate-500">Benchmark</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Model Metadata & Confusion Matrix */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">Dataset & Pipeline Info</h2>
            <p className="text-xs text-slate-500">
              {isTrained ? 'Active FastAPI Model Artifact' : 'Configured PaySim Training Schema'}
            </p>
          </div>
          <dl className="space-y-3 text-xs border-t border-slate-100 pt-3">
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">Model Version</dt>
              <dd className="font-mono font-semibold text-slate-900 text-right">{data.modelVersion}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">Pipeline</dt>
              <dd className="text-slate-800 text-right">{data.algorithm}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">Last Trained</dt>
              <dd className="font-mono text-slate-800 text-right">{data.lastTrainingDate}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">Dataset</dt>
              <dd className="text-slate-800 text-right">{data.datasetInfo.name}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">PaySim Records</dt>
              <dd className="font-mono tabular-nums text-slate-900">
                {formatNumber(data.datasetInfo.totalRecords)} rows
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">Fraud Prevalence</dt>
              <dd className="font-mono tabular-nums text-slate-900">
                {data.datasetInfo.fraudPrevalencePct}%
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">Features & Split</dt>
              <dd className="font-mono tabular-nums text-slate-900">
                {data.datasetInfo.featureCount} features · {data.datasetInfo.splitRatio}
              </dd>
            </div>
          </dl>
        </div>

        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-1.5">
                <h2 className="text-sm font-semibold text-slate-900">Confusion Matrix</h2>
                <HelpTooltip text="Shows exact counts of correct approvals, false alarms, missed fraud, and caught fraud on the test split." />
              </div>
              <p className="text-xs text-slate-500">
                Predicted labels compared against actual PaySim fraud outcomes
              </p>
            </div>
          </div>

          {!isTrained ? (
            <div className="py-10 px-4 text-center bg-slate-50 border border-dashed border-slate-200 rounded-xl">
              <BrainCircuit className="w-7 h-7 text-slate-400 mx-auto mb-2" />
              <div className="text-xs font-semibold text-slate-800">
                Confusion Matrix awaits FastAPI training run
              </div>
              <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
                Once the Python ML service completes stratified evaluation on PaySim, True
                Negatives, False Positives, False Negatives, and True Positives will appear here.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-3 text-xs pt-2">
              <div />
              <div className="text-center font-semibold text-slate-600 pb-1">
                Predicted: Safe
              </div>
              <div className="text-center font-semibold text-slate-600 pb-1">
                Predicted: Fraud
              </div>

              <div className="flex items-center font-semibold text-slate-600">Actual: Safe</div>
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-center">
                <div className="text-[11px] font-medium text-emerald-700">True Negative (TN)</div>
                <div className="text-xl font-bold font-mono tabular-nums text-emerald-900 mt-1">
                  {formatNumber(cm.trueNegative)}
                </div>
              </div>
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-center">
                <div className="text-[11px] font-medium text-amber-700">False Positive (FP)</div>
                <div className="text-xl font-bold font-mono tabular-nums text-amber-900 mt-1">
                  {formatNumber(cm.falsePositive)}
                </div>
              </div>

              <div className="flex items-center font-semibold text-slate-600">Actual: Fraud</div>
              <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-center">
                <div className="text-[11px] font-medium text-red-700">False Negative (FN)</div>
                <div className="text-xl font-bold font-mono tabular-nums text-red-900 mt-1">
                  {formatNumber(cm.falseNegative)}
                </div>
              </div>
              <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-center">
                <div className="text-[11px] font-medium text-blue-700">True Positive (TP)</div>
                <div className="text-xl font-bold font-mono tabular-nums text-blue-900 mt-1">
                  {formatNumber(cm.truePositive)}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Precision-Recall Curve & Feature Importance */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="mb-4">
            <div className="flex items-center gap-1.5">
              <h2 className="text-sm font-semibold text-slate-900">Precision-Recall Curve</h2>
              <HelpTooltip text="Shows the trade-off between catching more fraud (Recall) and keeping false alarms low (Precision)." />
            </div>
            <p className="text-xs text-slate-500">
              Precision vs. Recall across threshold settings
            </p>
          </div>
          {data.precisionRecallCurve.length === 0 ? (
            <div className="h-64 flex flex-col items-center justify-center text-center bg-slate-50 border border-dashed border-slate-200 rounded-xl px-4">
              <div className="text-xs font-semibold text-slate-800">
                No curve data until FastAPI training completes
              </div>
              <p className="text-xs text-slate-500 mt-1 max-w-sm">
                We never plot synthetic precision-recall curves. Connect FastAPI to stream real
                validation points.
              </p>
            </div>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={data.precisionRecallCurve}
                  margin={{ top: 8, right: 16, left: 0, bottom: 4 }}
                >
                  <defs>
                    <linearGradient id="prGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2563EB" stopOpacity={0.22} />
                      <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis
                    dataKey="recall"
                    tick={{ fontSize: 11, fill: '#64748B' }}
                    label={{ value: 'Recall', position: 'insideBottom', offset: -2, fontSize: 11 }}
                  />
                  <YAxis domain={[0, 1]} tick={{ fontSize: 11, fill: '#64748B' }} />
                  <Tooltip
                    formatter={(v) => Number(v).toFixed(2)}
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
                    dataKey="precision"
                    name="Precision"
                    stroke="#2563EB"
                    strokeWidth={2}
                    fill="url(#prGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="mb-4">
            <div className="flex items-center gap-1.5">
              <h2 className="text-sm font-semibold text-slate-900">
                Key PaySim Signals Used by the Model
              </h2>
              <HelpTooltip text="PaySim features are derived from transaction type, amount, balance changes, and time step — excluding customer IDs." />
            </div>
            <p className="text-xs text-slate-500">
              {isTrained
                ? 'Measured feature importance from trained model'
                : 'Target PaySim engineered feature weights (customer identifiers excluded)'}
            </p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={data.featureImportance}
                layout="vertical"
                margin={{ top: 4, right: 16, left: 20, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                <XAxis
                  type="number"
                  tick={{ fontSize: 11, fill: '#64748B' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="feature"
                  width={180}
                  tick={{ fontSize: 11, fill: '#334155', fontFamily: 'IBM Plex Mono' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  formatter={(v) => `${(Number(v) * 100).toFixed(1)}%`}
                  contentStyle={{
                    backgroundColor: '#0B1528',
                    border: 'none',
                    borderRadius: '10px',
                    color: '#F8FAFC',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="importance" name="Weight" fill="#0B1528" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
