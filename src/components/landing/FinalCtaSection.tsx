import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';

export function FinalCtaSection() {
  const scrollToFeatures = () => {
    const el = document.querySelector('#features');
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section className="py-20 lg:py-24 bg-slate-50 border-b border-slate-200">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.4 }}
          className="bg-[#0B1528] text-white rounded-2xl p-8 sm:p-14 border border-slate-800 relative overflow-hidden"
        >
          <div
            className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(37,99,235,0.24),_transparent_55%)] pointer-events-none"
            aria-hidden="true"
          />
          <div className="relative space-y-5">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white text-balance">
              Make every transaction a safer one.
            </h2>
            <p className="text-base text-slate-300 max-w-xl mx-auto leading-relaxed">
              Bring intelligence and visibility to your payment security operations.
            </p>
            <div className="pt-2 flex flex-wrap items-center justify-center gap-3.5">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap"
              >
                Get Started
                <ArrowRight className="w-4 h-4" />
              </Link>
              <button
                type="button"
                onClick={scrollToFeatures}
                className="px-6 py-3 text-sm font-semibold text-slate-200 bg-slate-900/70 border border-slate-700 hover:border-slate-500 hover:text-white rounded-lg transition-colors whitespace-nowrap"
              >
                Explore Features
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
