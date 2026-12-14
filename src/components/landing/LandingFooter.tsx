import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { X } from 'lucide-react';
import { PayGuardLogo } from '../PayGuardLogo';

type ModalTopic = 'contact' | 'privacy' | 'terms' | null;

export function LandingFooter() {
  const [modal, setModal] = useState<ModalTopic>(null);
  const location = useLocation();
  const navigate = useNavigate();

  const handleAnchor = (href: string) => {
    if (location.pathname !== '/') {
      navigate('/');
      setTimeout(() => {
        document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
      return;
    }
    document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#060D1C] text-slate-300 border-t border-slate-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-10">
          <div className="lg:col-span-2 space-y-4">
            <PayGuardLogo variant="dark" />
            <p className="text-xs text-slate-400 leading-relaxed max-w-sm">
              Enterprise payment fraud detection, real-time ML risk scoring, and structured
              investigation workflows engineered for Spring Boot and FastAPI architectures.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold text-white mb-3">Product</h3>
            <ul className="space-y-2 text-xs text-slate-400">
              <li>
                <button
                  type="button"
                  onClick={() => handleAnchor('#product')}
                  className="hover:text-white transition-colors"
                >
                  Overview
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleAnchor('#solutions')}
                  className="hover:text-white transition-colors"
                >
                  Solutions
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleAnchor('#how-it-works')}
                  className="hover:text-white transition-colors"
                >
                  How It Works
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleAnchor('#security')}
                  className="hover:text-white transition-colors"
                >
                  Security
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold text-white mb-3">Platform Features</h3>
            <ul className="space-y-2 text-xs text-slate-400">
              <li>
                <Link to="/dashboard" className="hover:text-white transition-colors">
                  Operations Dashboard
                </Link>
              </li>
              <li>
                <Link to="/transactions" className="hover:text-white transition-colors">
                  Transaction Ledger
                </Link>
              </li>
              <li>
                <Link to="/fraud-detection" className="hover:text-white transition-colors">
                  AI Fraud Detection
                </Link>
              </li>
              <li>
                <Link to="/fraud-alerts" className="hover:text-white transition-colors">
                  Fraud Alert Queue
                </Link>
              </li>
              <li>
                <Link to="/investigations" className="hover:text-white transition-colors">
                  Investigation Center
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold text-white mb-3">Resources & Legal</h3>
            <ul className="space-y-2 text-xs text-slate-400">
              <li>
                <Link to="/documentation" className="hover:text-white transition-colors">
                  Documentation
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setModal('contact')}
                  className="hover:text-white transition-colors"
                >
                  Contact
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setModal('privacy')}
                  className="hover:text-white transition-colors"
                >
                  Privacy Policy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setModal('terms')}
                  className="hover:text-white transition-colors"
                >
                  Terms of Service
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <span>© {new Date().getFullYear()} PayGuard AI. All rights reserved.</span>
          <span>Intelligent Payment Security</span>
        </div>
      </div>

      {/* Info Modal for Contact / Privacy / Terms */}
      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70">
          <div className="bg-white text-slate-900 rounded-xl border border-slate-200 max-w-lg w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-base font-bold text-slate-900">
                {modal === 'contact'
                  ? 'Contact PayGuard AI Engineering'
                  : modal === 'privacy'
                    ? 'Privacy Policy Summary'
                    : 'Terms of Service Summary'}
              </h2>
              <button
                type="button"
                onClick={() => setModal(null)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="text-xs text-slate-600 leading-relaxed space-y-3">
              {modal === 'contact' && (
                <>
                  <p>
                    For enterprise integration inquiries, Spring Boot / FastAPI deployment
                    architecture, or security reviews, contact{' '}
                    <span className="font-mono font-semibold text-slate-900">
                      security@payguard-ai.example
                    </span>
                    .
                  </p>
                  <p>
                    You can also inspect the full API contract inside the{' '}
                    <Link
                      to="/documentation"
                      onClick={() => setModal(null)}
                      className="text-blue-600 font-semibold hover:underline"
                    >
                      Documentation
                    </Link>{' '}
                    page.
                  </p>
                </>
              )}
              {modal === 'privacy' && (
                <p>
                  PayGuard AI processes transaction telemetry strictly for fraud risk evaluation,
                  alert triage, and audit compliance. In demonstration mode, no personal financial
                  data is transmitted to external servers; all sample records remain local in your
                  browser session.
                </p>
              )}
              {modal === 'terms' && (
                <p>
                  This frontend application is provided for integration with authorized Spring Boot
                  and Python FastAPI backend services. Operational fraud blocking decisions and
                  role-based permissions must be validated server-side prior to production use.
                </p>
              )}
            </div>
            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setModal(null)}
                className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </footer>
  );
}
