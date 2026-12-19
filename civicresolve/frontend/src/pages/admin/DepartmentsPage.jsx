import React, { useEffect, useState } from 'react';
import { Building2, Plus, Pencil, X, AlertCircle, CheckCircle2, Mail } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import { useLanguage } from '../../context/LanguageContext';
import { departmentService } from '../../services/departmentService';
import { getErrorMessage } from '../../services/api';

const EMPTY_FORM = {
  name: '',
  code: '',
  description: '',
  contactEmail: '',
  active: true,
};

export default function DepartmentsPage() {
  const { t } = useLanguage();
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [modalError, setModalError] = useState('');

  const loadDepartments = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await departmentService.getAllDepartments();
      setDepartments(data);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load departments.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDepartments();
  }, []);

  const openCreateModal = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setModalError('');
    setModalOpen(true);
  };

  const openEditModal = (dept) => {
    setEditingId(dept.id);
    setForm({
      name: dept.name || '',
      code: dept.code || '',
      description: dept.description || '',
      contactEmail: dept.contactEmail || '',
      active: Boolean(dept.active),
    });
    setModalError('');
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setModalError('');
    try {
      if (editingId) {
        await departmentService.updateDepartment(editingId, form);
      } else {
        await departmentService.createDepartment(form);
      }
      setModalOpen(false);
      await loadDepartments();
    } catch (err) {
      setModalError(getErrorMessage(err, 'Failed to save department.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout pageTitle={t('departmentsTitle')}>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-900">{t('departmentsTitle')}</h2>
            <p className="mt-1 text-sm text-slate-500">{t('departmentsDesc')}</p>
          </div>
          <button type="button" onClick={openCreateModal} className="btn-primary">
            <Plus className="h-4 w-4" />
            {t('addDepartment')}
          </button>
        </div>

        {error && (
          <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {loading ? (
          <div className="card p-12 text-center text-sm text-slate-400">{t('loading')}</div>
        ) : (
          <div className="grid grid-cols-3 gap-5">
            {departments.map((dept) => (
              <div
                key={dept.id}
                className="card flex flex-col justify-between p-6 transition hover:shadow-soft"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-50 to-accent-50 text-primary-600 ring-1 ring-primary-100">
                      <Building2 className="h-5 w-5" />
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                        dept.active
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      <CheckCircle2 className="h-3 w-3" />
                      {dept.active ? t('active') : t('inactive')}
                    </span>
                  </div>

                  <p className="mt-4 font-mono text-[11px] font-semibold text-accent-600">
                    {dept.code}
                  </p>
                  <h3 className="mt-0.5 text-base font-bold text-slate-900">{dept.name}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-500">
                    {dept.description || '—'}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                  <span className="inline-flex items-center gap-1.5 truncate text-xs text-slate-500">
                    <Mail className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                    <span className="truncate">{dept.contactEmail || '—'}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => openEditModal(dept)}
                    className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-primary-50 hover:text-primary-700"
                  >
                    <Pencil className="h-3 w-3" />
                    {t('edit')}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-6 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-3xl bg-white p-7 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">
                {editingId ? t('editDepartment') : t('addDepartment')}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {modalError && (
              <div className="mt-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{modalError}</span>
              </div>
            )}

            <form onSubmit={handleSave} className="mt-5 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  {t('departmentName')}
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                  placeholder="Water Supply Department"
                  className="input-field"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    {t('departmentCode')}
                  </label>
                  <input
                    type="text"
                    required
                    value={form.code}
                    onChange={(e) => setForm((p) => ({ ...p, code: e.target.value.toUpperCase() }))}
                    placeholder="WATER"
                    className="input-field font-mono"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    {t('departmentEmail')}
                  </label>
                  <input
                    type="email"
                    value={form.contactEmail}
                    onChange={(e) => setForm((p) => ({ ...p, contactEmail: e.target.value }))}
                    placeholder="water@civicresolve.gov"
                    className="input-field"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  {t('departmentDescription')}
                </label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                  className="input-field resize-none"
                />
              </div>

              <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={form.active}
                  onChange={(e) => setForm((p) => ({ ...p, active: e.target.checked }))}
                  className="h-4 w-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500"
                />
                {t('active')}
              </label>

              <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="btn-secondary"
                >
                  {t('cancel')}
                </button>
                <button type="submit" disabled={saving} className="btn-primary">
                  {saving ? t('loading') : t('saveDepartment')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
