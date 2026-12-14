import type { FraudVerdict } from '../types';

interface RiskScoreGaugeProps {
  score: number;
  verdict: FraudVerdict;
}

export function RiskScoreGauge({ score, verdict }: RiskScoreGaugeProps) {
  const clamped = Math.max(0, Math.min(100, score));
  const radius = 58;
  const circumference = Math.PI * radius;
  const dashOffset = circumference - (clamped / 100) * circumference;

  const strokeColor =
    verdict === 'HIGH_RISK' ? '#DC2626' : verdict === 'SUSPICIOUS' ? '#D97706' : '#16A34A';

  const label =
    verdict === 'HIGH_RISK'
      ? 'High Risk'
      : verdict === 'SUSPICIOUS'
        ? 'Needs Review'
        : 'Safe';

  return (
    <div className="flex flex-col items-center justify-center py-2">
      <svg width="170" height="102" viewBox="0 0 170 102" aria-label={`Fraud risk ${clamped} percent`}>
        <path
          d="M 27 84 A 58 58 0 0 1 143 84"
          fill="none"
          stroke="#E2E8F0"
          strokeWidth="12"
          strokeLinecap="round"
        />
        <path
          d="M 27 84 A 58 58 0 0 1 143 84"
          fill="none"
          stroke={strokeColor}
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          style={{ transition: 'stroke-dashoffset 200ms cubic-bezier(0.16, 1, 0.3, 1)' }}
        />
        <text
          x="85"
          y="69"
          textAnchor="middle"
          className="fill-slate-900 font-mono"
          style={{ fontSize: '26px', fontWeight: 700 }}
        >
          {clamped}%
        </text>
        <text
          x="85"
          y="88"
          textAnchor="middle"
          className="fill-slate-500"
          style={{ fontSize: '11px', fontWeight: 500 }}
        >
          Fraud Risk
        </text>
      </svg>
      <div className="mt-1 text-sm font-semibold" style={{ color: strokeColor }}>
        {label}
      </div>
    </div>
  );
}
