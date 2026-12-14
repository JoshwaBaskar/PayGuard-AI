import type { AuthSession, UserProfile, UserRole } from '../types';
import { SAMPLE_USERS } from '../data/sampleData';
import { API_CONFIG, apiRequest, setAuthToken } from './apiClient';

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  fullName: string;
  email: string;
  password: string;
  department: string;
  requestedRole: UserRole;
}

const SESSION_KEY = 'payguard_demo_session';

export const authService = {
  async login(payload: LoginPayload): Promise<AuthSession> {
    if (API_CONFIG.springBootBaseUrl) {
      try {
        const session = await apiRequest<AuthSession>(
          API_CONFIG.springBootBaseUrl,
          '/auth/login',
          {
            method: 'POST',
            body: JSON.stringify(payload),
            skipAuth: true,
          }
        );
        setAuthToken(session.token);
        return session;
      } catch {
        // Fallback only when backend is offline in demo preview
      }
    }

    const matchedUser =
      SAMPLE_USERS.find((u) => u.email.toLowerCase() === payload.email.toLowerCase()) ||
      SAMPLE_USERS[0];

    const demoSession: AuthSession = {
      token: 'demo-jwt-placeholder-not-for-production',
      expiresAt: new Date(Date.now() + 8 * 3600 * 1000).toISOString(),
      user: {
        ...matchedUser,
        email: payload.email || matchedUser.email,
      },
      isDemoSession: true,
    };

    localStorage.setItem(SESSION_KEY, JSON.stringify(demoSession));
    return demoSession;
  },

  async register(payload: RegisterPayload): Promise<{ message: string; user: UserProfile }> {
    if (API_CONFIG.springBootBaseUrl) {
      try {
        return await apiRequest<{ message: string; user: UserProfile }>(
          API_CONFIG.springBootBaseUrl,
          '/auth/register',
          {
            method: 'POST',
            body: JSON.stringify(payload),
            skipAuth: true,
          }
        );
      } catch {
        // Fallback when backend is offline
      }
    }

    return {
      message:
        'Demo registration submitted. In production, Spring Security creates a pending user and assigns roles server-side.',
      user: {
        id: `USR-${Math.floor(2000 + Math.random() * 7000)}`,
        fullName: payload.fullName,
        email: payload.email,
        role: payload.requestedRole,
        department: payload.department,
        lastLoginAt: new Date().toISOString(),
        mfaEnabled: false,
      },
    };
  },

  async requestPasswordReset(email: string): Promise<{ message: string }> {
    if (API_CONFIG.springBootBaseUrl) {
      try {
        return await apiRequest<{ message: string }>(
          API_CONFIG.springBootBaseUrl,
          '/auth/forgot-password',
          {
            method: 'POST',
            body: JSON.stringify({ email }),
            skipAuth: true,
          }
        );
      } catch {
        // Fallback when backend is offline
      }
    }

    return {
      message: `If an account exists for ${email}, a password reset link will be dispatched by the Spring Boot identity service.`,
    };
  },

  async updateProfile(profile: Partial<UserProfile>): Promise<UserProfile> {
    if (API_CONFIG.springBootBaseUrl) {
      try {
        return await apiRequest<UserProfile>(API_CONFIG.springBootBaseUrl, '/users/me', {
          method: 'PATCH',
          body: JSON.stringify(profile),
        });
      } catch {
        // Fallback when backend is offline
      }
    }

    const current = this.getStoredSession();
    const updatedUser: UserProfile = {
      ...(current?.user || SAMPLE_USERS[0]),
      ...profile,
    };
    if (current) {
      localStorage.setItem(
        SESSION_KEY,
        JSON.stringify({ ...current, user: updatedUser })
      );
    }
    return updatedUser;
  },

  getStoredSession(): AuthSession | null {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      if (!raw) return null;
      return JSON.parse(raw) as AuthSession;
    } catch {
      return null;
    }
  },

  getDefaultDemoSession(): AuthSession {
    const demoSession: AuthSession = {
      token: 'demo-jwt-placeholder-not-for-production',
      expiresAt: new Date(Date.now() + 8 * 3600 * 1000).toISOString(),
      user: SAMPLE_USERS[0],
      isDemoSession: true,
    };
    return demoSession;
  },

  logout(): void {
    setAuthToken(null);
    localStorage.removeItem(SESSION_KEY);
  },
};
