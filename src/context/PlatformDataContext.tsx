import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type {
  AlertStatus,
  AuditLogEntry,
  CaseStatus,
  EvidenceRecord,
  FraudAlert,
  InvestigationCase,
  InvestigationDecision,
  OverviewMetrics,
  SystemHealthStatus,
  Transaction,
} from '../types';
import {
  SAMPLE_ALERTS,
  SAMPLE_AUDIT_LOGS,
  SAMPLE_CASES,
  SAMPLE_OVERVIEW,
  SAMPLE_TRANSACTIONS,
} from '../data/sampleData';
import { transactionService } from '../services/transactionService';
import { alertService } from '../services/alertService';
import { investigationService } from '../services/investigationService';
import { analyticsService } from '../services/analyticsService';
import { modelService } from '../services/modelService';

export type DateRangeOption = '24h' | '7d' | '13d';

interface PlatformDataContextValue {
  transactions: Transaction[];
  alerts: FraudAlert[];
  cases: InvestigationCase[];
  overview: OverviewMetrics;
  auditLogs: AuditLogEntry[];
  systemHealth: SystemHealthStatus;
  loading: boolean;
  globalSearch: string;
  setGlobalSearch: (query: string) => void;
  dateRange: DateRangeOption;
  setDateRange: (range: DateRangeOption) => void;
  updateAlertStatus: (alertId: string, status: AlertStatus, actor: string, note?: string) => Promise<void>;
  assignAlertInvestigator: (alertId: string, investigator: string, actor: string) => void;
  addAlertNote: (alertId: string, note: string, actor: string) => void;
  addCaseNote: (caseId: string, text: string, author: string) => void;
  addCaseEvidence: (caseId: string, evidence: Omit<EvidenceRecord, 'id' | 'addedAt'>) => void;
  updateCaseAssignment: (caseId: string, investigator: string, actor: string) => void;
  updateCaseStatusAndDecision: (
    caseId: string,
    status: CaseStatus,
    decision: InvestigationDecision,
    actor: string
  ) => Promise<void>;
  refreshHealth: () => Promise<void>;
  addAuditEvent: (entry: Omit<AuditLogEntry, 'id' | 'timestamp'>) => void;
}

const PlatformDataContext = createContext<PlatformDataContextValue | undefined>(undefined);

export function PlatformDataProvider({ children }: { children: React.ReactNode }) {
  const [transactions, setTransactions] = useState<Transaction[]>(SAMPLE_TRANSACTIONS);
  const [alerts, setAlerts] = useState<FraudAlert[]>(SAMPLE_ALERTS);
  const [cases, setCases] = useState<InvestigationCase[]>(SAMPLE_CASES);
  const [overview, setOverview] = useState<OverviewMetrics>(SAMPLE_OVERVIEW);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(SAMPLE_AUDIT_LOGS);
  const [systemHealth, setSystemHealth] = useState<SystemHealthStatus>({
    springBootConnected: false,
    mlServiceConnected: false,
    checkedAt: new Date().toISOString(),
    mode: 'DEMO_SAMPLE',
  });
  const [loading, setLoading] = useState(true);
  const [globalSearch, setGlobalSearch] = useState('');
  const [dateRange, setDateRange] = useState<DateRangeOption>('13d');

  const addAuditEvent = useCallback((entry: Omit<AuditLogEntry, 'id' | 'timestamp'>) => {
    const newEntry: AuditLogEntry = {
      ...entry,
      id: `AUD-${Math.floor(7802 + Math.random() * 1999)}`,
      timestamp: new Date().toISOString(),
    };
    setAuditLogs((prev) => [newEntry, ...prev]);
  }, []);

  const refreshHealth = useCallback(async () => {
    const health = await modelService.checkSystemHealth();
    setSystemHealth(health);
  }, []);

  useEffect(() => {
    let mounted = true;
    async function loadInitial() {
      setLoading(true);
      const [txnRes, alertRes, caseRes, ovRes, health] = await Promise.all([
        transactionService.getTransactions(),
        alertService.getAlerts(),
        investigationService.getCases(),
        analyticsService.getOverviewMetrics(),
        modelService.checkSystemHealth(),
      ]);
      if (!mounted) return;
      setTransactions(txnRes.data);
      setAlerts(alertRes.data);
      setCases(caseRes.data);
      setOverview(ovRes.data);
      setSystemHealth(health);
      setLoading(false);
    }
    void loadInitial();
    return () => {
      mounted = false;
    };
  }, []);

  const updateAlertStatus = async (
    alertId: string,
    status: AlertStatus,
    actor: string,
    note?: string
  ) => {
    await alertService.updateAlertStatus(alertId, status, note);
    const now = new Date().toISOString();
    setAlerts((prev) =>
      prev.map((a) => {
        if (a.id !== alertId) return a;
        const actionLabel =
          status === 'UNDER_REVIEW'
            ? 'Marked as reviewed'
            : status === 'ESCALATED'
              ? 'Escalated alert'
              : status === 'RESOLVED'
                ? 'Resolved alert'
                : 'Reopened alert';
        return {
          ...a,
          status,
          notes: note ? [...a.notes, note] : a.notes,
          history: [
            ...a.history,
            {
              id: `AH-${Date.now()}`,
              timestamp: now,
              actor,
              action: actionLabel,
              note,
            },
          ],
        };
      })
    );
    addAuditEvent({
      actorName: actor,
      actorRole: 'ANALYST',
      action: `ALERT_STATUS_${status}`,
      resourceType: 'ALERT',
      resourceId: alertId,
      ipAddress: '10.24.16.41',
      outcome: 'SUCCESS',
      details: note ? `${status}: ${note}` : `Updated alert status to ${status}`,
    });
  };

  const assignAlertInvestigator = (alertId: string, investigator: string, actor: string) => {
    const now = new Date().toISOString();
    setAlerts((prev) =>
      prev.map((a) =>
        a.id === alertId
          ? {
              ...a,
              assignedInvestigator: investigator,
              history: [
                ...a.history,
                {
                  id: `AH-${Date.now()}`,
                  timestamp: now,
                  actor,
                  action: `Assigned to ${investigator}`,
                },
              ],
            }
          : a
      )
    );
  };

  const addAlertNote = (alertId: string, note: string, actor: string) => {
    const now = new Date().toISOString();
    setAlerts((prev) =>
      prev.map((a) =>
        a.id === alertId
          ? {
              ...a,
              notes: [...a.notes, note],
              history: [
                ...a.history,
                {
                  id: `AH-${Date.now()}`,
                  timestamp: now,
                  actor,
                  action: 'Added investigation note',
                  note,
                },
              ],
            }
          : a
      )
    );
  };

  const addCaseNote = (caseId: string, text: string, author: string) => {
    const now = new Date().toISOString();
    setCases((prev) =>
      prev.map((c) =>
        c.id === caseId
          ? {
              ...c,
              notes: [
                ...c.notes,
                { id: `NOTE-${Date.now()}`, author, timestamp: now, text },
              ],
              timeline: [
                ...c.timeline,
                {
                  id: `TL-${Date.now()}`,
                  timestamp: now,
                  title: 'Investigation Note Added',
                  description: text,
                  category: 'INVESTIGATION',
                },
              ],
            }
          : c
      )
    );
    addAuditEvent({
      actorName: author,
      actorRole: 'INVESTIGATOR',
      action: 'CASE_NOTE_ADDED',
      resourceType: 'INVESTIGATION',
      resourceId: caseId,
      ipAddress: '10.24.18.92',
      outcome: 'SUCCESS',
      details: text,
    });
  };

  const addCaseEvidence = (
    caseId: string,
    evidence: Omit<EvidenceRecord, 'id' | 'addedAt'>
  ) => {
    const now = new Date().toISOString();
    const record: EvidenceRecord = {
      ...evidence,
      id: `EV-${Date.now()}`,
      addedAt: now,
    };
    setCases((prev) =>
      prev.map((c) =>
        c.id === caseId
          ? {
              ...c,
              evidence: [...c.evidence, record],
              timeline: [
                ...c.timeline,
                {
                  id: `TL-${Date.now()}`,
                  timestamp: now,
                  title: `Evidence Logged: ${evidence.title}`,
                  description: evidence.summary,
                  category: 'INVESTIGATION',
                },
              ],
            }
          : c
      )
    );
  };

  const updateCaseAssignment = (caseId: string, investigator: string, actor: string) => {
    const now = new Date().toISOString();
    setCases((prev) =>
      prev.map((c) =>
        c.id === caseId
          ? {
              ...c,
              assignedInvestigator: investigator,
              timeline: [
                ...c.timeline,
                {
                  id: `TL-${Date.now()}`,
                  timestamp: now,
                  title: 'Investigator Reassigned',
                  description: `${actor} assigned case to ${investigator}.`,
                  category: 'INVESTIGATION',
                },
              ],
            }
          : c
      )
    );
  };

  const updateCaseStatusAndDecision = async (
    caseId: string,
    status: CaseStatus,
    decision: InvestigationDecision,
    actor: string
  ) => {
    await investigationService.submitDecision(caseId, decision);
    const now = new Date().toISOString();
    setCases((prev) =>
      prev.map((c) =>
        c.id === caseId
          ? {
              ...c,
              status,
              decision,
              timeline: [
                ...c.timeline,
                {
                  id: `TL-${Date.now()}`,
                  timestamp: now,
                  title: `Case ${status} · Decision: ${decision.replace('_', ' ')}`,
                  description: `Finalized by ${actor}.`,
                  category: 'INVESTIGATION',
                },
              ],
            }
          : c
      )
    );
    addAuditEvent({
      actorName: actor,
      actorRole: 'INVESTIGATOR',
      action: `CASE_DECISION_${decision}`,
      resourceType: 'INVESTIGATION',
      resourceId: caseId,
      ipAddress: '10.24.18.92',
      outcome: 'SUCCESS',
      details: `Updated case status to ${status} with decision ${decision}`,
    });
  };

  return (
    <PlatformDataContext.Provider
      value={{
        transactions,
        alerts,
        cases,
        overview,
        auditLogs,
        systemHealth,
        loading,
        globalSearch,
        setGlobalSearch,
        dateRange,
        setDateRange,
        updateAlertStatus,
        assignAlertInvestigator,
        addAlertNote,
        addCaseNote,
        addCaseEvidence,
        updateCaseAssignment,
        updateCaseStatusAndDecision,
        refreshHealth,
        addAuditEvent,
      }}
    >
      {children}
    </PlatformDataContext.Provider>
  );
}

export function usePlatformData(): PlatformDataContextValue {
  const ctx = useContext(PlatformDataContext);
  if (!ctx) {
    throw new Error('usePlatformData must be used within PlatformDataProvider');
  }
  return ctx;
}
