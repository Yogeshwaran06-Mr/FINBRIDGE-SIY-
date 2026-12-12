import { createContext, useContext, useState } from 'react';
import {
  DEMO_USER,
  SAMPLE_DATASET_PROFILES,
} from '../data/mockData';
import useLocalStorage from '../hooks/useLocalStorage';
import { authAPI, businessAPI } from '../services/api';

const AuthContext = createContext(null);

const STORAGE_USER_KEY = 'finbridge_user';
const STORAGE_BIZ_KEY = 'finbridge_business';
const STORAGE_TOKEN_KEY = 'finbridge_token';

function readStoredJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key) || sessionStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function AuthProvider({ children }) {
  const [sampleProfileId, setSampleProfileId] = useLocalStorage(
    'finbridge_sample_profile',
    'healthy'
  );
  const activeSampleProfile =
    SAMPLE_DATASET_PROFILES[sampleProfileId] || SAMPLE_DATASET_PROFILES.healthy;

  const [user, setUser] = useState(() => readStoredJson(STORAGE_USER_KEY, null));
  const [customBusiness, setCustomBusiness] = useState(() =>
    readStoredJson(STORAGE_BIZ_KEY, null)
  );
  const [token, setToken] = useState(
    () =>
      localStorage.getItem(STORAGE_TOKEN_KEY) ||
      sessionStorage.getItem(STORAGE_TOKEN_KEY) ||
      null
  );
  const [isDemoMode, setIsDemoMode] = useState(true);
  const [authNotice, setAuthNotice] = useState('');

  const business = customBusiness || activeSampleProfile.business;

  const persistSession = (nextUser, nextBusiness, nextToken, remember = true) => {
    const target = remember ? localStorage : sessionStorage;
    const other = remember ? sessionStorage : localStorage;

    other.removeItem(STORAGE_USER_KEY);
    other.removeItem(STORAGE_BIZ_KEY);
    other.removeItem(STORAGE_TOKEN_KEY);

    target.setItem(STORAGE_USER_KEY, JSON.stringify(nextUser));
    if (nextBusiness) {
      target.setItem(STORAGE_BIZ_KEY, JSON.stringify(nextBusiness));
    }
    target.setItem(STORAGE_TOKEN_KEY, nextToken);
  };

  const enterDemoMode = ({ email, fullName, businessName, businessType, remember = true, reason }) => {
    const demoUser = {
      ...DEMO_USER,
      fullName: fullName?.trim() || DEMO_USER.fullName,
      email: email?.trim() || DEMO_USER.email,
    };
    const demoBiz = businessName
      ? {
          ...activeSampleProfile.business,
          businessName: businessName.trim(),
          businessType: businessType || activeSampleProfile.business.businessType,
        }
      : null;

    const demoToken = 'local-demo-mode-session';
    setUser(demoUser);
    setCustomBusiness(demoBiz);
    setToken(demoToken);
    setIsDemoMode(true);
    setAuthNotice(
      reason ||
        'Local Demo Mode active using Day 1 synthetic CSV datasets (backend server not running).'
    );
    persistSession(demoUser, demoBiz, demoToken, remember);
    return { ok: true, mode: 'demo' };
  };

  const login = async ({ email, password, remember = true }) => {
    try {
      const response = await authAPI.login({ email, password });
      const { token: jwt, user: apiUser } = response.data.data;
      const bizRes = await businessAPI.list();
      const firstBiz = bizRes.data?.data?.businesses?.[0] || null;

      setUser(apiUser);
      setCustomBusiness(firstBiz);
      setToken(jwt);
      setIsDemoMode(false);
      setAuthNotice('');
      persistSession(apiUser, firstBiz, jwt, remember);
      return { ok: true, mode: 'api' };
    } catch (err) {
      if (err?.response?.status === 401) {
        return {
          ok: false,
          error: err.response.data?.error?.message || 'Invalid email or password.',
        };
      }
      return {
        ok: false,
        backendUnavailable: true,
        error:
          'Backend server (http://localhost:5000) is not running yet. Click "Launch Demo Mode" to explore the UI with sample CSV data.',
      };
    }
  };

  const register = async ({
    fullName,
    email,
    password,
    businessName,
    businessType,
  }) => {
    try {
      const response = await authAPI.register({ fullName, email, password });
      const { token: jwt, user: apiUser } = response.data.data;
      const bizRes = await businessAPI.create({
        businessName,
        businessType,
      });
      const createdBiz = bizRes.data?.data?.business || null;
      setUser(apiUser);
      setCustomBusiness(createdBiz);
      setToken(jwt);
      setIsDemoMode(false);
      setAuthNotice('');
      persistSession(apiUser, createdBiz, jwt, true);
      return { ok: true, mode: 'api' };
    } catch (err) {
      if (err?.response?.status) {
        return {
          ok: false,
          error:
            err.response.data?.error?.message || 'Registration failed on server.',
        };
      }
      return {
        ok: false,
        backendUnavailable: true,
        error:
          'Backend server (http://localhost:5000) is not running yet. Click "Continue in Demo Mode" to preview with your business name.',
      };
    }
  };

  const logout = () => {
    setUser(null);
    setCustomBusiness(null);
    setToken(null);
    setAuthNotice('');
    localStorage.removeItem(STORAGE_USER_KEY);
    localStorage.removeItem(STORAGE_BIZ_KEY);
    localStorage.removeItem(STORAGE_TOKEN_KEY);
    sessionStorage.removeItem(STORAGE_USER_KEY);
    sessionStorage.removeItem(STORAGE_BIZ_KEY);
    sessionStorage.removeItem(STORAGE_TOKEN_KEY);
  };

  const selectSampleProfile = (profileId) => {
    if (!SAMPLE_DATASET_PROFILES[profileId]) return;
    setSampleProfileId(profileId);
    setCustomBusiness(null);
    localStorage.removeItem(STORAGE_BIZ_KEY);
    sessionStorage.removeItem(STORAGE_BIZ_KEY);
  };

  const updateUserProfile = (updates) => {
    const updated = { ...user, ...updates };
    setUser(updated);
    const target = localStorage.getItem(STORAGE_TOKEN_KEY)
      ? localStorage
      : sessionStorage;
    target.setItem(STORAGE_USER_KEY, JSON.stringify(updated));
  };

  const updateBusinessProfile = (updates) => {
    const updated = { ...business, ...updates };
    setCustomBusiness(updated);
    const target = localStorage.getItem(STORAGE_TOKEN_KEY)
      ? localStorage
      : sessionStorage;
    target.setItem(STORAGE_BIZ_KEY, JSON.stringify(updated));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        business,
        token,
        isAuthenticated: Boolean(user && token),
        isDemoMode,
        authNotice,
        sampleProfileId,
        activeSampleProfile,
        selectSampleProfile,
        enterDemoMode,
        login,
        register,
        logout,
        updateUserProfile,
        updateBusinessProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
}
