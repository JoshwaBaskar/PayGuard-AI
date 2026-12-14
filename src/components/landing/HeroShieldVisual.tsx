import { motion } from 'motion/react';
import { Activity, AlertTriangle, ShieldCheck, Server } from 'lucide-react';

const PARTICLES = [
  { x: 42, y: 58, delay: 0, size: 3 },
  { x: 295, y: 74, delay: 0.6, size: 2.5 },
  { x: 64, y: 270, delay: 1.1, size: 3 },
  { x: 280, y: 252, delay: 0.4, size: 2.5 },
  { x: 170, y: 28, delay: 0.8, size: 2 },
  { x: 185, y: 312, delay: 1.4, size: 2.5 },
];

export function HeroShieldVisual() {
  return (
    <div className="relative w-full max-w-[560px] mx-auto py-8 sm:py-10 select-none">
      {/* Ambient Radial Glow */}
      <div
        className="absolute inset-8 rounded-full bg-gradient-to-tr from-blue-600/20 via-cyan-500/10 to-violet-500/15 blur-3xl pointer-events-none"
        aria-hidden="true"
      />

      {/* Central 3D-Inspired Shield & Orbital Security Rings */}
      <div className="relative mx-auto w-[300px] h-[300px] sm:w-[340px] sm:h-[340px] flex items-center justify-center">
        <svg
          viewBox="0 0 340 340"
          className="w-full h-full overflow-visible"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="shieldCoreGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#1E3A8A" stopOpacity="0.95" />
              <stop offset="55%" stopColor="#0F172A" stopOpacity="0.98" />
              <stop offset="100%" stopColor="#172554" stopOpacity="0.95" />
            </linearGradient>
            <linearGradient id="ringBlueGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.85" />
              <stop offset="50%" stopColor="#22D3EE" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0.7" />
            </linearGradient>
          </defs>

          {/* Outer Orbital Ring */}
          <motion.g
            animate={{ rotate: 360 }}
            transition={{ duration: 36, repeat: Infinity, ease: 'linear' }}
            style={{ transformOrigin: '170px 170px' }}
          >
            <circle
              cx="170"
              cy="170"
              r="148"
              fill="none"
              stroke="url(#ringBlueGrad)"
              strokeWidth="1"
              strokeDasharray="6 8"
              strokeOpacity="0.45"
            />
            <circle cx="170" cy="22" r="4" fill="#22D3EE" />
            <circle cx="318" cy="170" r="3" fill="#60A5FA" />
          </motion.g>

          {/* Middle Security Ring */}
          <motion.g
            animate={{ rotate: -360 }}
            transition={{ duration: 24, repeat: Infinity, ease: 'linear' }}
            style={{ transformOrigin: '170px 170px' }}
          >
            <circle
              cx="170"
              cy="170"
              r="116"
              fill="none"
              stroke="#3B82F6"
              strokeWidth="1.25"
              strokeDasharray="18 10 4 10"
              strokeOpacity="0.55"
            />
            <circle cx="170" cy="54" r="3.5" fill="#818CF8" />
          </motion.g>

          {/* Inner Telemetry Ring */}
          <circle
            cx="170"
            cy="170"
            r="88"
            fill="none"
            stroke="#1E40AF"
            strokeWidth="1"
            strokeOpacity="0.5"
          />

          {/* Subtle Particle Signals */}
          {PARTICLES.map((p, idx) => (
            <motion.circle
              key={idx}
              cx={p.x}
              cy={p.y}
              r={p.size}
              fill="#38BDF8"
              animate={{ opacity: [0.2, 0.9, 0.2], scale: [0.9, 1.25, 0.9] }}
              transition={{
                duration: 3.4,
                delay: p.delay,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            />
          ))}

          {/* 3D Layered Shield */}
          <motion.g
            animate={{ y: [-4, 4, -4] }}
            transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
          >
            {/* Outer Shield Extrusion */}
            <path
              d="M170 84L108 109V163.5C108 205.5 134.5 243.4 170 256C205.5 243.4 232 205.5 232 163.5V109L170 84Z"
              fill="url(#shieldCoreGrad)"
              stroke="url(#ringBlueGrad)"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            {/* Inner Bevel */}
            <path
              d="M170 95L119 116V162.5C119 197.8 141.2 229.8 170 241.2C198.8 229.8 221 197.8 221 162.5V116L170 95Z"
              fill="none"
              stroke="#60A5FA"
              strokeOpacity="0.35"
              strokeWidth="1"
            />
            {/* Payment Card Glyph inside Shield */}
            <rect
              x="138"
              y="146"
              width="64"
              height="42"
              rx="6"
              fill="#0B1528"
              stroke="#38BDF8"
              strokeWidth="1.5"
            />
            <line x1="138" y1="160" x2="202" y2="160" stroke="#3B82F6" strokeWidth="1.5" />
            <rect x="147" y="169" width="14" height="9" rx="2" fill="#2563EB" fillOpacity="0.5" />
            <path
              d="M178 175L183.5 180.5L193 170"
              stroke="#34D399"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </motion.g>
        </svg>
      </div>

      {/* 4 Floating Dashboard Preview Cards (Sample Telemetry) */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.15 }}
        className="sm:absolute sm:top-4 sm:left-0 bg-[#0D1A33]/95 border border-slate-700/80 rounded-xl px-4 py-3 shadow-lg max-w-[215px] mt-3 sm:mt-0"
      >
        <div className="flex items-center justify-between gap-3">
          <span className="text-[11px] font-medium text-slate-400">Transactions Monitored</span>
          <Activity className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
        </div>
        <div className="mt-1 text-lg font-bold font-mono tabular-nums text-white">148,920</div>
        <div className="text-[11px] text-slate-400">Sample telemetry window</div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.25 }}
        className="sm:absolute sm:top-6 sm:right-0 bg-[#0D1A33]/95 border border-slate-700/80 rounded-xl px-4 py-3 shadow-lg max-w-[210px] mt-3 sm:mt-0"
      >
        <div className="flex items-center justify-between gap-3">
          <span className="text-[11px] font-medium text-slate-400">Risk Detection</span>
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
        </div>
        <div className="mt-1 text-lg font-bold font-mono tabular-nums text-emerald-400">
          Score 18.4
        </div>
        <div className="text-[11px] text-slate-400">Avg. composite risk index</div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.35 }}
        className="sm:absolute sm:bottom-6 sm:left-0 bg-[#0D1A33]/95 border border-slate-700/80 rounded-xl px-4 py-3 shadow-lg max-w-[215px] mt-3 sm:mt-0"
      >
        <div className="flex items-center justify-between gap-3">
          <span className="text-[11px] font-medium text-slate-400">Fraud Alerts</span>
          <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
        </div>
        <div className="mt-1 text-lg font-bold font-mono tabular-nums text-white">
          4 Active Cases
        </div>
        <div className="text-[11px] text-amber-400">Priority triage queue</div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.45 }}
        className="sm:absolute sm:bottom-4 sm:right-0 bg-[#0D1A33]/95 border border-slate-700/80 rounded-xl px-4 py-3 shadow-lg max-w-[215px] mt-3 sm:mt-0"
      >
        <div className="flex items-center justify-between gap-3">
          <span className="text-[11px] font-medium text-slate-400">System Status</span>
          <Server className="w-3.5 h-3.5 text-blue-400 shrink-0" />
        </div>
        <div className="mt-1 text-sm font-semibold text-white">API + ML Ready</div>
        <div className="text-[11px] text-slate-400">Spring Boot · FastAPI target</div>
      </motion.div>
    </div>
  );
}
