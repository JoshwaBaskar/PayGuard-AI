import type { OverviewMetrics } from '../types';
import { SAMPLE_OVERVIEW } from '../data/sampleData';
import { API_CONFIG, apiRequest } from './apiClient';

export const analyticsService = {
  async getOverviewMetrics(): Promise<{ data: OverviewMetrics; isDemo: boolean }> {
    if (API_CONFIG.springBootBaseUrl) {
      try {
        const data = await apiRequest<OverviewMetrics>(
          API_CONFIG.springBootBaseUrl,
          '/analytics/overview',
          { method: 'GET' }
        );
        return { data, isDemo: false };
      } catch {
        // Fallback to demo overview metrics
      }
    }
    return { data: SAMPLE_OVERVIEW, isDemo: true };
  },
};
