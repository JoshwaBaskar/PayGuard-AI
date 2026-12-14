import type { InvestigationCase, InvestigationDecision } from '../types';
import { SAMPLE_CASES } from '../data/sampleData';
import { API_CONFIG, apiRequest } from './apiClient';

export const investigationService = {
  async getCases(): Promise<{ data: InvestigationCase[]; isDemo: boolean }> {
    if (API_CONFIG.springBootBaseUrl) {
      try {
        const data = await apiRequest<InvestigationCase[]>(
          API_CONFIG.springBootBaseUrl,
          '/investigations',
          { method: 'GET' }
        );
        return { data, isDemo: false };
      } catch {
        // Fallback to demo cases
      }
    }
    return { data: SAMPLE_CASES, isDemo: true };
  },

  async submitDecision(
    caseId: string,
    decision: InvestigationDecision
  ): Promise<{ syncedToBackend: boolean }> {
    if (API_CONFIG.springBootBaseUrl) {
      try {
        await apiRequest(
          API_CONFIG.springBootBaseUrl,
          `/investigations/${encodeURIComponent(caseId)}/decision`,
          {
            method: 'POST',
            body: JSON.stringify({ decision }),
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
