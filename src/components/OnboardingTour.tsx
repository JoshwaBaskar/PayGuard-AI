import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2, ShieldCheck, X } from 'lucide-react';

interface OnboardingTourProps {
  open: boolean;
  onClose: () => void;
}

const TOUR_STEPS = [
  {
    title: '1. Monitor Today’s Payment Health',
    description:
      'Your Dashboard gives you a calm, plain-language summary of total payments, suspicious activity, and recent transactions—hover any info icon to see what a metric means.',
    route: '/dashboard',
    actionLabel: 'Stay on Dashboard',
  },
  {
    title: '2. Check Any Payment for Risk',
    description:
      'Use Fraud Detection ("Check a Payment") to enter a payment amount, type, and account balance snapshot. PayGuard AI calculates a risk percentage and explains why.',
    route: '/fraud-detection',
    actionLabel: 'Go to Check a Payment',
  },
  {
    title: '3. Review Alerts & Close Cases',
    description:
      'In Fraud Alerts and Investigations, each flagged payment explains what happened, why it was flagged, and what step to take next—with confirmation before resolving.',
    route: '/fraud-alerts',
    actionLabel: 'Open Fraud Alerts',
  },
];

export function OnboardingTour({ open, onClose }: OnboardingTourProps) {
  const [step, setStep] = useState(0);
  const navigate = useNavigate();

  if (!open) return null;

  const current = TOUR_STEPS[step];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50"
      role="dialog"
      aria-modal="true"
      aria-label="PayGuard AI Quick Guide"
    >
      <div className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full p-6 shadow-xl space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-medium text-blue-600">
                Quick Guide · Step {step + 1} of {TOUR_STEPS.length}
              </div>
              <h2 className="text-base font-bold text-slate-900">{current.title}</h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
            aria-label="Close guide"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-sm text-slate-600 leading-relaxed">{current.description}</p>

        <div className="flex items-center gap-1.5">
          {TOUR_STEPS.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setStep(i)}
              aria-label={`Go to step ${i + 1}`}
              className={`h-1.5 rounded-full transition-all ${
                i === step ? 'w-8 bg-blue-600' : 'w-3 bg-slate-200 hover:bg-slate-300'
              }`}
            />
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
          <button
            type="button"
            onClick={() => {
              onClose();
              navigate(current.route);
            }}
            className="text-xs font-semibold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1"
          >
            {current.actionLabel}
            <ArrowRight className="w-3.5 h-3.5" />
          </button>

          <div className="flex items-center gap-2">
            {step > 0 && (
              <button
                type="button"
                onClick={() => setStep(step - 1)}
                className="px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg"
              >
                Back
              </button>
            )}
            {step < TOUR_STEPS.length - 1 ? (
              <button
                type="button"
                onClick={() => setStep(step + 1)}
                className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg"
              >
                Next Step
              </button>
            ) : (
              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                Finish Guide
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
