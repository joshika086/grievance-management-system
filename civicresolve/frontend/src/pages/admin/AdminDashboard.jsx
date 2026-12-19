import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  Clock,
  RefreshCw,
  CheckCircle2,
  Building2,
  ArrowRight,
  AlertCircle,
  Eye,
} from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import PriorityBadge from '../../components/PriorityBadge';
import GrievanceDetailModal from '../../components/GrievanceDetailModal';
import { useLanguage } from '../../context/LanguageContext';
import { adminService } from '../../services/adminService';
import { departmentService } from '../../services/departmentService';
import { getErrorMessage } from '../../services/api';

export default function AdminDashboard() {
  const { t } = useLanguage();
  const [stats, setStats] = useState(null);
  const [departments, setDepartments] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [dashboardData, deptData] = await Promise.all([
        adminService.getDashboardStats(),
        departmentService.getAllDepartments(),
      ]);
      setStats(dashboardData);
      setDepartments(deptData);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load admin dashboard.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleUpdated = (updated) => {
    setSelected(updated);
    loadData();
  };

  return (
    <DashboardLayout pageTitle={t('adminDashboardTitle')}>
      <div className="space-y-8">
        {/* Header Banner */}
        <div className="flex items-center justify-between rounded-3xl bg-gradient-to-r from-primary-700 via-primary-600 to-accent-700 p-8 text-white shadow-soft">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-blue-100">
              {t('adminPortal')}
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight">{t('adminDashboardTitle')}</h2>
            <p className="mt-2 max-w-2xl text-sm text-blue-100">{t('adminDashboardDesc')}</p>
          </div>
          <div className="flex shrink-0 items-center gap-3">
            <Link
              to="/admin/departments"
              className="inline-flex items-center gap-2 rounded-xl bg-white/15 px-4 py-2.5 text-sm font-semibold text-white ring-1 ring-white/25 transition hover:bg-white/25"
            >
              <Building2 className="h-4 w-4" />
              {t('navDepartments')}
            </Link>
            <Link
              to="/admin/grievances"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-primary-700 shadow-sm transition hover:bg-blue-50"
            >
              {t('navAllGrievances')}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        {error && (
          <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* KPI Cards */}
        <div className="grid grid-cols-4 gap-6">
          <StatCard
            title={t('totalGrievances')}
            value={loading ? '—' : stats?.totalGrievances ?? 0}
            icon={FileText}
            color="blue"
          />
          <StatCard
            title={t('pendingGrievances')}
            value={loading ? '—' : stats?.pendingGrievances ?? 0}
            icon={Clock}
            color="purple"
          />
          <StatCard
            title={t('inProgressGrievances')}
            value={loading ? '—' : stats?.inProgressGrievances ?? 0}
            icon={RefreshCw}
            color="amber"
          />
          <StatCard
            title={t('resolvedGrievances')}
            value={loading ? '—' : stats?.resolvedGrievances ?? 0}
            icon={CheckCircle2}
            color="emerald"
          />
        </div>

        {/* Department Breakdown */}
        <div className="card p-6">
          <h3 className="text-sm font-bold text-slate-900">{t('complaintStats')}</h3>
          {loading ? (
            <p className="mt-4 text-xs text-slate-400">{t('loading')}</p>
          ) : !stats?.departmentStats?.length ? (
            <p className="mt-4 text-xs text-slate-400">{t('noData')}</p>
          ) : (
            <div className="mt-4 grid grid-cols-3 gap-x-8 gap-y-4">
              {stats.departmentStats.map((item) => {
                const pct = stats.totalGrievances
                  ? Math.round((item.count / stats.totalGrievances) * 100)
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

        {/* Recent Grievances Table */}
        <div className="card overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
            <h3 className="text-base font-bold text-slate-900">{t('recentComplaints')}</h3>
            <Link
              to="/admin/grievances"
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary-600 hover:text-primary-700"
            >
              {t('viewAll')}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {loading ? (
            <div className="p-10 text-center text-sm text-slate-400">{t('loading')}</div>
          ) : !stats?.recentGrievances?.length ? (
            <div className="p-10 text-center text-sm text-slate-500">{t('noData')}</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-6 py-3">{t('grievanceId')}</th>
                    <th className="px-4 py-3">{t('title')}</th>
                    <th className="px-4 py-3">{t('citizen')}</th>
                    <th className="px-4 py-3">{t('category')}</th>
                    <th className="px-4 py-3">{t('department')}</th>
                    <th className="px-4 py-3">{t('priority')}</th>
                    <th className="px-4 py-3">{t('status')}</th>
                    <th className="px-6 py-3 text-right">{t('actions')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {stats.recentGrievances.map((item) => (
                    <tr key={item.id} className="transition hover:bg-slate-50/70">
                      <td className="px-6 py-3.5 font-mono text-xs font-semibold text-primary-700">
                        {item.grievanceCode}
                      </td>
                      <td className="max-w-[200px] truncate px-4 py-3.5 font-medium text-slate-800">
                        {item.title}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-600">{item.citizenName}</td>
                      <td className="px-4 py-3.5 text-xs text-slate-600">
                        {item.suggestedCategory || item.category || '—'}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-600">
                        {item.departmentName || t('notAssignedYet')}
                      </td>
                      <td className="px-4 py-3.5">
                        <PriorityBadge priority={item.priority} />
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusBadge status={item.status} />
                      </td>
                      <td className="px-6 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => setSelected(item)}
                          className="inline-flex items-center gap-1 rounded-lg bg-primary-50 px-3 py-1.5 text-xs font-semibold text-primary-700 transition hover:bg-primary-100"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          {t('view')}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {selected && (
        <GrievanceDetailModal
          grievance={selected}
          departments={departments}
          onClose={() => setSelected(null)}
          onUpdated={handleUpdated}
        />
      )}
    </DashboardLayout>
  );
}
