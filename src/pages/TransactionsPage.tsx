import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDownUp,
  ChevronLeft,
  ChevronRight,
  Download,
  FilterX,
  Search,
} from 'lucide-react';
import { usePlatformData } from '../context/PlatformDataContext';
import { useToast } from '../context/ToastContext';
import { usePagination } from '../hooks/usePagination';
import {
  RiskScoreText,
  TransactionStatusText,
} from '../components/StatusText';
import { TransactionDrawer } from '../components/TransactionDrawer';
import { DemoNotice } from '../components/DemoNotice';
import type { RiskLevel, Transaction, TransactionStatus, TransactionType } from '../types';
import {
  exportRowsToCsv,
  formatCurrency,
  formatTimestamp,
  formatTransactionType,
} from '../utils/formatters';

type SortField = 'timestamp' | 'amount' | 'riskScore' | 'id';
type SortOrder = 'asc' | 'desc';

export function TransactionsPage() {
  const { transactions, globalSearch, setGlobalSearch, systemHealth } = usePlatformData();
  const { showToast } = useToast();

  const [selectedTxn, setSelectedTxn] = useState<Transaction | null>(null);
  const [dateFilter, setDateFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | TransactionStatus>('ALL');
  const [riskFilter, setRiskFilter] = useState<'ALL' | RiskLevel>('ALL');
  const [typeFilter, setTypeFilter] = useState<'ALL' | TransactionType>('ALL');
  const [sortField, setSortField] = useState<SortField>('timestamp');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');

  const filtered = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();

    return transactions
      .filter((t) => {
        if (q) {
          const haystack = `${t.id} ${t.senderId} ${t.senderName} ${t.receiverId} ${t.receiverName}`.toLowerCase();
          if (!haystack.includes(q)) return false;
        }
        if (dateFilter && !t.timestamp.startsWith(dateFilter)) {
          return false;
        }
        if (statusFilter !== 'ALL' && t.status !== statusFilter) return false;
        if (riskFilter !== 'ALL' && t.riskLevel !== riskFilter) return false;
        if (typeFilter !== 'ALL' && t.type !== typeFilter) return false;
        return true;
      })
      .sort((a, b) => {
        const dir = sortOrder === 'asc' ? 1 : -1;
        if (sortField === 'amount') return (a.amount - b.amount) * dir;
        if (sortField === 'riskScore') return (a.riskScore - b.riskScore) * dir;
        if (sortField === 'id') return a.id.localeCompare(b.id) * dir;
        return (new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()) * dir;
      });
  }, [
    transactions,
    globalSearch,
    dateFilter,
    statusFilter,
    riskFilter,
    typeFilter,
    sortField,
    sortOrder,
  ]);

  const { page, setPage, pageSize, setPageSize, totalPages, totalItems, paginatedItems } =
    usePagination(filtered, 8);

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
  };

  const resetFilters = () => {
    setGlobalSearch('');
    setDateFilter('');
    setStatusFilter('ALL');
    setRiskFilter('ALL');
    setTypeFilter('ALL');
    setPage(1);
  };

  const handleDownloadReport = () => {
    exportRowsToCsv(
      `payguard-transactions-${new Date().toISOString().slice(0, 10)}.csv`,
      [
        { key: 'id', label: 'Transaction ID' },
        { key: 'step', label: 'Time Step' },
        { key: 'senderName', label: 'Sender Name' },
        { key: 'senderId', label: 'Sender Account' },
        { key: 'receiverName', label: 'Recipient Name' },
        { key: 'receiverId', label: 'Recipient Account' },
        { key: 'type', label: 'Payment Type' },
        { key: 'amount', label: 'Amount' },
        { key: 'oldbalanceOrg', label: 'Sender Balance Before' },
        { key: 'newbalanceOrig', label: 'Sender Balance After' },
        { key: 'status', label: 'Status' },
        { key: 'riskScore', label: 'Risk Score (%)' },
        { key: 'riskLevel', label: 'Risk Level' },
      ],
      filtered as unknown as Record<string, unknown>[]
    );
    showToast(
      'Report Downloaded',
      `Exported ${filtered.length} payment records to CSV.`
    );
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Transactions
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Search payments, filter by safety status or risk level, and inspect balance changes
          </p>
        </div>

        <button
          type="button"
          onClick={handleDownloadReport}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
        >
          <Download className="w-4 h-4 text-slate-500" />
          Download Report ({filtered.length})
        </button>
      </div>

      {systemHealth.mode === 'DEMO_SAMPLE' && (
        <DemoNotice
          title="Sample PaySim Payment Records"
          description="Displaying sample transactions with origin and destination balance snapshots. Live payments sync from Spring Boot when connected."
        />
      )}

      {/* Easy Filters */}
      <div className="bg-white border border-slate-200/90 rounded-xl p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="relative lg:col-span-2">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={globalSearch}
              onChange={(e) => {
                setGlobalSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search by sender, recipient, or payment ID..."
              aria-label="Search transactions"
              className="w-full h-10 pl-9 pr-3 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-blue-600 focus:outline-none"
            />
          </div>

          <input
            type="date"
            value={dateFilter}
            onChange={(e) => {
              setDateFilter(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by date"
            className="h-10 px-3 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-blue-600 focus:outline-none"
          />

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as 'ALL' | TransactionStatus);
              setPage(1);
            }}
            aria-label="Filter by payment status"
            className="h-10 px-3 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-blue-600 focus:outline-none"
          >
            <option value="ALL">All Statuses</option>
            <option value="SAFE">Safe</option>
            <option value="NEEDS_REVIEW">Needs Review</option>
            <option value="HIGH_RISK">High Risk</option>
            <option value="UNDER_INVESTIGATION">Under Investigation</option>
          </select>

          <div className="grid grid-cols-2 gap-2">
            <select
              value={riskFilter}
              onChange={(e) => {
                setRiskFilter(e.target.value as 'ALL' | RiskLevel);
                setPage(1);
              }}
              aria-label="Filter by risk level"
              className="h-10 px-2.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-blue-600 focus:outline-none"
            >
              <option value="ALL">All Risk</option>
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
              <option value="Critical">Critical</option>
            </select>

            <select
              value={typeFilter}
              onChange={(e) => {
                setTypeFilter(e.target.value as 'ALL' | TransactionType);
                setPage(1);
              }}
              aria-label="Filter by payment type"
              className="h-10 px-2.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-blue-600 focus:outline-none"
            >
              <option value="ALL">All Types</option>
              <option value="PAYMENT">Payment</option>
              <option value="TRANSFER">Transfer</option>
              <option value="CASH_OUT">Cash Out</option>
              <option value="CASH_IN">Cash In</option>
              <option value="DEBIT">Debit</option>
            </select>
          </div>
        </div>

        {(globalSearch ||
          dateFilter ||
          statusFilter !== 'ALL' ||
          riskFilter !== 'ALL' ||
          typeFilter !== 'ALL') && (
          <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
            <span className="text-slate-500">
              Found <span className="font-mono font-semibold text-slate-900">{filtered.length}</span>{' '}
              matching payments
            </span>
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 text-blue-600 hover:text-blue-700 font-semibold"
            >
              <FilterX className="w-3.5 h-3.5" />
              Clear Filters
            </button>
          </div>
        )}
      </div>

      {/* Readable Table */}
      <div className="bg-white border border-slate-200/90 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.03)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/90 text-xs font-semibold text-slate-600">
                <th className="py-3.5 px-4">
                  <button
                    type="button"
                    onClick={() => toggleSort('id')}
                    className="inline-flex items-center gap-1 hover:text-slate-900"
                  >
                    Payment ID <ArrowDownUp className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3.5 px-4">Sender</th>
                <th className="py-3.5 px-4">Recipient</th>
                <th className="py-3.5 px-4">Type</th>
                <th className="py-3.5 px-4 text-right">
                  <button
                    type="button"
                    onClick={() => toggleSort('amount')}
                    className="inline-flex items-center gap-1 hover:text-slate-900 ml-auto"
                  >
                    Amount <ArrowDownUp className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">
                  <button
                    type="button"
                    onClick={() => toggleSort('riskScore')}
                    className="inline-flex items-center gap-1 hover:text-slate-900 ml-auto"
                  >
                    Risk <ArrowDownUp className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3.5 px-4">
                  <button
                    type="button"
                    onClick={() => toggleSort('timestamp')}
                    className="inline-flex items-center gap-1 hover:text-slate-900"
                  >
                    Date & Time <ArrowDownUp className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3.5 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {paginatedItems.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-14 px-4 text-center">
                    <div className="text-sm font-semibold text-slate-900">
                      No payments match your current filters
                    </div>
                    <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
                      Clear your search or date filters to view all sample transactions, or run a
                      custom check in Fraud Detection.
                    </p>
                    <div className="mt-4 flex items-center justify-center gap-2.5">
                      <button
                        type="button"
                        onClick={resetFilters}
                        className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700"
                      >
                        Reset Filters
                      </button>
                      <Link
                        to="/fraud-detection"
                        className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200"
                      >
                        Analyze Payment
                      </Link>
                    </div>
                  </td>
                </tr>
              ) : (
                paginatedItems.map((txn) => (
                  <tr
                    key={txn.id}
                    onClick={() => setSelectedTxn(txn)}
                    className="hover:bg-slate-50 cursor-pointer transition-colors"
                  >
                    <td className="py-3.5 px-4 font-mono font-semibold text-blue-600 whitespace-nowrap">
                      {txn.id}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="font-medium text-slate-900">{txn.senderName}</div>
                      <div className="font-mono text-slate-400">{txn.senderId}</div>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="font-medium text-slate-900">{txn.receiverName}</div>
                      <div className="font-mono text-slate-400">{txn.receiverId}</div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-700 whitespace-nowrap">
                      {formatTransactionType(txn.type)}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums font-semibold text-slate-900 whitespace-nowrap">
                      {formatCurrency(txn.amount, txn.currency)}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <TransactionStatusText status={txn.status} />
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <RiskScoreText score={txn.riskScore} level={txn.riskLevel} />
                    </td>
                    <td className="py-3.5 px-4 font-mono tabular-nums text-slate-500 whitespace-nowrap">
                      {formatTimestamp(txn.timestamp)}
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedTxn(txn);
                        }}
                        className="text-xs font-semibold text-blue-600 hover:text-blue-700"
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="px-4 py-3 border-t border-slate-200 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs text-slate-600">
          <div className="flex items-center gap-3">
            <span className="font-mono tabular-nums">
              Page {page} of {totalPages} · {totalItems} payments
            </span>
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setPage(1);
              }}
              aria-label="Payments per page"
              className="h-8 px-2 bg-white border border-slate-200 rounded-md text-xs"
            >
              <option value={8}>8 / page</option>
              <option value={14}>14 / page</option>
              <option value={25}>25 / page</option>
            </select>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage(page - 1)}
              className="inline-flex items-center gap-1 px-3 py-1.5 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              Previous
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage(page + 1)}
              className="inline-flex items-center gap-1 px-3 py-1.5 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none"
            >
              Next
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      <TransactionDrawer transaction={selectedTxn} onClose={() => setSelectedTxn(null)} />
    </div>
  );
}
