import { Link, NavLink } from 'react-router-dom';
import {
  AlertTriangle,
  BarChart3,
  ClipboardList,
  Cpu,
  FolderSearch,
  Globe,
  LayoutDashboard,
  ListOrdered,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  ShieldCheck,
  X,
} from 'lucide-react';
import { PayGuardLogo } from '../PayGuardLogo';

export interface SidebarNavItem {
  label: string;
  description: string;
  to: string;
  icon: typeof LayoutDashboard;
  group: 'Overview' | 'Payment Monitoring' | 'Insights' | 'Management';
}

export const DASHBOARD_NAV_ITEMS: SidebarNavItem[] = [
  {
    label: 'Dashboard',
    description: 'View today’s payment safety summary and shortcuts',
    to: '/dashboard',
    icon: LayoutDashboard,
    group: 'Overview',
  },
  {
    label: 'Transactions',
    description: 'Search and inspect incoming payment records',
    to: '/transactions',
    icon: ListOrdered,
    group: 'Payment Monitoring',
  },
  {
    label: 'Fraud Detection',
    description: 'Check a payment for fraud risk before settlement',
    to: '/fraud-detection',
    icon: ShieldCheck,
    group: 'Payment Monitoring',
  },
  {
    label: 'Fraud Alerts',
    description: 'Review flagged payments and decide next steps',
    to: '/fraud-alerts',
    icon: AlertTriangle,
    group: 'Payment Monitoring',
  },
  {
    label: 'Analytics',
    description: 'Explore payment activity and weekly fraud trends',
    to: '/analytics',
    icon: BarChart3,
    group: 'Insights',
  },
  {
    label: 'Model Performance',
    description: 'Compare Decision Tree, Random Forest, and XGBoost metrics',
    to: '/model-performance',
    icon: Cpu,
    group: 'Insights',
  },
  {
    label: 'Investigations',
    description: 'Manage escalated payment cases and final decisions',
    to: '/investigations',
    icon: FolderSearch,
    group: 'Management',
  },
  {
    label: 'Audit History',
    description: 'Track user sign-ins, alert reviews, and system changes',
    to: '/audit-logs',
    icon: ClipboardList,
    group: 'Management',
  },
  {
    label: 'Settings',
    description: 'Manage risk thresholds and backend connections',
    to: '/settings',
    icon: Settings,
    group: 'Management',
  },
];

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  openAlertCount: number;
}

const GROUPS: SidebarNavItem['group'][] = [
  'Overview',
  'Payment Monitoring',
  'Insights',
  'Management',
];

export function Sidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  openAlertCount,
}: SidebarProps) {
  return (
    <aside
      className={`fixed lg:static inset-y-0 left-0 z-50 bg-[#0B1730] text-slate-200 border-r border-slate-800/80 flex flex-col shrink-0 transition-all duration-200 ease-out ${
        collapsed ? 'lg:w-[76px]' : 'lg:w-[260px]'
      } w-[260px] ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
    >
      {/* Brand Header */}
      <div
        className={`h-16 flex items-center border-b border-slate-800/80 shrink-0 ${
          collapsed ? 'justify-center px-2' : 'justify-between px-4'
        }`}
      >
        <NavLink to="/dashboard" className="focus-visible:outline-none">
          <PayGuardLogo variant="dark" compact={collapsed} />
        </NavLink>
        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/70"
          aria-label="Close navigation menu"
        >
          <X className="w-5 h-5" />
        </button>
        {!collapsed && (
          <button
            type="button"
            onClick={onToggleCollapse}
            className="hidden lg:inline-flex p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/70 transition-colors"
            aria-label="Collapse sidebar"
            title="Collapse sidebar"
          >
            <PanelLeftClose className="w-4 h-4" />
          </button>
        )}
      </div>

      {collapsed && (
        <div className="hidden lg:flex justify-center py-2.5 border-b border-slate-800/60">
          <button
            type="button"
            onClick={onToggleCollapse}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/70 transition-colors"
            aria-label="Expand sidebar"
            title="Expand sidebar"
          >
            <PanelLeftOpen className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Navigation Groups */}
      <nav className="flex-1 px-3 py-4 space-y-5 overflow-y-auto" aria-label="Primary navigation">
        {GROUPS.map((group) => {
          const items = DASHBOARD_NAV_ITEMS.filter((i) => i.group === group);
          return (
            <div key={group} className="space-y-1">
              {!collapsed && (
                <div className="px-3 pb-1 text-xs font-semibold text-slate-400">
                  {group}
                </div>
              )}
              {items.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    title={item.description}
                    className={({ isActive }) =>
                      `group relative flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 whitespace-nowrap ${
                        collapsed ? 'justify-center px-0' : ''
                      } ${
                        isActive
                          ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/30'
                          : 'text-slate-300 hover:bg-slate-800/75 hover:text-white'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <Icon
                          className={`w-4 h-4 shrink-0 transition-colors ${
                            isActive ? 'text-white' : 'text-slate-400 group-hover:text-blue-300'
                          }`}
                          aria-hidden="true"
                        />
                        {!collapsed && <span className="truncate">{item.label}</span>}
                        {!collapsed && item.to === '/fraud-alerts' && openAlertCount > 0 && (
                          <span
                            className={`ml-auto font-mono tabular-nums text-xs ${
                              isActive ? 'text-blue-100' : 'text-amber-300'
                            }`}
                          >
                            {openAlertCount}
                          </span>
                        )}
                      </>
                    )}
                  </NavLink>
                );
              })}
            </div>
          );
        })}
      </nav>

      {/* Sidebar Footer */}
      <div className="p-3 border-t border-slate-800/80 space-y-1">
        <Link
          to="/"
          title="Return to the public PayGuard AI website"
          className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800/70 transition-colors ${
            collapsed ? 'justify-center px-0' : ''
          }`}
        >
          <Globe className="w-4 h-4 shrink-0 text-blue-400" />
          {!collapsed && <span>Public Website</span>}
        </Link>
      </div>
    </aside>
  );
}
