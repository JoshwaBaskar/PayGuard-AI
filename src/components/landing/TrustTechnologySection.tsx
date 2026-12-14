import { motion } from 'motion/react';
import { Activity, BarChart3, BrainCircuit, Scale } from 'lucide-react';

const CAPABILITIES = [
  {
    icon: BrainCircuit,
    title: 'Intelligent Fraud Detection',
    description:
      'Evaluates transaction velocity, account tenure, device fingerprints, and behavioral anomalies through a dedicated Python FastAPI scoring pipeline.',
  },
  {
    icon: Activity,
    title: 'Real-Time Transaction Monitoring',
    description:
      'Inspects card-present, online checkout, ACH, wire, and cross-border payment rails as events enter the settlement stream.',
  },
  {
    icon: Scale,
    title: 'Risk-Based Decision Making',
    description:
      'Translates raw probability outputs into calibrated 0–100 risk scores and configurable thresholds for review, escalation, or hold.',
  },
  {
    icon: BarChart3,
    title: 'Advanced Analytics',
    description:
      'Surfaces daily anomaly trends, payment rail exposure, and geographic risk patterns so risk teams identify emerging attack vectors early.',
  },
];

export function TrustTechnologySection() {
  return (
    <section id="solutions" className="py-20 lg:py-24 bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.4 }}
          className="max-w-2xl"
        >
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 text-balance">
            Security built for the future of digital payments.
          </h2>
          <p className="mt-4 text-base text-slate-600 leading-relaxed">
            Engineered around modular enterprise services: a Spring Boot core API for transactional
            integrity and an isolated FastAPI machine learning engine for transparent risk scoring.
          </p>
        </motion.div>

        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {CAPABILITIES.map((cap, idx) => {
            const Icon = cap.icon;
            return (
              <motion.div
                key={cap.title}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.35, delay: idx * 0.06 }}
                className="p-6 rounded-xl bg-slate-50 border border-slate-200/90 flex flex-col gap-3"
              >
                <div className="w-10 h-10 rounded-lg bg-blue-600/10 text-blue-600 flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </div>
                <h3 className="text-base font-semibold text-slate-900">{cap.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{cap.description}</p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
