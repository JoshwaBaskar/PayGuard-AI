import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Loader2, Lock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { PayGuardLogo } from '../components/PayGuardLogo';
import { SAMPLE_USERS } from '../data/sampleData';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState(SAMPLE_USERS[0].email);
  const [password, setPassword] = useState('DemoPass!2026');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes('@')) {
      setError('Enter a valid corporate email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setError(null);
    setLoading(true);
    try {
      await login({ email, password });
      navigate('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign-in failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col lg:flex-row">
      <div className="lg:w-5/12 bg-[#0B1528] text-white p-8 lg:p-12 flex flex-col justify-between">
        <div>
          <Link to="/" className="inline-block">
            <PayGuardLogo variant="dark" />
          </Link>
          <div className="mt-12 space-y-4 max-w-md">
            <h1 className="text-3xl font-bold tracking-tight text-balance">
              Enterprise Payment Security & Fraud Operations
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              Sign in with your Spring Security JWT credentials to access real-time transaction
              monitoring, ML risk scoring, and fraud case investigations.
            </p>
          </div>
        </div>

        <div className="mt-10 border-t border-slate-800 pt-6 text-xs text-slate-400 space-y-1.5">
          <div className="font-semibold text-slate-200">Server-Side Authorization</div>
          <p>
            Role claims (ADMIN, ANALYST, INVESTIGATOR) are issued and verified by the Spring Boot
            authentication service.
          </p>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-6 lg:p-12">
        <div className="w-full max-w-md space-y-6">
          <div className="flex items-center justify-between text-xs">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 font-medium text-slate-600 hover:text-slate-900"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Home
            </Link>
            <Link
              to="/dashboard"
              className="font-medium text-blue-600 hover:text-blue-700"
            >
              Open Demo Dashboard
            </Link>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-5">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Sign In to PayGuard AI</h2>
              <p className="text-xs text-slate-500 mt-1">
                Demo preview accepts sample credentials when Spring Boot is offline
              </p>
            </div>

            {error && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Corporate Email
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-10 px-3 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-medium text-slate-700">Password</label>
                  <Link
                    to="/forgot-password"
                    className="text-xs font-medium text-blue-600 hover:text-blue-700"
                  >
                    Forgot password?
                  </Link>
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full h-10 px-3 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-blue-600 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full h-10 inline-flex items-center justify-center gap-2 text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-60 transition-colors"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Lock className="w-4 h-4" />}
                {loading ? 'Authenticating...' : 'Sign In'}
              </button>
            </form>

            <div className="pt-4 border-t border-slate-100 space-y-2">
              <div className="text-[11px] font-medium text-slate-500">
                Quick-Fill Demo Role Account:
              </div>
              <div className="flex flex-wrap gap-2">
                {SAMPLE_USERS.map((u) => (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => setEmail(u.email)}
                    className="px-2.5 py-1 text-[11px] font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md"
                  >
                    {u.role}
                  </button>
                ))}
              </div>
            </div>

            <div className="text-xs text-slate-600 text-center pt-2">
              Need an operator account?{' '}
              <Link to="/register" className="font-semibold text-blue-600 hover:text-blue-700">
                Request Registration
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
