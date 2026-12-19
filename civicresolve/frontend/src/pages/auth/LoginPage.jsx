import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, LogIn, Shield, AlertCircle } from 'lucide-react';
import AuthBrandPanel from '../../components/AuthBrandPanel';
import LanguageSwitcher from '../../components/LanguageSwitcher';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { getErrorMessage } from '../../services/api';
import { DEMO_CITIZEN } from '../../services/storage';

export default function LoginPage() {
  const { login } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const user = await login(form);
      if (user.role === 'ADMIN') {
        navigate('/admin/dashboard');
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      setError(getErrorMessage(err, 'Invalid email or password.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-primary-50/40 p-6">
      <div className="mx-auto grid min-h-[calc(100vh-3rem)] max-w-6xl grid-cols-12 gap-8 rounded-3xl bg-white p-5 shadow-card ring-1 ring-slate-100">
        {/* Left Brand Panel */}
        <div className="col-span-5 hidden lg:flex">
          <AuthBrandPanel />
        </div>

        {/* Right Form Panel */}
        <div className="col-span-12 flex flex-col justify-between p-6 lg:col-span-7 lg:p-10">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-2 rounded-full bg-primary-50 px-3 py-1 text-xs font-semibold text-primary-700">
              {t('citizenPortal')}
            </span>
            <LanguageSwitcher />
          </div>

          <div className="mx-auto w-full max-w-md py-8">
            <h2 className="text-3xl font-bold tracking-tight text-slate-900">
              {t('welcomeBack')}
            </h2>
            <p className="mt-2 text-sm text-slate-500">{t('loginSubtitle')}</p>

            {error && (
              <div className="mt-6 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-700">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-7 space-y-5">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  {t('email')}
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                  <input
                    type="email"
                    name="email"
                    required
                    value={form.email}
                    onChange={handleChange}
                    placeholder="citizen@example.com"
                    className="input-field pl-10"
                  />
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="block text-sm font-medium text-slate-700">
                    {t('password')}
                  </label>
                  <Link
                    to="/forgot-password"
                    className="text-xs font-semibold text-primary-600 hover:text-primary-700"
                  >
                    {t('forgotPassword')}
                  </Link>
                </div>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    required
                    value={form.password}
                    onChange={handleChange}
                    placeholder="••••••••"
                    className="input-field pl-10 pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-2.5 rounded-lg p-0.5 text-slate-400 hover:text-slate-600"
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button type="submit" disabled={loading} className="btn-primary w-full py-3">
                <LogIn className="h-4 w-4" />
                {loading ? t('signingIn') : t('signIn')}
              </button>
            </form>

            <div className="mt-6 rounded-2xl border border-primary-100 bg-primary-50/50 p-4 text-xs">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="font-semibold text-primary-800">{t('demoCredentials')}</p>
                  <p className="mt-0.5 font-mono text-[11px] text-primary-700">
                    {DEMO_CITIZEN.email} / {DEMO_CITIZEN.password}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setForm({ email: DEMO_CITIZEN.email, password: DEMO_CITIZEN.password });
                    setError('');
                  }}
                  className="shrink-0 rounded-lg bg-white px-3 py-1.5 font-semibold text-primary-700 shadow-sm ring-1 ring-primary-200 transition hover:bg-primary-100"
                >
                  {t('fillDemoCredentials')}
                </button>
              </div>
            </div>

            <div className="mt-5 text-center text-sm text-slate-600">
              {t('noAccount')}{' '}
              <Link
                to="/register"
                className="font-semibold text-primary-600 hover:text-primary-700"
              >
                {t('registerLink')}
              </Link>
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-slate-100 pt-5 text-xs text-slate-500">
            <span>© {new Date().getFullYear()} {t('appName')}</span>
            <Link
              to="/admin/login"
              className="inline-flex items-center gap-1.5 font-semibold text-accent-600 hover:text-accent-700"
            >
              <Shield className="h-3.5 w-3.5" />
              {t('adminLoginLink')}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
