import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
  PlayCircle,
} from 'lucide-react';
import logoUrl from '../assets/finbridge-logo.svg';
import { useAuth } from '../context/AuthContext';

const BUSINESS_TYPES = [
  { value: 'RETAIL', label: 'Retail / Kirana Store' },
  { value: 'WHOLESALE', label: 'Wholesale / Distributor' },
  { value: 'MANUFACTURING', label: 'Micro Manufacturing' },
  { value: 'SERVICES', label: 'Local Services / Repair' },
  { value: 'OTHER', label: 'Other MSME' },
];

export default function Register() {
  const navigate = useNavigate();
  const { register, enterDemoMode } = useAuth();

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    businessName: '',
    businessType: 'RETAIL',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [backendUnavailable, setBackendUnavailable] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const validate = () => {
    if (form.fullName.trim().length < 2) {
      return 'Full name must be at least 2 characters.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      return 'Please enter a valid email address.';
    }
    if (form.password.length < 6) {
      return 'Password must be at least 6 characters long.';
    }
    if (form.password !== form.confirmPassword) {
      return 'Passwords do not match.';
    }
    if (form.businessName.trim().length < 2) {
      return 'Please enter your business or shop name.';
    }
    return '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      setBackendUnavailable(false);
      return;
    }

    setError('');
    setBackendUnavailable(false);
    setLoading(true);
    try {
      const result = await register(form);
      if (result.ok) {
        navigate('/dashboard');
      } else {
        setError(result.error);
        setBackendUnavailable(Boolean(result.backendUnavailable));
      }
    } finally {
      setLoading(false);
    }
  };

  const handleContinueDemo = () => {
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }
    enterDemoMode({
      fullName: form.fullName,
      email: form.email,
      businessName: form.businessName,
      businessType: form.businessType,
      reason: 'Previewing newly entered business profile in Local Demo Mode.',
    });
    navigate('/dashboard');
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10 sm:px-6">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-elevated sm:p-8">
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <img src={logoUrl} alt="FinBridge SIY" className="h-9 w-9 rounded-lg" />
            <div>
              <h1 className="text-lg font-bold text-slate-900">
                Register on FinBridge SIY
              </h1>
              <p className="text-xs text-slate-500">
                Set up your MSME owner &amp; business profile
              </p>
            </div>
          </div>
          <span className="rounded-full bg-cyan-50 px-2.5 py-0.5 text-[11px] font-semibold text-cyan-800 border border-cyan-200">
            Prototype
          </span>
        </div>

        {error ? (
          <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900">
            <div className="flex items-start gap-2.5">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              <span>{error}</span>
            </div>
            {backendUnavailable ? (
              <button
                type="button"
                onClick={handleContinueDemo}
                className="mt-2.5 inline-flex items-center gap-1.5 rounded-md bg-navy-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-navy-800"
              >
                <PlayCircle className="h-3.5 w-3.5 text-cyanbrand-400" />
                Continue in Demo Mode
              </button>
            ) : null}
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="reg-name"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Full Name
              </label>
              <input
                id="reg-name"
                type="text"
                value={form.fullName}
                onChange={handleChange('fullName')}
                placeholder="Ramesh Agarwal"
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 focus:border-electric-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-electric-500/20"
              />
            </div>

            <div>
              <label
                htmlFor="reg-email"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Email Address
              </label>
              <input
                id="reg-email"
                type="email"
                value={form.email}
                onChange={handleChange('email')}
                placeholder="owner@shop.in"
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 focus:border-electric-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-electric-500/20"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="reg-biz"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Business Name
              </label>
              <input
                id="reg-biz"
                type="text"
                value={form.businessName}
                onChange={handleChange('businessName')}
                placeholder="Shree Ganesh Kirana"
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 focus:border-electric-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-electric-500/20"
              />
            </div>

            <div>
              <label
                htmlFor="reg-type"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Business Type
              </label>
              <select
                id="reg-type"
                value={form.businessType}
                onChange={handleChange('businessType')}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-electric-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-electric-500/20"
              >
                {BUSINESS_TYPES.map((bt) => (
                  <option key={bt.value} value={bt.value}>
                    {bt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="reg-password"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="reg-password"
                  type={showPassword ? 'text' : 'password'}
                  value={form.password}
                  onChange={handleChange('password')}
                  placeholder="Min. 6 characters"
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-3.5 pr-9 text-sm text-slate-900 focus:border-electric-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-electric-500/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="reg-confirm"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Confirm Password
              </label>
              <input
                id="reg-confirm"
                type={showPassword ? 'text' : 'password'}
                value={form.confirmPassword}
                onChange={handleChange('confirmPassword')}
                placeholder="Re-enter password"
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 focus:border-electric-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-electric-500/20"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg bg-electric-500 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-electric-600 disabled:opacity-70"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Creating account...
              </>
            ) : (
              <>
                Create Account (Backend API)
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-slate-500">
          Already have an account?{' '}
          <Link
            to="/login"
            className="font-semibold text-electric-500 hover:text-electric-600"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
