import { X, ArrowUpRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import type { Transaction } from '../types';
import {
  formatCurrency,
  formatFullDateTime,
  formatTransactionType,
} from '../utils/formatters';
import {
  RiskScoreText,
  TransactionStatusText,
  VerdictIndicator,
} from './StatusText';

interface TransactionDrawerProps {
  transaction: Transaction | null;
  onClose: () => void;
}

export function TransactionDrawer({ transaction, onClose }: TransactionDrawerProps) {
  const navigate = useNavigate();

  if (!transaction) return null;

  const originDelta = transaction.newbalanceOrig - transaction.oldbalanceOrg;
  const destDelta = transaction.newbalanceDest - transaction.oldbalanceDest;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-slate-950/40"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        className="relative w-full max-w-lg bg-white h-full border-l border-slate-200 shadow-xl flex flex-col z-10"
        aria-label="Payment Details"
      >
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div>
            <div className="text-xs text-slate-500">Payment Summary</div>
            <h2 className="text-lg font-bold font-mono tabular-nums text-slate-900">
              {transaction.id}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100"
            aria-label="Close payment details"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <div className="flex items-baseline justify-between border-b border-slate-200 pb-5">
            <div>
              <div className="text-xs text-slate-500">Payment Amount</div>
              <div className="text-3xl font-bold font-mono tabular-nums text-slate-900 mt-1">
                {formatCurrency(transaction.amount, transaction.currency)}
              </div>
              <div className="text-xs text-slate-500 mt-1 font-mono tabular-nums">
                {formatFullDateTime(transaction.timestamp)} · Step {transaction.step}
              </div>
            </div>
            <div className="text-right space-y-1.5">
              <div>
                <VerdictIndicator verdict={transaction.prediction} />
              </div>
              <div>
                <TransactionStatusText status={transaction.status} />
              </div>
              <div className="text-xs text-slate-500">
                Fraud Risk: <RiskScoreText score={transaction.riskScore} level={transaction.riskLevel} />
              </div>
            </div>
          </div>

          <section className="space-y-3">
            <h3 className="text-sm font-semibold text-slate-900">Sender & Recipient</h3>
            <dl className="grid grid-cols-2 gap-y-3 gap-x-4 text-xs border-t border-slate-100 pt-3">
              <div>
                <dt className="text-slate-500">From (Sender)</dt>
                <dd className="font-medium text-slate-900 mt-0.5">{transaction.senderName}</dd>
                <dd className="font-mono text-slate-500">{transaction.senderId}</dd>
              </div>
              <div>
                <dt className="text-slate-500">To (Recipient)</dt>
                <dd className="font-medium text-slate-900 mt-0.5">{transaction.receiverName}</dd>
                <dd className="font-mono text-slate-500">{transaction.receiverId}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Payment Type</dt>
                <dd className="font-medium text-slate-900 mt-0.5">
                  {formatTransactionType(transaction.type)}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Risk Category</dt>
                <dd className="font-semibold text-slate-900 mt-0.5">{transaction.riskLevel}</dd>
              </div>
            </dl>
          </section>

          <section className="space-y-3">
            <h3 className="text-sm font-semibold text-slate-900">Account Balance Changes</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1.5">
                <div className="text-slate-500 font-medium">Sender Account</div>
                <div className="font-mono tabular-nums text-slate-900">
                  Before: {formatCurrency(transaction.oldbalanceOrg)}
                </div>
                <div className="font-mono tabular-nums text-slate-900">
                  After: {formatCurrency(transaction.newbalanceOrig)}
                </div>
                <div className="font-mono tabular-nums text-slate-600 pt-1 border-t border-slate-200/80">
                  Change: {originDelta >= 0 ? '+' : ''}
                  {formatCurrency(originDelta)}
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1.5">
                <div className="text-slate-500 font-medium">Recipient Account</div>
                <div className="font-mono tabular-nums text-slate-900">
                  Before: {formatCurrency(transaction.oldbalanceDest)}
                </div>
                <div className="font-mono tabular-nums text-slate-900">
                  After: {formatCurrency(transaction.newbalanceDest)}
                </div>
                <div className="font-mono tabular-nums text-slate-600 pt-1 border-t border-slate-200/80">
                  Change: {destDelta >= 0 ? '+' : ''}
                  {formatCurrency(destDelta)}
                </div>
              </div>
            </div>
          </section>

          {transaction.isDemoData && (
            <div className="text-xs text-slate-500 border-t border-slate-100 pt-4">
              Sample demonstration record · Live payments will sync from Spring Boot (
              <span className="font-mono">/transactions</span>).
            </div>
          )}
        </div>

        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              onClose();
              navigate('/fraud-detection', { state: { prefillTransaction: transaction } });
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap"
          >
            Analyze Payment
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-100 transition-colors"
          >
            Cancel
          </button>
        </div>
      </aside>
    </div>
  );
}
