import { Link } from 'react-router-dom';
import { ArrowRight, Code2, Cpu, Database, Lock } from 'lucide-react';
import { LandingNavbar } from '../components/landing/LandingNavbar';
import { LandingFooter } from '../components/landing/LandingFooter';

export function DocumentationPage() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <LandingNavbar />

      <div className="bg-[#060D1C] text-white pt-28 pb-14 border-b border-slate-800">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
            Platform Architecture & API Integration Guide
          </h1>
          <p className="text-sm sm:text-base text-slate-300 max-w-2xl">
            Connect the PayGuard AI React frontend to your Java 21 / Spring Boot 3.x backend and
            Python FastAPI machine learning scoring service.
          </p>
        </div>
      </div>

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
        <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2.5 text-slate-900">
            <Code2 className="w-5 h-5 text-blue-600" />
            <h2 className="text-lg font-bold">1. Environment Configuration</h2>
          </div>
          <p className="text-sm text-slate-600">
            Configure both backend service URLs in your local <span className="font-mono">.env</span>{' '}
            file using <span className="font-mono">.env.example</span> as the template:
          </p>
          <pre className="bg-slate-900 text-slate-100 rounded-lg p-4 text-xs font-mono overflow-x-auto">
{`VITE_API_BASE_URL="http://localhost:8080/api/v1"
VITE_ML_API_URL="http://localhost:8000/api/v1"
VITE_API_TIMEOUT_MS="10000"`}
          </pre>
        </section>

        <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2.5 text-slate-900">
            <Database className="w-5 h-5 text-blue-600" />
            <h2 className="text-lg font-bold">2. Spring Boot 3.x REST Contract</h2>
          </div>
          <p className="text-sm text-slate-600">
            The centralized client in <span className="font-mono">src/services/</span> attaches
            JWT Bearer headers and expects the following REST endpoints:
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-2 pr-4">Method & Path</th>
                  <th className="py-2 px-4">Purpose</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono">
                <tr>
                  <td className="py-2.5 pr-4 text-blue-700">POST /auth/login · /auth/register</td>
                  <td className="py-2.5 px-4 font-sans text-slate-700">
                    Issues JWT access tokens and registers pending operator accounts
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 text-blue-700">GET /transactions</td>
                  <td className="py-2.5 px-4 font-sans text-slate-700">
                    Returns monitored payment records stored in MySQL
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 text-blue-700">GET /alerts · PATCH /alerts/:id/status</td>
                  <td className="py-2.5 px-4 font-sans text-slate-700">
                    Loads fraud alert queue and persists review/escalation/resolution actions
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 text-blue-700">GET /investigations · POST /investigations/:id/decision</td>
                  <td className="py-2.5 px-4 font-sans text-slate-700">
                    Manages case files, evidence records, and final determinations
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 text-blue-700">GET /analytics/overview</td>
                  <td className="py-2.5 px-4 font-sans text-slate-700">
                    Aggregates time-series throughput, rail distribution, and geographic metrics
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2.5 text-slate-900">
            <Cpu className="w-5 h-5 text-blue-600" />
            <h2 className="text-lg font-bold">3. Python FastAPI ML Service Contract</h2>
          </div>
          <p className="text-sm text-slate-600">
            The Scikit-learn scoring service integrates through{' '}
            <span className="font-mono">VITE_ML_API_URL</span>:
          </p>
          <ul className="list-disc pl-5 text-sm text-slate-600 space-y-1.5">
            <li>
              <span className="font-mono text-slate-900">POST /predict</span> — Evaluates
              transaction payload and returns verdict, fraud probability, 0–100 score, and
              contributing factors.
            </li>
            <li>
              <span className="font-mono text-slate-900">GET /model/performance</span> — Returns
              real validation metrics, confusion matrix counts, and precision-recall curve points.
            </li>
          </ul>
        </section>

        <section className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-start gap-3">
            <Lock className="w-5 h-5 text-blue-600 mt-0.5 shrink-0" />
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Explore the Interactive Demo Workspace
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                Inspect all 9 fraud operations modules running with clearly labeled sample data.
              </p>
            </div>
          </div>
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg whitespace-nowrap shrink-0"
          >
            Launch Dashboard
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </section>
      </main>

      <LandingFooter />
    </div>
  );
}
