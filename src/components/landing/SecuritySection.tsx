import { motion } from 'motion/react';
import { Activity, ClipboardList, KeyRound, Lock, ShieldCheck } from 'lucide-react';

const PILLARS = [
  {
    icon: Lock,
    title: 'Secure Authentication',
    description:
      'Prepared for Spring Security stateless JWT authentication with Bearer token headers, request timeouts, and server-side token validation.',
  },
  {
    icon: KeyRound,
    title: 'Role-Based Access',
    description:
      'Separates privileges across ADMIN, ANALYST, and INVESTIGATOR scopes—with authorization enforced on the Spring Boot backend, never UI-only.',
  },
  {
    icon: Activity,
    title: 'Transaction Monitoring',
    description:
      'Tracks velocity bursts, unusual settlement rails, and device anomalies across incoming payment flows before funds settle.',
  },
  {
    icon: ClipboardList,
    title: 'Audit Trails',
    description:
      'Logs authentication attempts, alert status transitions, investigation notes, and denied access attempts with actor and timestamp context.',
  },
  {
    icon: ShieldCheck,
    title: 'Risk Analysis',
    description:
      'Pairs model probability scoring with transparent contributing-factor breakdowns so investigators can justify every escalation or hold.',
  },
];

export function SecuritySection() {
  return (
    <section
      id="security"
      className="py-20 lg:py-24 bg-[#060D1C] text-white border-b border-slate-800/80"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.4 }}
            className="lg:col-span-5 space-y-4"
          >
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white text-balance">
              Trust every transaction. Question every anomaly.
            </h2>
            <p className="text-base text-slate-300 leading-relaxed">
              PayGuard AI is architected with defense-in-depth principles across identity,
              authorization, monitoring, and forensic traceability.
            </p>
            <p className="text-xs text-slate-400 leading-relaxed pt-2 border-t border-slate-800">
              Architectural readiness notice: PayGuard AI does not claim third-party regulatory
              certifications until formal audits are completed on your deployed infrastructure.
            </p>
          </motion.div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
            {PILLARS.map((pillar, idx) => {
              const Icon = pillar.icon;
              return (
                <motion.div
                  key={pillar.title}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.35, delay: idx * 0.05 }}
                  className={`p-5 rounded-xl bg-[#0B1528] border border-slate-800 space-y-2.5 ${
                    idx === PILLARS.length - 1 ? 'sm:col-span-2' : ''
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4 text-cyan-400 shrink-0" aria-hidden="true" />
                    <h3 className="text-sm font-semibold text-white">{pillar.title}</h3>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    {pillar.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
