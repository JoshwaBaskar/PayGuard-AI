import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  Loader2,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { fraudService } from '../services/fraudService';
import { useToast } from '../context/ToastContext';
import { RiskScoreGauge } from '../components/RiskScoreGauge';
import { DemoNotice } from '../components/DemoNotice';
import { HelpTooltip } from '../components/HelpTooltip';
import type {
  FraudPredictionInput,
  FraudPredictionResult,
  Transaction,
  TransactionType,
} from '../types';
import { formatFullDateTime } from '../utils/formatters';

const DEFAULT_INPUT: FraudPredictionInput = {
  step: 342,
  type: 'TRANSFER',
  amount: 4500,
  nameOrig: 'C1231006815',
  oldbalanceOrg: 4500,
  newbalanceOrig: 0,
  nameDest: 'C1666544295',
  oldbalanceDest: 0,
  newbalanceDest: 0,
};

export function FraudDetectionPage() {
  const location = useLocation();
  const state = location.state as { prefillTransaction?: Transaction } | null;
  const { showToast } = useToast();

  const [form, setForm] = useState<FraudPredictionInput>(DEFAULT_INPUT);
  const [result, setResult] = useState<FraudPredictionResult | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (state?.prefillTransaction) {
      const t = state.prefillTransaction;
      setForm({
        step: t.step,
        type: t.type,
        amount: t.amount,
        nameOrig: t.senderId,
        oldbalanceOrg: t.oldbalanceOrg,
        newbalanceOrig: t.newbalanceOrig,
        nameDest: t.receiverId,
        oldbalanceDest: t.oldbalanceDest,
        newbalanceDest: t.newbalanceDest,
      });
    }
  }, [state]);

  const validate = (): string | null => {
    if (!form.amount || form.amount <= 0) {
      return 'Please enter a payment amount greater than $0.';
    }
    if (!form.nameOrig.trim()) {
      return 'Please enter a sender account ID.';
    }
    if (!form.nameDest.trim()) {
      return 'Please enter a recipient account ID.';
    }
    if (form.oldbalanceOrg < 0 || form.newbalanceOrig < 0 || form.oldbalanceDest < 0 || form.newbalanceDest < 0) {
      return 'Account balances cannot be negative.';
    }
    if (form.step < 1) {
      return 'Time step must be 1 or greater.';
    }
    return null;
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      const prediction = await fraudService.predictTransaction(form);
      setResult(prediction);
      showToast(
        'Payment Analysis Complete',
        `Risk estimated at ${prediction.risk_score}% (${prediction.risk_level}).`,
        prediction.prediction === 'HIGH_RISK' ? 'error' : 'success'
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to analyze this payment.');
    } finally {
      setSubmitting(false);
    }
  };

  const applySample = (kind: 'suspicious' | 'safe') => {
    setError(null);
    if (kind === 'suspicious') {
      setForm({
        step: 342,
        type: 'TRANSFER',
        amount: 14850,
        nameOrig: 'C1231006815',
        oldbalanceOrg: 14850,
        newbalanceOrig: 0,
        nameDest: 'C1666544295',
        oldbalanceDest: 0,
        newbalanceDest: 0,
      });
    } else {
      setForm({
        step: 341,
        type: 'PAYMENT',
        amount: 184.25,
        nameOrig: 'C2048537720',
        oldbalanceOrg: 4120.25,
        newbalanceOrig: 3936.0,
        nameDest: 'M2044282225',
        oldbalanceDest: 0,
        newbalanceDest: 0,
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Check a Payment
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Enter payment details to understand its potential risk.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => applySample('suspicious')}
            className="px-3.5 py-2 text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-lg hover:bg-red-100 transition-colors whitespace-nowrap"
          >
            Try Risky Example
          </button>
          <button
            type="button"
            onClick={() => applySample('safe')}
            className="px-3.5 py-2 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg hover:bg-emerald-100 transition-colors whitespace-nowrap"
          >
            Try Safe Example
          </button>
        </div>
      </div>

      <DemoNotice
        tone="warning"
        title="Demonstration Scoring Notice"
        description="When the Python FastAPI ML service (VITE_ML_API_URL) is offline, PayGuard AI uses a transparent PaySim-based demonstration heuristic so you can preview the workflow."
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Friendly Grouped Form */}
        <form
          onSubmit={handleAnalyze}
          noValidate
          className="lg:col-span-7 bg-white border border-slate-200/90 rounded-xl p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-6"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <span className="text-sm font-semibold text-slate-900">Payment Information</span>
            <button
              type="button"
              onClick={() => {
                setForm(DEFAULT_INPUT);
                setResult(null);
                setError(null);
              }}
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-800"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Form
            </button>
          </div>

          {error && (
            <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
              {error}
            </div>
          )}

          {/* Section 1: Payment Basics */}
          <div className="space-y-3">
            <h2 className="text-xs font-semibold text-slate-700">1. Payment Basics</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Payment Type <span className="text-red-600">*</span>
                </label>
                <select
                  value={form.type}
                  onChange={(e) => setForm({ ...form, type: e.target.value as TransactionType })}
                  className="w-full h-10 px-3 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-blue-600 focus:outline-none"
                >
                  <option value="PAYMENT">Payment</option>
                  <option value="TRANSFER">Transfer</option>
                  <option value="CASH_OUT">Cash Out</option>
                  <option value="CASH_IN">Cash In</option>
                  <option value="DEBIT">Debit</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Amount (USD) <span className="text-red-600">*</span>
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  required
                  placeholder="e.g. 1500.00"
                  value={form.amount}
                  onChange={(e) => setForm({ ...form, amount: Number(e.target.value) })}
                  className="w-full h-10 px-3 text-sm font-mono tabular-nums bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="flex items-center gap-1 text-xs font-medium text-slate-700 mb-1.5">
                  Time Step (Hour) <span className="text-red-600">*</span>
                  <HelpTooltip text="Hourly time step from the PaySim transaction sequence (e.g., 1 to 744)." />
                </label>
                <input
                  type="number"
                  min="1"
                  required
                  placeholder="e.g. 342"
                  value={form.step}
                  onChange={(e) => setForm({ ...form, step: Number(e.target.value) })}
                  className="w-full h-10 px-3 text-sm font-mono tabular-nums bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-blue-600 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Sender Account Balances */}
          <div className="space-y-3 pt-2 border-t border-slate-100">
            <h2 className="text-xs font-semibold text-slate-700">2. Sender Account Balances</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Sender Account ID <span className="text-red-600">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. C1231006815"
                  value={form.nameOrig}
                  onChange={(e) => setForm({ ...form, nameOrig: e.target.value })}
                  className="w-full h-10 px-3 text-sm font-mono bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Balance Before (USD) <span className="text-red-600">*</span>
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  required
                  placeholder="0.00"
                  value={form.oldbalanceOrg}
                  onChange={(e) => setForm({ ...form, oldbalanceOrg: Number(e.target.value) })}
                  className="w-full h-10 px-3 text-sm font-mono tabular-nums bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Balance After (USD) <span className="text-red-600">*</span>
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  required
                  placeholder="0.00"
                  value={form.newbalanceOrig}
                  onChange={(e) => setForm({ ...form, newbalanceOrig: Number(e.target.value) })}
                  className="w-full h-10 px-3 text-sm font-mono tabular-nums bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-blue-600 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Section 3: Recipient Account Balances */}
          <div className="space-y-3 pt-2 border-t border-slate-100">
            <h2 className="text-xs font-semibold text-slate-700">3. Recipient Account Balances</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Recipient Account ID <span className="text-red-600">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. C1666544295"
                  value={form.nameDest}
                  onChange={(e) => setForm({ ...form, nameDest: e.target.value })}
                  className="w-full h-10 px-3 text-sm font-mono bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Balance Before (USD) <span className="text-red-600">*</span>
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  required
                  placeholder="0.00"
                  value={form.oldbalanceDest}
                  onChange={(e) => setForm({ ...form, oldbalanceDest: Number(e.target.value) })}
                  className="w-full h-10 px-3 text-sm font-mono tabular-nums bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Balance After (USD) <span className="text-red-600">*</span>
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  required
                  placeholder="0.00"
                  value={form.newbalanceDest}
                  onChange={(e) => setForm({ ...form, newbalanceDest: Number(e.target.value) })}
                  className="w-full h-10 px-3 text-sm font-mono tabular-nums bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-blue-600 focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="pt-2 flex items-center justify-between gap-3">
            <span className="text-xs text-slate-400">
              <span className="text-red-600">*</span> Required fields
            </span>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-60 transition-colors"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              {submitting ? 'Checking Payment...' : 'Analyze Payment'}
            </button>
          </div>
        </form>

        {/* Friendly Prediction Result */}
        <div className="lg:col-span-5 bg-white border border-slate-200/90 rounded-xl p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-5">
          <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">Risk Check Result</h2>
            {result && (
              <span className="text-xs font-medium text-slate-500">
                {result.isIllustrativeDemo ? 'Demonstration Result' : 'Live ML Prediction'}
              </span>
            )}
          </div>

          {!result ? (
            <div className="py-16 text-center space-y-2">
              <div className="text-sm font-semibold text-slate-900">
                Ready to check a payment
              </div>
              <p className="text-xs text-slate-500 max-w-xs mx-auto leading-relaxed">
                Fill out the payment details on the left—or click “Try Risky Example”—then click{' '}
                <strong>Analyze Payment</strong>.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="flex flex-col items-center border-b border-slate-100 pb-4">
                <RiskScoreGauge score={result.risk_score} verdict={result.prediction} />
                <div className="mt-2 flex items-center gap-2 text-xs text-slate-700">
                  {result.prediction === 'HIGH_RISK' ? (
                    <ShieldAlert className="w-4 h-4 text-red-600" />
                  ) : result.prediction === 'SUSPICIOUS' ? (
                    <AlertTriangle className="w-4 h-4 text-amber-600" />
                  ) : (
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  )}
                  <span>
                    Risk Category: <strong>{result.risk_level}</strong> · Fraud Probability{' '}
                    <strong className="font-mono tabular-nums">
                      {(result.fraud_probability * 100).toFixed(1)}%
                    </strong>
                  </span>
                </div>
              </div>

              {/* Plain-Language Explanation */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
                <div className="text-xs font-semibold text-slate-900">What this means</div>
                <p className="text-xs text-slate-700 leading-relaxed">{result.plainExplanation}</p>
              </div>

              {/* Recommended Next Action */}
              <div className="p-4 rounded-xl bg-blue-50/70 border border-blue-200/80 space-y-1.5">
                <div className="text-xs font-semibold text-blue-900 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-blue-600" />
                  Recommended Next Action
                </div>
                <p className="text-xs text-slate-700 leading-relaxed">{result.recommendedAction}</p>
              </div>

              {/* Main Risk Indicators */}
              <div className="space-y-3">
                <h3 className="text-xs font-semibold text-slate-900">Main Risk Indicators</h3>
                <div className="space-y-2.5">
                  {result.contributingFactors.map((factor, idx) => {
                    const isRisk = factor.direction === 'INCREASES_RISK';
                    return (
                      <div key={idx} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-slate-800">{factor.feature}</span>
                          <span
                            className={`font-mono tabular-nums font-semibold ${
                              isRisk ? 'text-red-600' : 'text-emerald-600'
                            }`}
                          >
                            {isRisk ? '+' : '-'}
                            {factor.impactWeight} pts
                          </span>
                        </div>
                        <p className="text-xs text-slate-500">{factor.detail}</p>
                      </div>
                    );
                  })}
                </div>
              </div>

              <dl className="grid grid-cols-2 gap-2 text-xs border-t border-slate-100 pt-3 text-slate-500">
                <div>
                  <dt>Reference ID</dt>
                  <dd className="font-mono text-slate-800">{result.transaction_id}</dd>
                </div>
                <div>
                  <dt>Checked At</dt>
                  <dd className="font-mono tabular-nums text-slate-800">
                    {formatFullDateTime(result.prediction_timestamp)}
                  </dd>
                </div>
                <div className="col-span-2">
                  <dt>Engine / Model</dt>
                  <dd className="font-mono text-slate-800">{result.model_version}</dd>
                </div>
              </dl>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
