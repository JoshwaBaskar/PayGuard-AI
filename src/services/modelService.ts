import type { ModelPerformanceData, SystemHealthStatus } from '../types';
import { SAMPLE_MODEL_PERFORMANCE } from '../data/sampleData';
import { API_CONFIG, apiRequest } from './apiClient';

export const modelService = {
  async getModelPerformance(): Promise<ModelPerformanceData> {
    if (API_CONFIG.mlBaseUrl) {
      try {
        return await apiRequest<ModelPerformanceData>(
          API_CONFIG.mlBaseUrl,
          '/model/performance',
          { method: 'GET' }
        );
      } catch {
        // Fallback to explicitly labeled illustrative sample metrics
      }
    }
    return SAMPLE_MODEL_PERFORMANCE;
  },

  async checkSystemHealth(): Promise<SystemHealthStatus> {
    let springBootConnected = false;
    let mlServiceConnected = false;

    const checks: Promise<void>[] = [];

    if (API_CONFIG.springBootBaseUrl && !API_CONFIG.springBootBaseUrl.includes('localhost')) {
      checks.push(
        apiRequest(API_CONFIG.springBootBaseUrl, '/health', { method: 'GET', timeoutMs: 2500 })
          .then(() => {
            springBootConnected = true;
          })
          .catch(() => {
            springBootConnected = false;
          })
      );
    }

    if (API_CONFIG.mlBaseUrl && !API_CONFIG.mlBaseUrl.includes('localhost')) {
      checks.push(
        apiRequest(API_CONFIG.mlBaseUrl, '/health', { method: 'GET', timeoutMs: 2500 })
          .then(() => {
            mlServiceConnected = true;
          })
          .catch(() => {
            mlServiceConnected = false;
          })
      );
    }

    await Promise.all(checks);

    return {
      springBootConnected,
      mlServiceConnected,
      checkedAt: new Date().toISOString(),
      mode: springBootConnected && mlServiceConnected ? 'LIVE_BACKEND' : 'DEMO_SAMPLE',
    };
  },
};
