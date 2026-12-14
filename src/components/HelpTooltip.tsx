import { useState } from 'react';
import { HelpCircle } from 'lucide-react';

interface HelpTooltipProps {
  text: string;
  label?: string;
}

export function HelpTooltip({ text, label = 'Metric explanation' }: HelpTooltipProps) {
  const [open, setOpen] = useState(false);

  return (
    <span
      className="relative inline-flex items-center"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        onBlur={() => setOpen(false)}
        aria-label={label}
        aria-expanded={open}
        className="p-0.5 rounded-full text-slate-400 hover:text-blue-600 transition-colors"
      >
        <HelpCircle className="w-3.5 h-3.5" />
      </button>
      {open && (
        <span
          role="tooltip"
          className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-60 bg-[#0B1528] text-slate-100 text-xs leading-relaxed rounded-lg px-3 py-2 shadow-lg z-50 pointer-events-none"
        >
          {text}
        </span>
      )}
    </span>
  );
}
