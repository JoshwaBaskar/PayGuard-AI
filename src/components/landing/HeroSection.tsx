import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { HeroShieldVisual } from './HeroShieldVisual';

export function HeroSection() {
  return (
    <section
      id="product"
      className="relative overflow-hidden bg-[#060D1C] text-white pt-28 pb-20 lg:pt-36 lg:pb-28"
    >
      {/* Subtle architectural background gradient & grid */}
      <div
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(37,99,235,0.18),_transparent_55%),radial-gradient(ellipse_at_bottom_left,_rgba(6,182,212,0.10),_transparent_50%)] pointer-events-none"
        aria-hidden="true"
      />
      <div
        className="absolute inset-0 opacity-[0.06] pointer-events-none"
        style={{
          backgroundImage:
            'linear-gradient(to right, #94a3b8 1px, transparent 1px), linear-gradient(to bottom, #94a3b8 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
        aria-hidden="true"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 space-y-6"
          >
            <h1 className="text-4xl sm:text-5xl lg:text-[3.5rem] font-bold tracking-tight leading-[1.08] text-balance text-white">
              Every Transaction.
              <br />
              <span className="bg-gradient-to-r from-blue-400 via-cyan-300 to-violet-300 bg-clip-text text-transparent">
                Protected by Intelligence.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl">
              Detect payment fraud before it impacts your business. PayGuard AI combines
              intelligent risk analysis, machine learning and real-time monitoring to secure
              every digital transaction.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors shadow-lg shadow-blue-600/25 whitespace-nowrap"
              >
                Explore Platform
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-slate-200 bg-slate-900/80 border border-slate-700 hover:border-slate-500 hover:text-white rounded-lg transition-colors whitespace-nowrap"
              >
                Get Started
              </Link>
            </div>

            <div className="pt-4 border-t border-slate-800/80 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-400">
              <span>Spring Boot 3.x + JWT Security Ready</span>
              <span aria-hidden="true">·</span>
              <span>Python FastAPI + Scikit-learn Scoring</span>
              <span aria-hidden="true">·</span>
              <span>Sample Telemetry Preview Included</span>
            </div>
          </motion.div>

          <div className="lg:col-span-6">
            <HeroShieldVisual />
          </div>
        </div>
      </div>
    </section>
  );
}
