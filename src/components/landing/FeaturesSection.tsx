import { motion } from 'motion/react';
import {
  AlertTriangle,
  BarChart3,
  Cpu,
  FolderSearch,
  Gauge,
  Network,
} from 'lucide-react';

const FEATURES = [
  {
    icon: Cpu,
    title: 'AI-Powered Fraud Detection',
    description:
      'Connects directly to Scikit-learn classification models via FastAPI to evaluate transaction attributes and surface factor-level explanations.',
    accent: 'from-blue-500/15 via-cyan-500/10 to-transparent',
    iconColor: 'text-blue-600 bg-blue-50',
  },
  {
    icon: Gauge,
    title: 'Real-Time Risk Scoring',
    description:
      'Generates calibrated 0–100 composite risk scores with Legitimate, Suspicious, and High-Risk classifications before settlement.',
    accent: 'from-cyan-500/15 via-blue-500/10 to-transparent',
    iconColor: 'text-cyan-700 bg-cyan-50',
  },
  {
    icon: Network,
    title: 'Transaction Intelligence',
    description:
      'Filter, sort, and export payment records across card, ACH, wire, wallet, and cross-border rails with full device telemetry drawers.',
    accent: 'from-violet-500/15 via-blue-500/10 to-transparent',
    iconColor: 'text-violet-700 bg-violet-50',
  },
  {
    icon: AlertTriangle,
    title: 'Fraud Alert Management',
    description:
      'Triage Critical, High, Medium, and Low alerts with investigator assignment, review notes, escalation workflows, and audit history.',
    accent: 'from-amber-500/15 via-red-500/5 to-transparent',
    iconColor: 'text-amber-700 bg-amber-50',
  },
  {
    icon: BarChart3,
    title: 'Advanced Analytics',
    description:
      'Monitor daily fraud velocity, gross transaction value trends, payment method incidence, and regional risk exposure interactively.',
    accent: 'from-blue-600/15 via-indigo-500/10 to-transparent',
    iconColor: 'text-blue-700 bg-blue-50',
  },
  {
    icon: FolderSearch,
    title: 'Investigation Management',
    description:
      'Consolidate transaction timelines, related payments, account baselines, and forensic evidence into structured case determinations.',
    accent: 'from-emerald-500/15 via-cyan-500/10 to-transparent',
    iconColor: 'text-emerald-700 bg-emerald-50',
  },
];

export function FeaturesSection() {
  return (
    <section id="features" className="py-20 lg:py-24 bg-slate-50 border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.4 }}
          className="max-w-2xl"
        >
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 text-balance">
            Complete operational coverage for payment risk teams.
          </h2>
          <p className="mt-4 text-base text-slate-600 leading-relaxed">
            Every workflow from automated transaction scoring to special-investigation case closure
            lives inside one unified platform.
          </p>
        </motion.div>

        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURES.map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <motion.article
                key={feat.title}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.35, delay: idx * 0.05 }}
                whileHover={{ y: -3 }}
                className="relative overflow-hidden bg-white border border-slate-200 rounded-xl p-6 transition-shadow duration-200 hover:shadow-md"
              >
                <div
                  className={`absolute inset-x-0 top-0 h-24 bg-gradient-to-b ${feat.accent} pointer-events-none`}
                  aria-hidden="true"
                />
                <div className="relative space-y-4">
                  <div
                    className={`w-10 h-10 rounded-lg flex items-center justify-center ${feat.iconColor}`}
                  >
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <h3 className="text-lg font-semibold text-slate-900">{feat.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{feat.description}</p>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
