import type { Transaction } from '../types';
import { SAMPLE_TRANSACTIONS } from '../data/sampleData';
import { API_CONFIG, apiRequest } from './apiClient';

function isTransactionArray(data: unknown): data is Transaction[] {
  return Array.isArray(data);
}

export const transactionService = {
  async getTransactions(): Promise<{ data: Transaction[]; isDemo: boolean }> {
    if (API_CONFIG.springBootBaseUrl) {
      try {
        const data = await apiRequest<Transaction[]>(
          API_CONFIG.springBootBaseUrl,
          '/transactions',
          { method: 'GET' },
          isTransactionArray
        );
        return { data, isDemo: false };
      } catch {
        // Spring Boot service not running locally; return clearly labeled demo dataset
      }
    }
    return { data: SAMPLE_TRANSACTIONS, isDemo: true };
  },

  async getTransactionById(id: string): Promise<Transaction | null> {
    if (API_CONFIG.springBootBaseUrl) {
      try {
        return await apiRequest<Transaction>(
          API_CONFIG.springBootBaseUrl,
          `/transactions/${encodeURIComponent(id)}`,
          { method: 'GET' }
        );
      } catch {
        // Fallback to sample data
      }
    }
    return SAMPLE_TRANSACTIONS.find((t) => t.id === id) || null;
  },
};
