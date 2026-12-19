import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Mail, Phone, Lock, UserPlus, AlertCircle, Eye, EyeOff } from 'lucide-react';
import AuthBrandPanel from '../../components/AuthBrandPanel';
import LanguageSwitcher from '../../components/LanguageSwitcher';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { getErrorMessage } from '../../services/api';

export default function RegisterPage() {
  const { register } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    mobileNumber: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.password.length < 6) {
      setError(t('passwordTooShort'));
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError(t('passwordsMismatch'));
      return;
    }

    setLoading(true);
    try {
      await register(form);
      navigate('/dashboard');
    } catch (err) {
      setError(getErrorMessage(err, 'Registration failed. Please check your details.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-accent-50/40 p-6">
      <div className="mx-auto grid min-h-[calc(100vh-3rem)] max-w-6xl grid-cols-12 gap-8 rounded-3xl bg-white p-5 shadow-card ring-1 ring-slate-100">
        {/* Left Brand Panel */}
        <div className="col-span-5 hidden lg:flex">
          <AuthBrandPanel />
        </div>

        {/* Right Form Panel */}
        <div className="col-span-12 flex flex-col justify-between p-6 lg:col-span-7 lg:p-10">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-2 rounded-full bg-accent-50 px-3 py-1 text-xs font-semibold text-accent-700">
              {t('citizenPortal')}
            </span>
            <LanguageSwitcher />
          </div>

          <div className="mx-auto w-full max-w-md py-4">
            <h2 className="text-3xl font-bold tracking-tight text-slate-900">
              {t('createAccount')}
            </h2>
            <p className="mt-2 text-sm text-slate-500">{t('registerSubtitle')}</p>

            {error && (
              <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-700">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  {t('fullName')}
                </label>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    name="fullName"
                    required
                    value={form.fullName}
                    onChange={handleChange}
                    placeholder="Arun Kumar"
                    className="input-field pl-10"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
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
                      placeholder="arun@example.com"
                      className="input-field pl-10"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    {t('mobileNumber')}
                  </label>
                  <div className="relative">
                    <Phone className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                    <input
                      type="tel"
                      name="mobileNumber"
                      required
                      pattern="[0-9]{10}"
                      title="Enter a valid 10-digit mobile number"
                      value={form.mobileNumber}
                      onChange={handleChange}
                      placeholder="9876543210"
                      className="input-field pl-10"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  {t('password')}
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    required
                    value={form.password}
                    onChange={handleChange}
                    placeholder="Minimum 6 characters"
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

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  {t('confirmPassword')}
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="confirmPassword"
                    required
                    value={form.confirmPassword}
                    onChange={handleChange}
                    placeholder="Re-enter password"
                    className="input-field pl-10"
                  />
                </div>
              </div>

              <button type="submit" disabled={loading} className="btn-primary mt-2 w-full py-3">
                <UserPlus className="h-4 w-4" />
                {loading ? t('registering') : t('register')}
              </button>
            </form>

            <div className="mt-6 text-center text-sm text-slate-600">
              {t('alreadyAccount')}{' '}
              <Link to="/login" className="font-semibold text-primary-600 hover:text-primary-700">
                {t('signIn')}
              </Link>
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-slate-100 pt-5 text-xs text-slate-500">
            <span>© {new Date().getFullYear()} {t('appName')}</span>
            <Link to="/admin/login" className="font-semibold text-accent-600 hover:text-accent-700">
              {t('adminLoginLink')}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
