import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
  PlayCircle,
  ShieldCheck,
} from 'lucide-react';
import logoUrl from '../assets/finbridge-logo.svg';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const navigate = useNavigate();
  const { login, enterDemoMode } = useAuth();

  const [email, setEmail] = useState('ramesh@agarwaltraders.in');
  const [password, setPassword] = useState('DemoPass@123');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState('');
  const [backendUnavailable, setBackendUnavailable] = useState(false);
  const [loading, setLoading] = useState(false);

  const validate = () => {
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return 'Please enter a valid business email address.';
    }
    if (!password || password.length < 6) {
      return 'Password must be at least 6 characters long.';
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
      const result = await login({ email, password, remember });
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

  const handleLaunchDemo = () => {
    enterDemoMode({
      email,
      remember,
      reason: 'Entered Demo Mode directly using Day 1 synthetic CSV datasets.',
    });
    navigate('/dashboard');
  };

  return (
    <div className="flex min-h-screen flex-col lg:flex-row bg-slate-50">
      {/* Left dark navy brand panel */}
      <div className="flex flex-col justify-between bg-navy-900 px-6 py-8 text-white lg:w-[44%] lg:px-12 lg:py-12">
        <div>
          <div className="flex items-center gap-3">
            <img src={logoUrl} alt="FinBridge SIY" className="h-10 w-10 rounded-xl shadow" />
            <div>
              <div className="flex items-center gap-2">
                <span className="text-lg font-bold tracking-tight">FinBridge</span>
                <span className="rounded bg-cyanbrand-500/20 px-2 py-0.5 text-xs font-bold text-cyanbrand-400">
                  SIY
                </span>
              </div>
              <p className="text-xs text-slate-400">Smart Intelligence for You</p>
            </div>
          </div>

          <div className="mt-10 max-w-md">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-cyanbrand-500/30 bg-cyanbrand-500/10 px-3 py-1 text-xs font-medium text-cyanbrand-400">
              <ShieldCheck className="h-3.5 w-3.5" />
              MSME Predictive Financial Intelligence
            </span>
            <h1 className="mt-4 text-2xl font-bold leading-snug tracking-tight sm:text-3xl">
              Clear cash-flow intelligence for growing Indian MSMEs.
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              Monitor income and expenses, spot delayed customer collections,
              track your illustrative Financial Health Index, and simulate business
              decisions in seconds.
            </p>
          </div>
        </div>

        <div className="mt-8 rounded-xl border border-navy-700 bg-navy-800/70 p-4 text-xs text-slate-300">
          <p className="font-semibold text-white">Hackathon Prototype Notice</p>
          <p className="mt-1 text-slate-400">
            Backend APIs (`server/`) are not active yet. Use &ldquo;Launch Demo
            Mode&rdquo; to explore the dashboard with synthetic INR CSV datasets.
          </p>
        </div>
      </div>

      {/* Right login form */}
      <div className="flex flex-1 items-center justify-center px-4 py-10 sm:px-8">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-elevated sm:p-8">
          <div className="mb-6">
            <h2 className="text-xl font-bold text-slate-900">
              Sign in to FinBridge SIY
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Connect via backend API or launch the local sample dataset demo
            </p>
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
                  onClick={handleLaunchDemo}
                  className="mt-2.5 inline-flex items-center gap-1.5 rounded-md bg-navy-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-navy-800"
                >
                  <PlayCircle className="h-3.5 w-3.5 text-cyanbrand-400" />
                  Launch Demo Mode (Sample Data)
                </button>
              ) : null}
            </div>
          ) : null}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label
                htmlFor="login-email"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Email Address
              </label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="owner@yourbusiness.in"
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-electric-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-electric-500/20"
              />
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2.5 pl-3.5 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-electric-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-electric-500/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-700"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-slate-600">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-electric-500 focus:ring-electric-500"
                />
                Remember me
              </label>
              <span className="text-[11px] font-medium text-slate-400">
                API: localhost:5000
              </span>
            </div>

            <div className="space-y-2.5 pt-1">
              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-electric-500 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-electric-600 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Connecting to API...
                  </>
                ) : (
                  <>
                    Sign In (Backend API)
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleLaunchDemo}
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100"
              >
                <PlayCircle className="h-4 w-4 text-cyanbrand-500" />
                Launch Demo Mode (Sample CSV Data)
              </button>
            </div>
          </form>

          <p className="mt-6 text-center text-xs text-slate-500">
            New MSME owner?{' '}
            <Link
              to="/register"
              className="font-semibold text-electric-500 hover:text-electric-600"
            >
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
