import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  Clock,
  RefreshCw,
  CheckCircle2,
  FilePlus2,
  Sparkles,
  ArrowRight,
  AlertCircle,
} from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import PriorityBadge from '../../components/PriorityBadge';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { grievanceService } from '../../services/grievanceService';
import { getErrorMessage } from '../../services/api';

function CitizenDashboardContent({ openChatbot }) {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await grievanceService.getCitizenDashboard();
      setDashboard(data);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load dashboard data.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="flex items-center justify-between rounded-3xl bg-gradient-to-r from-primary-600 via-primary-600 to-accent-600 p-8 text-white shadow-soft">
        <div>
          <p className="text-sm font-medium text-blue-100">{t('citizenPortal')}</p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight">
            {t('hello')}, {user?.fullName}!
          </h2>
          <p className="mt-2 max-w-xl text-sm text-blue-100">{t('dashboardOverview')}</p>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          <button
            type="button"
            onClick={openChatbot}
            className="inline-flex items-center gap-2 rounded-xl bg-white/15 px-4 py-2.5 text-sm font-semibold text-white ring-1 ring-white/25 transition hover:bg-white/25"
          >
            <Sparkles className="h-4 w-4" />
            {t('openChatbot')}
          </button>
          <Link
            to="/submit-grievance"
            className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-primary-700 shadow-sm transition hover:bg-blue-50"
          >
            <FilePlus2 className="h-4 w-4" />
            {t('navSubmitGrievance')}
          </Link>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Stat Cards */}
      <div className="grid grid-cols-4 gap-6">
        <StatCard
          title={t('totalGrievances')}
          value={loading ? '—' : dashboard?.totalGrievances ?? 0}
          icon={FileText}
          color="blue"
        />
        <StatCard
          title={t('pendingGrievances')}
          value={loading ? '—' : dashboard?.pendingGrievances ?? 0}
          icon={Clock}
          color="purple"
        />
        <StatCard
          title={t('inProgressGrievances')}
          value={loading ? '—' : dashboard?.inProgressGrievances ?? 0}
          icon={RefreshCw}
          color="amber"
        />
        <StatCard
          title={t('resolvedGrievances')}
          value={loading ? '—' : dashboard?.resolvedGrievances ?? 0}
          icon={CheckCircle2}
          color="emerald"
        />
      </div>

      {/* Recent Complaints + AI Shortcut */}
      <div className="grid grid-cols-12 gap-6">
        <div className="card col-span-8 overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
            <h3 className="text-base font-bold text-slate-900">{t('recentComplaints')}</h3>
            <Link
              to="/my-grievances"
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary-600 hover:text-primary-700"
            >
              {t('viewAll')}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {loading ? (
            <div className="p-10 text-center text-sm text-slate-400">{t('loading')}</div>
          ) : !dashboard?.recentGrievances?.length ? (
            <div className="p-10 text-center">
              <p className="text-sm text-slate-500">{t('noComplaintsYet')}</p>
              <Link to="/submit-grievance" className="btn-primary mt-4 inline-flex">
                <FilePlus2 className="h-4 w-4" />
                {t('submitFirstComplaint')}
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-6 py-3">{t('grievanceId')}</th>
                    <th className="px-4 py-3">{t('title')}</th>
                    <th className="px-4 py-3">{t('priority')}</th>
                    <th className="px-4 py-3">{t('status')}</th>
                    <th className="px-6 py-3 text-right">{t('actions')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {dashboard.recentGrievances.map((item) => (
                    <tr key={item.id} className="transition hover:bg-slate-50/70">
                      <td className="px-6 py-3.5 font-mono text-xs font-semibold text-primary-700">
                        {item.grievanceCode}
                      </td>
                      <td className="max-w-[220px] truncate px-4 py-3.5 font-medium text-slate-800">
                        {item.title}
                      </td>
                      <td className="px-4 py-3.5">
                        <PriorityBadge priority={item.priority} />
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusBadge status={item.status} />
                      </td>
                      <td className="px-6 py-3.5 text-right">
                        <Link
                          to={`/track-grievance?id=${encodeURIComponent(item.grievanceCode)}`}
                          className="text-xs font-semibold text-primary-600 hover:text-primary-700"
                        >
                          {t('trackBtn')}
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Right Column: Simple Department Stats + Assistant Shortcut */}
        <div className="col-span-4 space-y-6">
          <div className="card p-6">
            <h3 className="text-sm font-bold text-slate-900">{t('complaintStats')}</h3>
            {loading ? (
              <p className="mt-4 text-xs text-slate-400">{t('loading')}</p>
            ) : !dashboard?.departmentStats?.length ? (
              <p className="mt-4 text-xs text-slate-400">{t('noData')}</p>
            ) : (
              <div className="mt-4 space-y-3">
                {dashboard.departmentStats.slice(0, 5).map((item) => {
                  const pct = dashboard.totalGrievances
                    ? Math.round((item.count / dashboard.totalGrievances) * 100)
                    : 0;
                  return (
                    <div key={item.name}>
                      <div className="mb-1 flex items-center justify-between text-xs">
                        <span className="truncate pr-2 font-medium text-slate-700">{item.name}</span>
                        <span className="shrink-0 font-semibold text-primary-700">{item.count}</span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-primary-500 to-accent-500"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="card flex flex-col justify-between bg-gradient-to-br from-white via-accent-50/40 to-primary-50/50 p-6">
            <div>
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-600 to-accent-600 text-white shadow-soft">
                <Sparkles className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-base font-bold text-slate-900">{t('aiShortcutTitle')}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{t('aiShortcutDesc')}</p>
            </div>

            <button
              type="button"
              onClick={openChatbot}
              className="btn-primary mt-5 w-full"
            >
              <Sparkles className="h-4 w-4" />
              {t('openChatbot')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CitizenDashboard() {
  const { t } = useLanguage();
  return (
    <DashboardLayout pageTitle={t('navDashboard')}>
      {({ openChatbot }) => <CitizenDashboardContent openChatbot={openChatbot} />}
    </DashboardLayout>
  );
}
