import { motion } from 'motion/react';

const STEPS = [
  {
    number: '01',
    title: 'Transaction Initiated',
    description:
      'Payment telemetry—amount, rail, sender/receiver IDs, device fingerprint, and IP context—is captured by the Spring Boot gateway.',
  },
  {
    number: '02',
    title: 'Intelligent Analysis',
    description:
      'Behavioral velocity, historical spend ratio, and account tenure features are evaluated by the Python FastAPI ML pipeline.',
  },
  {
    number: '03',
    title: 'Risk Assessment',
    description:
      'A calibrated 0–100 risk score, fraud probability, and ranked contributing factors classify the event as Legitimate, Suspicious, or High Risk.',
  },
  {
    number: '04',
    title: 'Decision & Monitoring',
    description:
      'Policy thresholds trigger automated holds or analyst alerts, routing complex anomalies directly into the Investigation Center.',
  },
];

export function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      className="py-20 lg:py-24 bg-[#071022] text-white border-b border-slate-800/80"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.4 }}
          className="max-w-2xl"
        >
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white text-balance">
            From payment initiation to audit-ready decision.
          </h2>
          <p className="mt-4 text-base text-slate-300 leading-relaxed">
            Four coordinated stages keep genuine commerce moving while isolating anomalous activity.
          </p>
        </motion.div>

        {/* Horizontal Progress Track (Desktop) */}
        <div className="mt-14 relative">
          <div
            className="hidden lg:block absolute top-5 left-8 right-8 h-px bg-slate-800"
            aria-hidden="true"
          >
            <motion.div
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              style={{ transformOrigin: 'left' }}
              className="h-full bg-gradient-to-r from-blue-500 via-cyan-400 to-violet-400"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {STEPS.map((step, idx) => (
              <motion.div
                key={step.number}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.35, delay: idx * 0.08 }}
                className="relative space-y-4"
              >
                <div className="relative z-10 w-10 h-10 rounded-full bg-[#0D1A33] border border-blue-500/60 text-cyan-300 font-mono text-xs font-semibold flex items-center justify-center">
                  {step.number}
                </div>
                <h3 className="text-lg font-semibold text-white">
                  {step.number} – {step.title}
                </h3>
                <p className="text-sm text-slate-300 leading-relaxed">{step.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
