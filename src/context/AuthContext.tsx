import React, { createContext, useContext, useState } from 'react';
import type { AuthSession, UserProfile, UserRole } from '../types';
import { SAMPLE_USERS } from '../data/sampleData';
import { authService, type LoginPayload } from '../services/authService';

interface AuthContextValue {
  session: AuthSession | null;
  user: UserProfile | null;
  isAuthenticated: boolean;
  login: (payload: LoginPayload) => Promise<AuthSession>;
  logout: () => void;
  switchDemoRole: (role: UserRole) => void;
  updateProfile: (updates: Partial<UserProfile>) => Promise<UserProfile>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<AuthSession | null>(() => {
    return authService.getStoredSession() || authService.getDefaultDemoSession();
  });

  const login = async (payload: LoginPayload) => {
    const nextSession = await authService.login(payload);
    setSession(nextSession);
    return nextSession;
  };

  const logout = () => {
    authService.logout();
    setSession(null);
  };

  const switchDemoRole = (role: UserRole) => {
    const templateUser = SAMPLE_USERS.find((u) => u.role === role) || SAMPLE_USERS[0];
    const nextSession: AuthSession = {
      token: 'demo-jwt-placeholder-not-for-production',
      expiresAt: new Date(Date.now() + 8 * 3600 * 1000).toISOString(),
      user: templateUser,
      isDemoSession: true,
    };
    setSession(nextSession);
  };

  const updateProfile = async (updates: Partial<UserProfile>) => {
    const updatedUser = await authService.updateProfile(updates);
    setSession((prev) => (prev ? { ...prev, user: updatedUser } : null));
    return updatedUser;
  };

  return (
    <AuthContext.Provider
      value={{
        session,
        user: session?.user ?? null,
        isAuthenticated: Boolean(session),
        login,
        logout,
        switchDemoRole,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
