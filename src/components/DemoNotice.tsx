import { Info } from 'lucide-react';

interface DemoNoticeProps {
  title: string;
  description: string;
  tone?: 'info' | 'warning';
}

export function DemoNotice({ title, description, tone = 'info' }: DemoNoticeProps) {
  const styles =
    tone === 'warning'
      ? 'bg-amber-50/70 border-amber-200 text-amber-900'
      : 'bg-blue-50/70 border-blue-200 text-slate-800';

  const iconColor = tone === 'warning' ? 'text-amber-600' : 'text-blue-600';

  return (
    <div className={`border rounded-xl px-4 py-3 flex items-start gap-3 ${styles}`}>
      <Info className={`w-4 h-4 mt-0.5 shrink-0 ${iconColor}`} aria-hidden="true" />
      <div className="text-xs leading-relaxed">
        <span className="font-semibold">{title}</span>
        <span className="mx-1.5 text-slate-400" aria-hidden="true">
          ·
        </span>
        <span className="text-slate-600">{description}</span>
      </div>
    </div>
  );
}
