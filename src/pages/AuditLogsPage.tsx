import { useMemo, useState } from 'react';
import { CheckCircle2, Search, XCircle } from 'lucide-react';
import { usePlatformData } from '../context/PlatformDataContext';
import { HelpTooltip } from '../components/HelpTooltip';
import { formatFullDateTime } from '../utils/formatters';
import type { AuditLogEntry } from '../types';

export function AuditLogsPage() {
  const { auditLogs } = usePlatformData();
  const [query, setQuery] = useState('');
  const [resourceFilter, setResourceFilter] = useState<'ALL' | AuditLogEntry['resourceType']>('ALL');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return auditLogs.filter((log) => {
      if (resourceFilter !== 'ALL' && log.resourceType !== resourceFilter) return false;
      if (q) {
        const hay =
          `${log.id} ${log.actorName} ${log.action} ${log.resourceId} ${log.details}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [auditLogs, query, resourceFilter]);

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Audit History
          </h1>
          <HelpTooltip text="Every sign-in, alert update, case decision, and policy change is recorded here for compliance and accountability." />
        </div>
        <p className="text-sm text-slate-500 mt-0.5">
          Clear timeline of user actions, alert reviews, case decisions, and access checks
        </p>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by team member, action, ID, or summary..."
            className="w-full h-9 pl-9 pr-3 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-blue-600 focus:outline-none"
          />
        </div>
        <select
          value={resourceFilter}
          onChange={(e) =>
            setResourceFilter(e.target.value as 'ALL' | AuditLogEntry['resourceType'])
          }
          aria-label="Filter audit history by area"
          className="h-9 px-3 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-blue-600 focus:outline-none"
        >
          <option value="ALL">All Areas</option>
          <option value="AUTH">Sign-In & Access</option>
          <option value="ALERT">Fraud Alerts</option>
          <option value="INVESTIGATION">Investigations</option>
          <option value="SETTINGS">Settings</option>
          <option value="TRANSACTION">Transactions</option>
        </select>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        {filtered.length === 0 ? (
          <div className="py-12 px-4 text-center">
            <div className="text-sm font-medium text-slate-900">No matching history records</div>
            <p className="text-xs text-slate-500 mt-1">
              Clear your search text or select &ldquo;All Areas&rdquo; to see full activity.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold text-slate-500">
                  <th className="py-3 px-4">Date & Time</th>
                  <th className="py-3 px-4">Team Member</th>
                  <th className="py-3 px-4">Action</th>
                  <th className="py-3 px-4">Item</th>
                  <th className="py-3 px-4">IP Address</th>
                  <th className="py-3 px-4">Result</th>
                  <th className="py-3 px-4">Summary</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4 font-mono tabular-nums text-slate-500 whitespace-nowrap">
                      {formatFullDateTime(log.timestamp)}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className="font-semibold text-slate-900">{log.actorName}</span>
                      <span className="text-slate-400 font-mono ml-1.5">· {log.actorRole}</span>
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-800 whitespace-nowrap">
                      {log.action}
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-600 whitespace-nowrap">
                      {log.resourceType} · {log.resourceId}
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums text-slate-500 whitespace-nowrap">
                      {log.ipAddress}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      {log.outcome === 'SUCCESS' ? (
                        <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Completed
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-red-600 font-semibold">
                          <XCircle className="w-3.5 h-3.5" />
                          Blocked
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-slate-600 max-w-md">{log.details}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
