import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, Building2, Menu, Search, UserCircle2 } from 'lucide-react';
import { DEMO_ALERTS } from '../data/mockData';

export default function Topbar({
  title,
  subtitle,
  user,
  business,
  alerts = DEMO_ALERTS,
  onOpenMobileMenu,
  searchQuery,
  onSearchChange,
}) {
  const [showAlerts, setShowAlerts] = useState(false);
  const [localSearch, setLocalSearch] = useState(searchQuery || '');
  const navigate = useNavigate();

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (onSearchChange) {
      onSearchChange(localSearch);
    } else if (localSearch.trim()) {
      navigate(`/transactions?q=${encodeURIComponent(localSearch.trim())}`);
    }
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6">
        {/* Left: mobile menu + title */}
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 lg:hidden"
            aria-label="Open navigation menu"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="truncate text-base font-bold text-slate-900 sm:text-lg">
                {title}
              </h1>
              <span className="hidden items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-medium text-slate-600 md:inline-flex">
                <Building2 className="h-3 w-3 text-electric-500" />
                {business?.businessName || 'Agarwal Kirana & Mart'}
              </span>
            </div>
            {subtitle ? (
              <p className="hidden truncate text-xs text-slate-500 sm:block">
                {subtitle}
              </p>
            ) : null}
          </div>
        </div>

        {/* Right: search + notifications + profile */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          <form onSubmit={handleSearchSubmit} className="relative hidden md:block">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={onSearchChange ? searchQuery : localSearch}
              onChange={(e) => {
                setLocalSearch(e.target.value);
                if (onSearchChange) onSearchChange(e.target.value);
              }}
              placeholder="Search transactions..."
              className="w-52 rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-9 pr-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-electric-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-electric-500/20 lg:w-64"
            />
          </form>

          {/* Notification Bell */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowAlerts((prev) => !prev)}
              className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              aria-label="Toggle risk alerts"
            >
              <Bell className="h-4 w-4" />
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-cyanbrand-500 ring-2 ring-white" />
            </button>

            {showAlerts ? (
              <div className="absolute right-0 mt-2 w-80 rounded-xl border border-slate-200 bg-white p-3 shadow-elevated z-40">
                <div className="mb-2 flex items-center justify-between border-b border-slate-100 pb-2">
                  <span className="text-xs font-semibold text-slate-900">
                    Sample Risk Alerts ({alerts.length})
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowAlerts(false)}
                    className="text-[11px] font-medium text-electric-500 hover:underline"
                  >
                    Close
                  </button>
                </div>
                <div className="max-h-64 space-y-2 overflow-y-auto">
                  {alerts.map((alert) => (
                    <button
                      key={alert.id}
                      type="button"
                      onClick={() => {
                        setShowAlerts(false);
                        navigate('/forecast');
                      }}
                      className="w-full rounded-lg border border-slate-100 bg-slate-50/70 p-2.5 text-left transition-colors hover:bg-slate-100"
                    >
                      <p className="text-xs font-semibold text-slate-800">
                        {alert.title}
                      </p>
                      <p className="mt-0.5 line-clamp-2 text-[11px] text-slate-500">
                        {alert.message}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            ) : null}
          </div>

          {/* User Profile Link */}
          <button
            type="button"
            onClick={() => navigate('/settings')}
            className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50/70 px-2.5 py-1.5 text-left transition-colors hover:bg-slate-100"
          >
            <UserCircle2 className="h-5 w-5 text-electric-500" />
            <div className="hidden sm:block">
              <p className="text-xs font-semibold leading-none text-slate-800">
                {user?.fullName || 'Ramesh Agarwal'}
              </p>
              <p className="mt-0.5 text-[10px] leading-none text-slate-500">
                Owner • INR
              </p>
            </div>
          </button>
        </div>
      </div>
    </header>
  );
}
