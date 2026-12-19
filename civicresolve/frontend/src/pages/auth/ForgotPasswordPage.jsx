import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, KeyRound, Lock, ArrowLeft, CheckCircle2, AlertCircle } from 'lucide-react';
import AuthBrandPanel from '../../components/AuthBrandPanel';
import LanguageSwitcher from '../../components/LanguageSwitcher';
import { useLanguage } from '../../context/LanguageContext';
import { authService } from '../../services/authService';
import { getErrorMessage } from '../../services/api';

export default function ForgotPasswordPage() {
  const { t } = useLanguage();

  const [step, setStep] = useState('request'); // 'request' | 'reset' | 'done'
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [info, setInfo] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRequestToken = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setInfo('');

    try {
      const res = await authService.forgotPassword(email);
      setInfo(res.message);
      if (res.resetToken) {
        setToken(res.resetToken);
      }
      setStep('reset');
    } catch (err) {
      setError(getErrorMessage(err, 'Could not process your request.'));
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError('');

    if (newPassword.length < 6) {
      setError(t('passwordTooShort'));
      return;
    }
    if (newPassword !== confirmPassword) {
      setError(t('passwordsMismatch'));
      return;
    }

    setLoading(true);
    try {
      const res = await authService.resetPassword({ email, token, newPassword });
      setInfo(res.message);
      setStep('done');
    } catch (err) {
      setError(getErrorMessage(err, 'Could not reset password.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-primary-50/40 p-6">
      <div className="mx-auto grid min-h-[calc(100vh-3rem)] max-w-6xl grid-cols-12 gap-8 rounded-3xl bg-white p-5 shadow-card ring-1 ring-slate-100">
        <div className="col-span-5 hidden lg:flex">
          <AuthBrandPanel />
        </div>

        <div className="col-span-12 flex flex-col justify-between p-6 lg:col-span-7 lg:p-10">
          <div className="flex items-center justify-between">
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-primary-600"
            >
              <ArrowLeft className="h-4 w-4" />
              {t('backToLogin')}
            </Link>
            <LanguageSwitcher />
          </div>

          <div className="mx-auto w-full max-w-md py-8">
            <h2 className="text-3xl font-bold tracking-tight text-slate-900">
              {t('forgotPasswordTitle')}
            </h2>
            <p className="mt-2 text-sm text-slate-500">{t('forgotPasswordSubtitle')}</p>

            {error && (
              <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-700">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {info && step !== 'done' && (
              <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-primary-200 bg-primary-50 p-3.5 text-sm text-primary-800">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{info}</span>
              </div>
            )}

            {step === 'request' && (
              <form onSubmit={handleRequestToken} className="mt-7 space-y-5">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    {t('email')}
                  </label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="citizen@example.com"
                      className="input-field pl-10"
                    />
                  </div>
                </div>

                <button type="submit" disabled={loading} className="btn-primary w-full py-3">
                  <KeyRound className="h-4 w-4" />
                  {loading ? t('loading') : t('requestResetToken')}
                </button>
              </form>
            )}

            {step === 'reset' && (
              <form onSubmit={handleResetPassword} className="mt-6 space-y-4">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    {t('resetToken')}
                  </label>
                  <div className="relative">
                    <KeyRound className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      required
                      value={token}
                      onChange={(e) => setToken(e.target.value)}
                      placeholder="Enter reset token"
                      className="input-field pl-10 font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    {t('newPassword')}
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                    <input
                      type="password"
                      required
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Minimum 6 characters"
                      className="input-field pl-10"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    {t('confirmPassword')}
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                    <input
                      type="password"
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter new password"
                      className="input-field pl-10"
                    />
                  </div>
                </div>

                <button type="submit" disabled={loading} className="btn-primary w-full py-3">
                  {loading ? t('updating') : t('resetPasswordBtn')}
                </button>
              </form>
            )}

            {step === 'done' && (
              <div className="mt-7 rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center">
                <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
                <p className="mt-3 text-sm font-semibold text-emerald-900">{info}</p>
                <Link to="/login" className="btn-primary mt-5 inline-flex">
                  {t('backToLogin')}
                </Link>
              </div>
            )}
          </div>

          <div className="border-t border-slate-100 pt-5 text-xs text-slate-500">
            © {new Date().getFullYear()} {t('appName')}
          </div>
        </div>
      </div>
    </div>
  );
}
