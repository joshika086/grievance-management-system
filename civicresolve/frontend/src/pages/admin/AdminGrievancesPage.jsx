import React, { useEffect, useState } from 'react';
import { Search, Eye, RefreshCw, AlertCircle } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import StatusBadge from '../../components/StatusBadge';
import PriorityBadge from '../../components/PriorityBadge';
import GrievanceDetailModal from '../../components/GrievanceDetailModal';
import { useLanguage } from '../../context/LanguageContext';
import { adminService } from '../../services/adminService';
import { departmentService } from '../../services/departmentService';
import { getErrorMessage } from '../../services/api';

export default function AdminGrievancesPage() {
  const { t } = useLanguage();
  const [grievances, setGrievances] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [search, setSearch] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadGrievances = async (
    searchQuery = search,
    status = statusFilter,
    departmentId = departmentFilter
  ) => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (searchQuery.trim()) params.search = searchQuery.trim();
      if (status !== 'ALL') params.status = status;
      if (departmentId !== 'ALL') params.departmentId = departmentId;

      const [list, depts] = await Promise.all([
        adminService.getAllGrievances(params),
        departmentService.getAllDepartments(),
      ]);
      setGrievances(list);
      setDepartments(depts);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load grievances.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadGrievances('', 'ALL', 'ALL');
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    loadGrievances(search, statusFilter, departmentFilter);
  };

  const handleStatusChange = (e) => {
    const next = e.target.value;
    setStatusFilter(next);
    loadGrievances(search, next, departmentFilter);
  };

  const handleDepartmentChange = (e) => {
    const next = e.target.value;
    setDepartmentFilter(next);
    loadGrievances(search, statusFilter, next);
  };

  const handleUpdated = (updated) => {
    setSelected(updated);
    setGrievances((prev) => prev.map((g) => (g.id === updated.id ? updated : g)));
  };

  return (
    <DashboardLayout pageTitle={t('navAllGrievances')}>
      <div className="space-y-6">
        {/* Controls */}
        <div className="card flex items-center justify-between gap-4 p-4">
          <form onSubmit={handleSearchSubmit} className="flex flex-1 items-center gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t('searchPlaceholder')}
                className="input-field pl-10"
              />
            </div>

            <button type="submit" className="btn-primary">
              {t('search')}
            </button>
          </form>

          <div className="flex items-center gap-3">
            <select
              value={departmentFilter}
              onChange={handleDepartmentChange}
              aria-label={t('department')}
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
              onChange={handleStatusChange}
              aria-label={t('filterByStatus')}
              className="input-field w-40"
            >
              <option value="ALL">{t('allStatuses')}</option>
              <option value="PENDING">{t('statusPending')}</option>
              <option value="IN_PROGRESS">{t('statusInProgress')}</option>
              <option value="RESOLVED">{t('statusResolved')}</option>
            </select>

            <button
              type="button"
              onClick={() => loadGrievances(search, statusFilter, departmentFilter)}
              className="btn-secondary"
            >
              <RefreshCw className="h-4 w-4" />
              {t('refresh')}
            </button>
          </div>
        </div>

        {error && (
          <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Table */}
        <div className="card overflow-hidden">
          {loading ? (
            <div className="p-12 text-center text-sm text-slate-400">{t('loading')}</div>
          ) : grievances.length === 0 ? (
            <div className="p-12 text-center text-sm text-slate-500">{t('noData')}</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-6 py-3.5">{t('grievanceId')}</th>
                    <th className="px-4 py-3.5">{t('title')}</th>
                    <th className="px-4 py-3.5">{t('citizen')}</th>
                    <th className="px-4 py-3.5">{t('aiSuggestedCategory')}</th>
                    <th className="px-4 py-3.5">{t('department')}</th>
                    <th className="px-4 py-3.5">{t('priority')}</th>
                    <th className="px-4 py-3.5">{t('status')}</th>
                    <th className="px-6 py-3.5 text-right">{t('actions')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {grievances.map((item) => (
                    <tr key={item.id} className="transition hover:bg-slate-50/70">
                      <td className="px-6 py-4 font-mono text-xs font-semibold text-primary-700">
                        {item.grievanceCode}
                      </td>
                      <td className="max-w-[210px] truncate px-4 py-4 font-medium text-slate-800">
                        {item.title}
                      </td>
                      <td className="px-4 py-4">
                        <p className="text-xs font-medium text-slate-800">{item.citizenName}</p>
                        <p className="text-[11px] text-slate-400">{item.citizenEmail}</p>
                      </td>
                      <td className="px-4 py-4 text-xs text-slate-600">
                        {item.suggestedCategory || item.category || '—'}
                      </td>
                      <td className="px-4 py-4 text-xs text-slate-600">
                        {item.departmentName || (
                          <span className="italic text-slate-400">{t('notAssignedYet')}</span>
                        )}
                      </td>
                      <td className="px-4 py-4">
                        <PriorityBadge priority={item.priority} />
                      </td>
                      <td className="px-4 py-4">
                        <StatusBadge status={item.status} />
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => setSelected(item)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-primary-50 px-3 py-1.5 text-xs font-semibold text-primary-700 transition hover:bg-primary-100"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          {t('manageGrievance')}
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
