import { NavLink } from 'react-router-dom';
import {
  Activity,
  ArrowLeftRight,
  Bot,
  LayoutDashboard,
  Settings,
  SlidersHorizontal,
  TrendingUp,
  X,
} from 'lucide-react';
import logoUrl from '../assets/finbridge-logo.svg';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/transactions', label: 'Transactions', icon: ArrowLeftRight },
  { to: '/forecast', label: 'Cash Flow Forecast', icon: TrendingUp },
  { to: '/health', label: 'Financial Health', icon: Activity },
  { to: '/copilot', label: 'AI Financial Copilot', icon: Bot },
  { to: '/simulator', label: 'Scenario Simulator', icon: SlidersHorizontal },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export default function Sidebar({ mobileOpen, onClose, businessName }) {
  const navContent = (
    <div className="flex h-full flex-col bg-navy-900 text-slate-200">
      {/* Brand header */}
      <div className="flex items-center justify-between border-b border-navy-800 px-5 py-4">
        <div className="flex items-center gap-2.5">
          <img
            src={logoUrl}
            alt="FinBridge SIY logo"
            className="h-9 w-9 rounded-lg shadow-sm"
          />
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-sm font-bold tracking-tight text-white">
                FinBridge
              </span>
              <span className="rounded bg-cyanbrand-500/20 px-1.5 py-0.5 text-[10px] font-bold tracking-wider text-cyanbrand-400">
                SIY
              </span>
            </div>
            <p className="text-[11px] text-slate-400">Smart Intelligence for You</p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-navy-800 hover:text-white lg:hidden"
          aria-label="Close navigation menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Active business badge */}
      <div className="mx-4 mt-4 rounded-lg border border-navy-700/80 bg-navy-800/70 px-3 py-2.5">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-cyanbrand-400">
          Active MSME Profile
        </p>
        <p className="mt-0.5 truncate text-xs font-medium text-white">
          {businessName || 'Agarwal Kirana & Mart'}
        </p>
      </div>

      {/* Navigation items */}
      <nav className="mt-4 flex-1 space-y-1 overflow-y-auto px-3">
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onClose}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-electric-500 text-white shadow-sm'
                  : 'text-slate-300 hover:bg-navy-800 hover:text-white'
              }`
            }
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Prototype footer */}
      <div className="border-t border-navy-800 px-4 py-3.5">
        <div className="rounded-lg bg-navy-950/70 px-3 py-2.5">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-cyanbrand-400" />
            <span className="text-[11px] font-semibold text-slate-200">
              Prototype Demo Mode
            </span>
          </div>
          <p className="mt-1 text-[11px] leading-snug text-slate-400">
            Illustrative synthetic MSME data. Not connected to live banks.
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop fixed sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-navy-800 lg:block">
        <div className="sticky top-0 h-screen">{navContent}</div>
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm"
            onClick={onClose}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-72 max-w-[85vw] shadow-2xl">
            {navContent}
          </aside>
        </div>
      ) : null}
    </>
  );
}
