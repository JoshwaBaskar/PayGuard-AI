import type {
  ContributingFactor,
  FraudPredictionInput,
  FraudPredictionResult,
  FraudVerdict,
  RiskLevel,
} from '../types';
import { API_CONFIG, apiRequest } from './apiClient';

function isPredictionResult(data: unknown): data is FraudPredictionResult {
  return (
    typeof data === 'object' &&
    data !== null &&
    'risk_score' in data &&
    'prediction' in data
  );
}

function runPaySimDemoEvaluation(input: FraudPredictionInput): FraudPredictionResult {
  const factors: ContributingFactor[] = [];
  let score = 8;

  const origDiff = input.oldbalanceOrg - input.newbalanceOrig;
  const origError = input.newbalanceOrig + input.amount - input.oldbalanceOrg;
  const destDiff = input.newbalanceDest - input.oldbalanceDest;
  const emptiedOrigin = input.oldbalanceOrg > 0 && input.newbalanceOrig === 0;
  const hour = ((input.step % 24) + 24) % 24;

  if (input.type === 'TRANSFER' || input.type === 'CASH_OUT') {
    score += 24;
    factors.push({
      feature: 'Payment Type',
      impactWeight: 24,
      direction: 'INCREASES_RISK',
      detail: `${input.type.replace('_', ' ')} transactions carry higher risk when paired with sudden balance drops.`,
    });
  } else {
    factors.push({
      feature: 'Payment Type',
      impactWeight: 6,
      direction: 'DECREASES_RISK',
      detail: `${input.type.replace('_', ' ')} payments are typically lower risk.`,
    });
  }

  if (emptiedOrigin && input.amount > 0) {
    score += 28;
    factors.push({
      feature: 'Account Balance Emptied',
      impactWeight: 28,
      direction: 'INCREASES_RISK',
      detail: `The sender balance dropped from $${input.oldbalanceOrg.toLocaleString()} down to $0.00 in one payment.`,
    });
  } else if (input.oldbalanceOrg > 0 && origDiff / input.oldbalanceOrg > 0.75) {
    score += 16;
    factors.push({
      feature: 'Large Share of Balance Used',
      impactWeight: 16,
      direction: 'INCREASES_RISK',
      detail: 'More than 75% of the sender’s starting balance was moved in this single payment.',
    });
  }

  if (input.amount >= 5000) {
    const boost = Math.min(22, Math.round(input.amount / 800));
    score += boost;
    factors.push({
      feature: 'Payment Amount',
      impactWeight: boost,
      direction: 'INCREASES_RISK',
      detail: `Payment amount of $${input.amount.toLocaleString()} exceeds standard threshold checks.`,
    });
  }

  if (Math.abs(origError) > 1 || (destDiff === 0 && input.type === 'TRANSFER' && input.amount > 0)) {
    score += 16;
    factors.push({
      feature: 'Balance Change Mismatch',
      impactWeight: 16,
      direction: 'INCREASES_RISK',
      detail: 'The change in origin or recipient balances does not match the expected payment amount.',
    });
  }

  if (hour >= 0 && hour <= 5) {
    score += 8;
    factors.push({
      feature: 'Off-Hours Timing',
      impactWeight: 8,
      direction: 'INCREASES_RISK',
      detail: `Submitted during early-morning hours (step ${input.step}, hour ${hour}:00).`,
    });
  }

  const clampedScore = Math.max(4, Math.min(97, Math.round(score)));
  const probability = Number((clampedScore / 100).toFixed(4));

  let prediction: FraudVerdict = 'LEGITIMATE';
  let riskLevel: RiskLevel = 'Low';
  let plainExplanation =
    'This payment aligns with normal balance behavior and shows no strong signs of suspicious activity.';
  let recommendedAction =
    'No manual intervention needed. Allow the payment to complete under standard monitoring.';

  if (clampedScore >= 80) {
    prediction = 'HIGH_RISK';
    riskLevel = 'Critical';
    plainExplanation =
      'This transaction has been flagged because the payment amount, payment type, and account balance changes match patterns associated with suspicious transactions.';
    recommendedAction =
      'Place a temporary hold on the payment, open a fraud alert, and confirm authorization with the sender before releasing funds.';
  } else if (clampedScore >= 55) {
    prediction = 'HIGH_RISK';
    riskLevel = 'High';
    plainExplanation =
      'This transaction has been flagged because the payment amount and account balance changes match patterns associated with suspicious transactions.';
    recommendedAction =
      'Review the sender’s recent balance activity and verify the recipient before approving settlement.';
  } else if (clampedScore >= 25) {
    prediction = 'SUSPICIOUS';
    riskLevel = 'Medium';
    plainExplanation =
      'Some balance or payment-type signals look slightly unusual and warrant a quick check.';
    recommendedAction =
      'Queue this payment for a quick analyst check or keep an eye on follow-up transfers.';
  }

  return {
    transaction_id: `DEMO-${Math.floor(100000 + Math.random() * 899999)}`,
    prediction,
    fraud_probability: probability,
    risk_score: clampedScore,
    risk_level: riskLevel,
    model_version: 'Demo Heuristic (FastAPI ML Service Offline)',
    prediction_timestamp: new Date().toISOString(),
    plainExplanation,
    recommendedAction,
    contributingFactors: factors.sort((a, b) => b.impactWeight - a.impactWeight),
    isIllustrativeDemo: true,
  };
}

export const fraudService = {
  async predictTransaction(input: FraudPredictionInput): Promise<FraudPredictionResult> {
    if (API_CONFIG.mlBaseUrl) {
      try {
        return await apiRequest<FraudPredictionResult>(
          API_CONFIG.mlBaseUrl,
          '/predict',
          {
            method: 'POST',
            body: JSON.stringify(input),
          },
          isPredictionResult
        );
      } catch {
        // FastAPI ML service offline; return clearly labeled demo evaluation
      }
    }

    await new Promise((resolve) => setTimeout(resolve, 350));
    return runPaySimDemoEvaluation(input);
  },
};
