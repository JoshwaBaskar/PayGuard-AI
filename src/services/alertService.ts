import type { AlertStatus, FraudAlert } from '../types';
import { SAMPLE_ALERTS } from '../data/sampleData';
import { API_CONFIG, apiRequest } from './apiClient';

export const alertService = {
  async getAlerts(): Promise<{ data: FraudAlert[]; isDemo: boolean }> {
    if (API_CONFIG.springBootBaseUrl) {
      try {
        const data = await apiRequest<FraudAlert[]>(
          API_CONFIG.springBootBaseUrl,
          '/alerts',
          { method: 'GET' }
        );
        return { data, isDemo: false };
      } catch {
        // Fallback to demo alerts
      }
    }
    return { data: SAMPLE_ALERTS, isDemo: true };
  },

  async updateAlertStatus(
    alertId: string,
    status: AlertStatus,
    note?: string
  ): Promise<{ syncedToBackend: boolean }> {
    if (API_CONFIG.springBootBaseUrl) {
      try {
        await apiRequest(
          API_CONFIG.springBootBaseUrl,
          `/alerts/${encodeURIComponent(alertId)}/status`,
          {
            method: 'PATCH',
            body: JSON.stringify({ status, note }),
          }
        );
        return { syncedToBackend: true };
      } catch {
        // Offline demo mode
      }
    }
    return { syncedToBackend: false };
  },
};
