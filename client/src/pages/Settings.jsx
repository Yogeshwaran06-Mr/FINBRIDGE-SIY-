import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  Building2,
  CheckCircle2,
  LogOut,
  Save,
  User,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import DashboardLayout from '../layouts/DashboardLayout';

export default function Settings() {
  const navigate = useNavigate();
  const { user, business, updateUserProfile, updateBusinessProfile, logout } =
    useAuth();

  const [userForm, setUserForm] = useState({
    fullName: user?.fullName || '',
    email: user?.email || '',
    phone: user?.phone || '',
  });

  const [bizForm, setBizForm] = useState({
    businessName: business?.businessName || '',
    businessType: business?.businessType || 'RETAIL',
    city: business?.city || '',
    state: business?.state || '',
    currency: business?.currency || 'INR',
    cashReserveBalance: business?.cashReserveBalance ?? 68500,
    monthlyFixedObligations: business?.monthlyFixedObligations ?? 38000,
  });

  const [notifications, setNotifications] = useState({
    cashCrunchAlerts: true,
    duplicatePaymentAlerts: true,
    delayedCollections: true,
    weeklySummary: false,
  });

  const [savedNotice, setSavedNotice] = useState('');

  const handleSaveSettings = (e) => {
    e.preventDefault();
    updateUserProfile(userForm);
    updateBusinessProfile({
      ...bizForm,
      cashReserveBalance: Number(bizForm.cashReserveBalance) || 0,
      monthlyFixedObligations: Number(bizForm.monthlyFixedObligations) || 0,
    });
    setSavedNotice(
      'Preferences updated in your local browser session (backend persistence planned for Day 2–3).'
    );
    setTimeout(() => setSavedNotice(''), 4000);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <DashboardLayout
      title="Settings"
      subtitle="Manage your MSME owner profile, business configuration, and alert preferences"
    >
      {savedNotice ? (
        <div className="mb-5 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          <span>{savedNotice}</span>
        </div>
      ) : null}

      <form onSubmit={handleSaveSettings} className="space-y-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* User Profile */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-card">
            <div className="mb-4 flex items-center gap-2">
              <User className="h-4 w-4 text-electric-500" />
              <h2 className="text-sm font-semibold text-slate-900">
                User Profile
              </h2>
            </div>

            <div className="space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Full Name
                </label>
                <input
                  type="text"
                  value={userForm.fullName}
                  onChange={(e) =>
                    setUserForm((p) => ({ ...p, fullName: e.target.value }))
                  }
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-electric-500 focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Email Address
                </label>
                <input
                  type="email"
                  value={userForm.email}
                  onChange={(e) =>
                    setUserForm((p) => ({ ...p, email: e.target.value }))
                  }
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-electric-500 focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={userForm.phone}
                  onChange={(e) =>
                    setUserForm((p) => ({ ...p, phone: e.target.value }))
                  }
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-electric-500 focus:bg-white focus:outline-none"
                />
              </div>
            </div>
          </section>

          {/* Business Profile & Currency */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-card">
            <div className="mb-4 flex items-center gap-2">
              <Building2 className="h-4 w-4 text-electric-500" />
              <h2 className="text-sm font-semibold text-slate-900">
                Business Profile &amp; Currency
              </h2>
            </div>

            <div className="space-y-3.5">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Business Name
                  </label>
                  <input
                    type="text"
                    value={bizForm.businessName}
                    onChange={(e) =>
                      setBizForm((p) => ({
                        ...p,
                        businessName: e.target.value,
                      }))
                    }
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-electric-500 focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Business Type
                  </label>
                  <select
                    value={bizForm.businessType}
                    onChange={(e) =>
                      setBizForm((p) => ({
                        ...p,
                        businessType: e.target.value,
                      }))
                    }
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-electric-500 focus:bg-white focus:outline-none"
                  >
                    <option value="RETAIL">Retail / Kirana</option>
                    <option value="WHOLESALE">Wholesale / Trader</option>
                    <option value="MANUFACTURING">Manufacturing</option>
                    <option value="SERVICES">Services</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    City
                  </label>
                  <input
                    type="text"
                    value={bizForm.city}
                    onChange={(e) =>
                      setBizForm((p) => ({ ...p, city: e.target.value }))
                    }
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-electric-500 focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Currency Preference
                  </label>
                  <select
                    value={bizForm.currency}
                    onChange={(e) =>
                      setBizForm((p) => ({ ...p, currency: e.target.value }))
                    }
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-electric-500 focus:bg-white focus:outline-none"
                  >
                    <option value="INR">INR (₹ Indian Rupee)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Opening Cash Reserve (INR)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={bizForm.cashReserveBalance}
                    onChange={(e) =>
                      setBizForm((p) => ({
                        ...p,
                        cashReserveBalance: e.target.value,
                      }))
                    }
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-electric-500 focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Monthly Fixed Obligations (INR)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={bizForm.monthlyFixedObligations}
                    onChange={(e) =>
                      setBizForm((p) => ({
                        ...p,
                        monthlyFixedObligations: e.target.value,
                      }))
                    }
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-electric-500 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Notification Preferences */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-card">
          <div className="mb-4 flex items-center gap-2">
            <Bell className="h-4 w-4 text-electric-500" />
            <h2 className="text-sm font-semibold text-slate-900">
              Notification Preferences
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {[
              {
                key: 'cashCrunchAlerts',
                label: 'Cash-flow deficit & low-buffer warnings',
              },
              {
                key: 'duplicatePaymentAlerts',
                label: 'Duplicate supplier payment detection',
              },
              {
                key: 'delayedCollections',
                label: 'Delayed customer collection reminders',
              },
              {
                key: 'weeklySummary',
                label: 'Weekly Financial Health Index summary',
              },
            ].map((item) => (
              <label
                key={item.key}
                className="flex cursor-pointer items-center justify-between rounded-lg border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-xs text-slate-700"
              >
                <span>{item.label}</span>
                <input
                  type="checkbox"
                  checked={notifications[item.key]}
                  onChange={(e) =>
                    setNotifications((p) => ({
                      ...p,
                      [item.key]: e.target.checked,
                    }))
                  }
                  className="h-4 w-4 rounded border-slate-300 text-electric-500 focus:ring-electric-500"
                />
              </label>
            ))}
          </div>
        </section>

        {/* Save & Logout Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
          >
            <LogOut className="h-4 w-4" />
            Logout of Session
          </button>

          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-lg bg-electric-500 px-5 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-electric-600"
          >
            <Save className="h-4 w-4" />
            Save Preferences
          </button>
        </div>
      </form>
    </DashboardLayout>
  );
}
