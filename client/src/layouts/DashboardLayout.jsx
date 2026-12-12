import { useState } from 'react';
import Sidebar from '../components/Sidebar';
import Topbar from '../components/Topbar';
import { useAuth } from '../context/AuthContext';
import { SAMPLE_DATASET_PROFILES } from '../data/mockData';

export default function DashboardLayout({
  title,
  subtitle,
  children,
  searchQuery,
  onSearchChange,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const {
    user,
    business,
    isDemoMode,
    sampleProfileId,
    activeSampleProfile,
    selectSampleProfile,
  } = useAuth();

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      <Sidebar
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
        businessName={business?.businessName}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          title={title}
          subtitle={subtitle}
          user={user}
          business={business}
          alerts={activeSampleProfile.alerts}
          onOpenMobileMenu={() => setMobileOpen(true)}
          searchQuery={searchQuery}
          onSearchChange={onSearchChange}
        />

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6">
          {isDemoMode ? (
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-cyan-200 bg-cyan-50/70 px-4 py-2.5 text-xs text-cyan-950">
              <div>
                <span className="font-semibold">Demo Mode (Sample CSV Data):</span>{' '}
                Showing{' '}
                <code className="rounded bg-white px-1.5 py-0.5 text-[11px] font-medium text-electric-600">
                  {activeSampleProfile.sourceFile}
                </code>{' '}
                — Backend APIs are not connected yet.
              </div>

              <div className="flex items-center gap-2">
                <label
                  htmlFor="sample-dataset-select"
                  className="text-[11px] font-semibold text-slate-700"
                >
                  Sample Dataset:
                </label>
                <select
                  id="sample-dataset-select"
                  value={sampleProfileId}
                  onChange={(e) => selectSampleProfile(e.target.value)}
                  className="rounded-lg border border-cyan-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-800 focus:border-electric-500 focus:outline-none"
                >
                  {Object.values(SAMPLE_DATASET_PROFILES).map((prof) => (
                    <option key={prof.id} value={prof.id}>
                      {prof.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          ) : null}

          {children}
        </main>
      </div>
    </div>
  );
}
