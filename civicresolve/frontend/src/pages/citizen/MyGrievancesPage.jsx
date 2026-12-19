import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FilePlus2, SearchCheck, AlertCircle, Search } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import StatusBadge from '../../components/StatusBadge';
import PriorityBadge from '../../components/PriorityBadge';
import { useLanguage } from '../../context/LanguageContext';
import { grievanceService } from '../../services/grievanceService';
import { departmentService } from '../../services/departmentService';
import { getErrorMessage } from '../../services/api';

export default function MyGrievancesPage() {
  const { t } = useLanguage();
  const [grievances, setGrievances] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [search, setSearch] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [data, depts] = await Promise.all([
          grievanceService.getMyGrievances(),
          departmentService.getActiveDepartments(),
        ]);
        setGrievances(data);
        setDepartments(depts);
      } catch (err) {
        setError(getErrorMessage(err, 'Failed to load your grievances.'));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const filtered = grievances.filter((g) => {
    const matchesStatus = statusFilter === 'ALL' || g.status === statusFilter;
    const matchesDept =
      departmentFilter === 'ALL' || String(g.departmentId) === String(departmentFilter);
    const q = search.trim().toLowerCase();
    const matchesQuery =
      !q ||
      g.grievanceCode?.toLowerCase().includes(q) ||
      g.title?.toLowerCase().includes(q) ||
      g.category?.toLowerCase().includes(q) ||
      g.departmentName?.toLowerCase().includes(q);
    return matchesStatus && matchesDept && matchesQuery;
  });

  return (
    <DashboardLayout pageTitle={t('navMyGrievances')}>
      <div className="space-y-6">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="relative w-72">
              <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t('searchPlaceholder')}
                className="input-field pl-10"
              />
            </div>

            <select
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
              className="input-field w-52"
            >
              <option value="ALL">{t('allDepartments')}</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="input-field w-40"
            >
              <option value="ALL">{t('allStatuses')}</option>
              <option value="PENDING">{t('statusPending')}</option>
              <option value="IN_PROGRESS">{t('statusInProgress')}</option>
              <option value="RESOLVED">{t('statusResolved')}</option>
            </select>
          </div>

          <Link to="/submit-grievance" className="btn-primary">
            <FilePlus2 className="h-4 w-4" />
            {t('navSubmitGrievance')}
          </Link>
        </div>

        {error && (
          <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="card overflow-hidden">
          {loading ? (
            <div className="p-12 text-center text-sm text-slate-400">{t('loading')}</div>
          ) : filtered.length === 0 ? (
            <div className="p-12 text-center text-sm text-slate-500">{t('noData')}</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-6 py-3.5">{t('grievanceId')}</th>
                    <th className="px-4 py-3.5">{t('title')}</th>
                    <th className="px-4 py-3.5">{t('category')}</th>
                    <th className="px-4 py-3.5">{t('department')}</th>
                    <th className="px-4 py-3.5">{t('priority')}</th>
                    <th className="px-4 py-3.5">{t('status')}</th>
                    <th className="px-4 py-3.5">{t('submittedDate')}</th>
                    <th className="px-6 py-3.5 text-right">{t('actions')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((item) => (
                    <tr key={item.id} className="transition hover:bg-slate-50/70">
                      <td className="px-6 py-4 font-mono text-xs font-semibold text-primary-700">
                        {item.grievanceCode}
                      </td>
                      <td className="max-w-[220px] truncate px-4 py-4 font-medium text-slate-800">
                        {item.title}
                      </td>
                      <td className="px-4 py-4 text-xs text-slate-600">{item.category || '—'}</td>
                      <td className="px-4 py-4 text-xs text-slate-600">
                        {item.departmentName || t('notAssignedYet')}
                      </td>
                      <td className="px-4 py-4">
                        <PriorityBadge priority={item.priority} />
                      </td>
                      <td className="px-4 py-4">
                        <StatusBadge status={item.status} />
                      </td>
                      <td className="px-4 py-4 text-xs text-slate-500">
                        {item.createdAt ? new Date(item.createdAt).toLocaleDateString() : '—'}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Link
                          to={`/track-grievance?id=${encodeURIComponent(item.grievanceCode)}`}
                          className="inline-flex items-center gap-1 rounded-lg bg-primary-50 px-3 py-1.5 text-xs font-semibold text-primary-700 transition hover:bg-primary-100"
                        >
                          <SearchCheck className="h-3.5 w-3.5" />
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
      </div>
    </DashboardLayout>
  );
}
