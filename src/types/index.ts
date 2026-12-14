export type UserRole = 'ADMIN' | 'ANALYST' | 'INVESTIGATOR';

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  department: string;
  lastLoginAt: string;
  mfaEnabled: boolean;
}

export interface AuthSession {
  token: string;
  refreshToken?: string;
  expiresAt: string;
  user: UserProfile;
  isDemoSession: boolean;
}

// PaySim synthetic transaction types
export type TransactionType =
  | 'PAYMENT'
  | 'TRANSFER'
  | 'CASH_OUT'
  | 'DEBIT'
  | 'CASH_IN';

// Friendly status categories
export type TransactionStatus =
  | 'SAFE'
  | 'NEEDS_REVIEW'
  | 'HIGH_RISK'
  | 'UNDER_INVESTIGATION';

export type FraudVerdict = 'LEGITIMATE' | 'SUSPICIOUS' | 'HIGH_RISK';

export type RiskLevel = 'Low' | 'Medium' | 'High' | 'Critical';

export interface Transaction {
  id: string;
  step: number;
  senderId: string;
  senderName: string;
  receiverId: string;
  receiverName: string;
  amount: number;
  currency: string;
  type: TransactionType;
  oldbalanceOrg: number;
  newbalanceOrig: number;
  oldbalanceDest: number;
  newbalanceDest: number;
  timestamp: string;
  status: TransactionStatus;
  riskScore: number;
  riskLevel: RiskLevel;
  prediction: FraudVerdict;
  isDemoData: boolean;
}

export interface FraudPredictionInput {
  step: number;
  type: TransactionType;
  amount: number;
  nameOrig: string;
  oldbalanceOrg: number;
  newbalanceOrig: number;
  nameDest: string;
  oldbalanceDest: number;
  newbalanceDest: number;
}

export interface ContributingFactor {
  feature: string;
  impactWeight: number;
  direction: 'INCREASES_RISK' | 'DECREASES_RISK';
  detail: string;
}

export interface FraudPredictionResult {
  transaction_id: string;
  prediction: FraudVerdict;
  fraud_probability: number;
  risk_score: number;
  risk_level: RiskLevel;
  model_version: string;
  prediction_timestamp: string;
  plainExplanation: string;
  recommendedAction: string;
  contributingFactors: ContributingFactor[];
  isIllustrativeDemo: boolean;
}

export type AlertSeverity = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
export type AlertStatus = 'OPEN' | 'UNDER_REVIEW' | 'ESCALATED' | 'RESOLVED';

export interface AlertHistoryEntry {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  note?: string;
}

export interface FraudAlert {
  id: string;
  severity: AlertSeverity;
  status: AlertStatus;
  assignedInvestigator: string | null;
  createdAt: string;
  transactionId: string;
  amount: number;
  currency: string;
  riskScore: number;
  whatHappened: string;
  whyFlagged: string;
  recommendedNextStep: string;
  notes: string[];
  history: AlertHistoryEntry[];
  isDemoData: boolean;
}

export type CaseStatus = 'OPEN' | 'IN_PROGRESS' | 'ESCALATED' | 'CLOSED';
export type InvestigationDecision =
  | 'PENDING'
  | 'CONFIRMED_FRAUD'
  | 'FALSE_POSITIVE'
  | 'ACCOUNT_RESTRICTED';

export interface TimelineEvent {
  id: string;
  timestamp: string;
  title: string;
  description: string;
  category: 'TRANSACTION' | 'ALERT' | 'SYSTEM' | 'INVESTIGATION';
}

export interface EvidenceRecord {
  id: string;
  title: string;
  type: 'BALANCE_AUDIT' | 'TRANSACTION_TRACE' | 'MERCHANT_RECEIPT' | 'CUSTOMER_DISPUTE';
  addedBy: string;
  addedAt: string;
  summary: string;
}

export interface InvestigationCase {
  id: string;
  caseNumber: string;
  alertId: string;
  primaryTransactionId: string;
  accountId: string;
  accountHolder: string;
  assignedInvestigator: string;
  status: CaseStatus;
  decision: InvestigationDecision;
  priority: AlertSeverity;
  openedAt: string;
  riskScore: number;
  totalExposure: number;
  riskIndicators: string[];
  timeline: TimelineEvent[];
  relatedTransactionIds: string[];
  accountActivitySummary: {
    avgTransferAmount: number;
    recentTransfers24h: number;
    balanceDepletionEvents: number;
    priorDisputes: number;
  };
  notes: { id: string; author: string; timestamp: string; text: string }[];
  evidence: EvidenceRecord[];
  isDemoData: boolean;
}

export interface ModelComparisonRow {
  modelName: 'Decision Tree' | 'Random Forest' | 'XGBoost';
  precision: number;
  recall: number;
  f1Score: number;
  prAuc: number;
  rocAuc: number;
  isSelected?: boolean;
}

export interface ModelPerformanceData {
  isIllustrativeSample: boolean;
  isTrained: boolean;
  modelVersion: string;
  algorithm: string;
  lastTrainingDate: string;
  datasetInfo: {
    name: string;
    totalRecords: number;
    fraudPrevalencePct: number;
    featureCount: number;
    splitRatio: string;
  };
  metrics: {
    precision: number;
    recall: number;
    f1Score: number;
    rocAuc: number;
    prAuc: number;
  };
  modelComparison: ModelComparisonRow[];
  confusionMatrix: {
    trueNegative: number;
    falsePositive: number;
    falseNegative: number;
    truePositive: number;
  };
  precisionRecallCurve: { recall: number; precision: number; threshold: number }[];
  featureImportance: { feature: string; importance: number }[];
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actorName: string;
  actorRole: UserRole;
  action: string;
  resourceType: 'AUTH' | 'TRANSACTION' | 'ALERT' | 'INVESTIGATION' | 'SETTINGS' | 'MODEL';
  resourceId: string;
  ipAddress: string;
  outcome: 'SUCCESS' | 'DENIED';
  details: string;
}

export interface OverviewMetrics {
  totalTransactions: number;
  totalTransactionValue: number;
  fraudulentDetected: number;
  suspiciousTransactions: number;
  fraudDetectionRate: number;
  averageRiskScore: number;
  volumeSeries: {
    date: string;
    legitimate: number;
    suspicious: number;
    fraudulent: number;
    totalValue: number;
  }[];
  paymentMethods: {
    method: string;
    count: number;
    fraudRate: number;
    value: number;
  }[];
}

export interface SystemHealthStatus {
  springBootConnected: boolean;
  mlServiceConnected: boolean;
  checkedAt: string;
  mode: 'DEMO_SAMPLE' | 'LIVE_BACKEND';
}
