import type { ReactNode } from 'react';
import { HelpTooltip } from './HelpTooltip';

interface KpiCardProps {
  label: string;
  value: string;
  context: string;
  tooltip?: string;
  tone?: 'neutral' | 'blue' | 'red' | 'amber' | 'green';
  icon?: ReactNode;
}

export function KpiCard({
  label,
  value,
  context,
  tooltip,
  tone = 'neutral',
  icon,
}: KpiCardProps) {
  const styles = {
    neutral: {
      value: 'text-slate-900',
      iconBox: 'bg-slate-100 text-slate-600',
    },
    blue: {
      value: 'text-blue-600',
      iconBox: 'bg-blue-50 text-blue-600',
    },
    red: {
      value: 'text-red-600',
      iconBox: 'bg-red-50 text-red-600',
    },
    amber: {
      value: 'text-amber-600',
      iconBox: 'bg-amber-50 text-amber-600',
    },
    green: {
      value: 'text-emerald-600',
      iconBox: 'bg-emerald-50 text-emerald-600',
    },
  }[tone];

  return (
    <div className="bg-white border border-slate-200/90 rounded-xl p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] hover:border-slate-300 transition-colors flex flex-col justify-between gap-2.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="text-xs font-medium text-slate-600 truncate">{label}</span>
          {tooltip && <HelpTooltip text={tooltip} label={`About ${label}`} />}
        </div>
        {icon && (
          <span
            className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${styles.iconBox}`}
            aria-hidden="true"
          >
            {icon}
          </span>
        )}
      </div>
      <div className={`text-2xl font-bold tracking-tight font-mono tabular-nums ${styles.value}`}>
        {value}
      </div>
      <div className="text-xs text-slate-500 leading-snug">{context}</div>
    </div>
  );
}
