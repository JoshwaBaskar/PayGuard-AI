interface PayGuardLogoProps {
  variant?: 'dark' | 'light';
  compact?: boolean;
  showTagline?: boolean;
}

export function PayGuardLogo({
  variant = 'dark',
  compact = false,
  showTagline = true,
}: PayGuardLogoProps) {
  const titleColor = variant === 'dark' ? 'text-white' : 'text-slate-900';
  const subtitleColor = variant === 'dark' ? 'text-slate-400' : 'text-slate-500';

  return (
    <div className="flex items-center gap-3 shrink-0">
      <svg
        width="34"
        height="34"
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <path
          d="M18 2.5L5.5 7.5V16.8C5.5 24.85 10.83 31.94 18 33.8C25.17 31.94 30.5 24.85 30.5 16.8V7.5L18 2.5Z"
          fill="#2563EB"
          fillOpacity="0.18"
          stroke="#3B82F6"
          strokeWidth="1.75"
          strokeLinejoin="round"
        />
        <rect
          x="10.75"
          y="13"
          width="14.5"
          height="10"
          rx="2"
          fill="#0F172A"
          stroke="#60A5FA"
          strokeWidth="1.5"
        />
        <path d="M10.75 16.5H25.25" stroke="#60A5FA" strokeWidth="1.5" />
        <path
          d="M15.5 20L17.2 21.6L21 18.2"
          stroke="#34D399"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {!compact && (
        <div className="leading-tight">
          <div className={`text-base font-bold tracking-tight whitespace-nowrap ${titleColor}`}>
            PayGuard AI
          </div>
          {showTagline && (
            <div className={`text-[11px] font-medium whitespace-nowrap ${subtitleColor}`}>
              Intelligent Payment Security
            </div>
          )}
        </div>
      )}
    </div>
  );
}
