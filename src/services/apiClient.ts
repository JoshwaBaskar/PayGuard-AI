export class ApiError extends Error {
  status: number;
  code: string;
  details?: unknown;

  constructor(message: string, status = 500, code = 'API_ERROR', details?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export const API_CONFIG = {
  springBootBaseUrl: (import.meta.env.VITE_API_BASE_URL as string | undefined) || '',
  mlBaseUrl: (import.meta.env.VITE_ML_API_URL as string | undefined) || '',
  timeoutMs: Number(import.meta.env.VITE_API_TIMEOUT_MS || 8000),
};

const TOKEN_STORAGE_KEY = 'payguard_jwt_token';

export function getAuthToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setAuthToken(token: string | null): void {
  try {
    if (token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors in restricted environments
  }
}

interface RequestOptions extends RequestInit {
  timeoutMs?: number;
  skipAuth?: boolean;
}

export async function apiRequest<T>(
  baseUrl: string,
  path: string,
  options: RequestOptions = {},
  validator?: (data: unknown) => data is T
): Promise<T> {
  if (!baseUrl) {
    throw new ApiError(
      'Backend service URL is not configured. Operating in sample demonstration mode.',
      0,
      'BACKEND_UNCONFIGURED'
    );
  }

  const controller = new AbortController();
  const timeout = setTimeout(
    () => controller.abort(),
    options.timeoutMs ?? API_CONFIG.timeoutMs
  );

  const headers = new Headers(options.headers);
  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }

  if (!options.skipAuth) {
    const token = getAuthToken();
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
  }

  try {
    const response = await fetch(`${baseUrl.replace(/\/$/, '')}${path}`, {
      ...options,
      headers,
      signal: controller.signal,
    });

    if (!response.ok) {
      let errorBody: { message?: string; code?: string } = {};
      try {
        errorBody = (await response.json()) as { message?: string; code?: string };
      } catch {
        // Non-JSON error response
      }
      throw new ApiError(
        errorBody.message || `Request failed with status ${response.status}`,
        response.status,
        errorBody.code || `HTTP_${response.status}`
      );
    }

    const data: unknown = await response.json();
    if (validator && !validator(data)) {
      throw new ApiError('API response failed schema validation.', 502, 'INVALID_RESPONSE_SCHEMA');
    }
    return data as T;
  } catch (err) {
    if (err instanceof ApiError) {
      throw err;
    }
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new ApiError('Request timed out.', 408, 'REQUEST_TIMEOUT');
    }
    throw new ApiError(
      err instanceof Error ? err.message : 'Network connection failed.',
      0,
      'NETWORK_ERROR'
    );
  } finally {
    clearTimeout(timeout);
  }
}
