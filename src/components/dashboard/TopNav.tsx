import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Activity,
  Bell,
  Calendar,
  ChevronDown,
  ChevronRight,
  HelpCircle,
  LogIn,
  LogOut,
  Menu,
  Search,
  User,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { usePlatformData, type DateRangeOption } from '../../context/PlatformDataContext';
import { useToast } from '../../context/ToastContext';
import { formatCurrency, formatTimestamp } from '../../utils/formatters';
import type { UserRole } from '../../types';

const ROUTE_META: Record<string, { title: string; breadcrumb: string }> = {
  '/dashboard': { title: 'Dashboard', breadcrumb: 'Overview' },
  '/transactions': { title: 'Transactions', breadcrumb: 'Payment Monitoring' },
  '/fraud-detection': { title: 'Check a Payment', breadcrumb: 'Payment Monitoring' },
  '/fraud-alerts': { title: 'Fraud Alerts', breadcrumb: 'Payment Monitoring' },
  '/analytics': { title: 'Analytics', breadcrumb: 'Insights' },
  '/model-performance': { title: 'Model Performance', breadcrumb: 'Insights' },
  '/investigations': { title: 'Investigations', breadcrumb: 'Management' },
  '/audit-logs': { title: 'Audit History', breadcrumb: 'Management' },
  '/settings': { title: 'Settings', breadcrumb: 'Management' },
  '/profile': { title: 'Profile & Account', breadcrumb: 'Account' },
};

interface TopNavProps {
  onOpenMobileSidebar: () => void;
  onOpenTour: () => void;
}

export function TopNav({ onOpenMobileSidebar, onOpenTour }: TopNavProps) {
  const { user, logout, switchDemoRole } = useAuth();
  const {
    alerts,
    systemHealth,
    refreshHealth,
    globalSearch,
    setGlobalSearch,
    dateRange,
    setDateRange,
  } = usePlatformData();
  const { showToast } = useToast();

  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [checkingHealth, setCheckingHealth] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setNotifOpen(false);
    setProfileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const routeInfo = ROUTE_META[location.pathname] || {
    title: 'Workspace',
    breadcrumb: 'PayGuard AI',
  };

  const openAlerts = alerts.filter((a) => a.status === 'OPEN' || a.status === 'ESCALATED');

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (location.pathname !== '/transactions') {
      navigate('/transactions');
    }
  };

  const handleProbeHealth = async () => {
    setCheckingHealth(true);
    await refreshHealth();
    setCheckingHealth(false);
    showToast(
      systemHealth.mode === 'LIVE_BACKEND'
        ? 'Connected to Live Services'
        : 'Running in Demo Preview Mode',
      systemHealth.mode === 'LIVE_BACKEND'
        ? 'Spring Boot and FastAPI ML services are reachable.'
        : 'Connect Spring Boot and FastAPI in Settings to stream live records.',
      'info'
    );
  };

  const initials = user
    ? user.fullName
        .split(' ')
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
    : 'PG';

  return (
    <header className="h-16 bg-white border-b border-slate-200 px-4 lg:px-6 flex items-center justify-between gap-4 sticky top-0 z-30">
      {/* Left: Mobile Trigger + Breadcrumb & Page Title */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileSidebar}
          className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
          aria-label="Open navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-xs text-slate-500 whitespace-nowrap">
            <span>{routeInfo.breadcrumb}</span>
            <ChevronRight className="w-3 h-3 text-slate-400 shrink-0" aria-hidden="true" />
            <span className="font-medium text-slate-700 truncate">{routeInfo.title}</span>
          </div>
          <div className="text-sm font-semibold text-slate-900 truncate hidden sm:block">
            {routeInfo.title}
          </div>
        </div>
      </div>

      {/* Right: Search, Date Range, Quick Guide, System Status, Notifications, Profile */}
      <div className="flex items-center gap-2 lg:gap-3 shrink-0">
        <form onSubmit={handleSearchSubmit} className="relative hidden md:block w-52 lg:w-64">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={globalSearch}
            onChange={(e) => setGlobalSearch(e.target.value)}
            placeholder="Search payments or accounts..."
            aria-label="Search payments or accounts"
            className="w-full h-9 pl-9 pr-3 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-blue-600 focus:outline-none transition-colors"
          />
        </form>

        <div className="hidden sm:flex items-center gap-1.5 h-9 px-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-700">
          <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value as DateRangeOption)}
            aria-label="Choose date range"
            className="bg-transparent text-xs font-medium text-slate-700 focus:outline-none cursor-pointer pr-1"
          >
            <option value="24h">Today (24h)</option>
            <option value="7d">This Week (7d)</option>
            <option value="13d">Last 13 Days</option>
          </select>
        </div>

        <button
          type="button"
          onClick={onOpenTour}
          title="Open quick walkthrough guide"
          className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 transition-colors whitespace-nowrap"
        >
          <HelpCircle className="w-3.5 h-3.5 text-blue-600" />
          Quick Guide
        </button>

        <button
          type="button"
          onClick={handleProbeHealth}
          disabled={checkingHealth}
          title="Check connection to Spring Boot and Python ML services"
          className="hidden xl:inline-flex items-center gap-2 h-9 px-3 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs text-slate-700 transition-colors whitespace-nowrap"
        >
          <Activity
            className={`w-3.5 h-3.5 shrink-0 ${
              systemHealth.mode === 'LIVE_BACKEND' ? 'text-emerald-600' : 'text-amber-600'
            }`}
            aria-hidden="true"
          />
          <span className="font-medium">
            {checkingHealth
              ? 'Checking...'
              : systemHealth.mode === 'LIVE_BACKEND'
                ? 'Live Mode'
                : 'Demo Mode'}
          </span>
        </button>

        {/* Notifications */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => setNotifOpen((prev) => !prev)}
            className="relative h-9 w-9 flex items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors"
            aria-label="View alert notifications"
            aria-expanded={notifOpen}
          >
            <Bell className="w-4 h-4" />
            {openAlerts.length > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-600" />
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white border border-slate-200 rounded-xl shadow-lg z-50 overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
                <span className="text-sm font-semibold text-slate-900">
                  Recent Fraud Alerts
                </span>
                <span className="text-xs font-mono tabular-nums text-slate-500">
                  {openAlerts.length} need attention
                </span>
              </div>
              <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto">
                {openAlerts.length === 0 ? (
                  <div className="px-4 py-6 text-center text-xs text-slate-500">
                    All priority alerts have been reviewed.
                  </div>
                ) : (
                  openAlerts.slice(0, 5).map((alert) => (
                    <button
                      key={alert.id}
                      type="button"
                      onClick={() => {
                        setNotifOpen(false);
                        navigate('/fraud-alerts');
                      }}
                      className="w-full text-left px-4 py-3 hover:bg-slate-50 transition-colors"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-red-600">
                          {alert.severity} · {alert.id}
                        </span>
                        <span className="font-mono tabular-nums text-slate-500">
                          {formatTimestamp(alert.createdAt)}
                        </span>
                      </div>
                      <p className="text-xs text-slate-700 mt-1 line-clamp-2">
                        {alert.whatHappened}
                      </p>
                      <div className="text-xs font-mono tabular-nums text-slate-500 mt-1">
                        {formatCurrency(alert.amount, alert.currency)} · Risk {alert.riskScore}%
                      </div>
                    </button>
                  ))
                )}
              </div>
              <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => {
                    setNotifOpen(false);
                    navigate('/fraud-alerts');
                  }}
                  className="text-xs font-semibold text-blue-600 hover:text-blue-700"
                >
                  Open Fraud Alerts
                </button>
              </div>
            </div>
          )}
        </div>

        {/* User Profile */}
        <div className="relative" ref={profileRef}>
          <button
            type="button"
            onClick={() => setProfileOpen((prev) => !prev)}
            className="flex items-center gap-2 h-9 pl-1.5 pr-2.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 transition-colors"
            aria-expanded={profileOpen}
          >
            <div className="w-6 h-6 rounded-md bg-[#0B1730] text-white text-[11px] font-semibold flex items-center justify-center shrink-0">
              {initials}
            </div>
            <div className="hidden sm:block text-left leading-none">
              <div className="text-xs font-semibold text-slate-900 whitespace-nowrap">
                {user?.fullName || 'Guest'}
              </div>
              <div className="text-[11px] text-slate-500 whitespace-nowrap mt-0.5">
                {user?.role || 'Signed Out'}
              </div>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-2 w-64 bg-white border border-slate-200 rounded-xl shadow-lg z-50 overflow-hidden">
              {user ? (
                <>
                  <div className="px-4 py-3 border-b border-slate-200">
                    <div className="text-sm font-semibold text-slate-900">{user.fullName}</div>
                    <div className="text-xs text-slate-500 truncate">{user.email}</div>
                    <div className="text-xs text-slate-500 mt-1">
                      Role: <span className="font-semibold text-slate-700">{user.role}</span>
                    </div>
                  </div>
                  <div className="px-4 py-2.5 border-b border-slate-200">
                    <div className="text-xs font-medium text-slate-500 mb-1.5">
                      Preview Role View
                    </div>
                    <div className="grid grid-cols-3 gap-1 bg-slate-100 p-1 rounded-lg">
                      {(['ADMIN', 'ANALYST', 'INVESTIGATOR'] as UserRole[]).map((role) => (
                        <button
                          key={role}
                          type="button"
                          onClick={() => {
                            switchDemoRole(role);
                            showToast(`Switched preview to ${role} role`, undefined, 'info');
                          }}
                          className={`py-1 px-1 text-[11px] font-semibold rounded-md transition-colors ${
                            user.role === role
                              ? 'bg-white text-slate-900 shadow-sm'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          {role}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="p-1.5 space-y-0.5">
                    <button
                      type="button"
                      onClick={() => navigate('/profile')}
                      className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 rounded-lg"
                    >
                      <User className="w-4 h-4 text-slate-400" />
                      My Profile
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate('/login')}
                      className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 rounded-lg"
                    >
                      <LogIn className="w-4 h-4 text-slate-400" />
                      Switch Account
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        logout();
                        navigate('/login');
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50 rounded-lg"
                    >
                      <LogOut className="w-4 h-4" />
                      Sign Out
                    </button>
                  </div>
                </>
              ) : (
                <div className="p-2">
                  <button
                    type="button"
                    onClick={() => navigate('/login')}
                    className="w-full flex items-center gap-2 px-3 py-2 text-xs font-semibold text-blue-600 hover:bg-blue-50 rounded-lg"
                  >
                    <LogIn className="w-4 h-4" />
                    Sign In
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
