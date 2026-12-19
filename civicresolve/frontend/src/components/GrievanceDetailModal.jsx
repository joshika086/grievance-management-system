import React, { useEffect, useState } from 'react';
import {
  X,
  User,
  Mail,
  Phone,
  Sparkles,
  MapPin,
  Save,
  AlertCircle,
  CheckCircle2,
  Image as ImageIcon,
} from 'lucide-react';
import StatusBadge from './StatusBadge';
import PriorityBadge from './PriorityBadge';
import { useLanguage } from '../context/LanguageContext';
import { adminService } from '../services/adminService';
import { getErrorMessage } from '../services/api';

const STATUSES = ['PENDING', 'IN_PROGRESS', 'RESOLVED'];

export default function GrievanceDetailModal({ grievance, departments, onClose, onUpdated }) {
  const { t, translateStatus } = useLanguage();
  const [departmentId, setDepartmentId] = useState(
    grievance?.departmentId ? String(grievance.departmentId) : ''
  );
  const [status, setStatus] = useState(grievance?.status || 'PENDING');
  const [remarks, setRemarks] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (grievance) {
      setDepartmentId(grievance.departmentId ? String(grievance.departmentId) : '');
      setStatus(grievance.status);
      setRemarks('');
      setError('');
      setSuccess('');
    }
  }, [grievance]);

  if (!grievance) return null;

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');

    try {
      const updated = await adminService.updateGrievance(grievance.id, {
        departmentId: departmentId ? Number(departmentId) : null,
        status,
        remarks: remarks.trim() || null,
      });
      setSuccess(t('updatedSuccess'));
      onUpdated(updated);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to update grievance.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-6 backdrop-blur-sm">
      <div className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-7 py-5">
          <div>
            <p className="font-mono text-xs font-bold text-primary-600">
              {grievance.grievanceCode}
            </p>
            <h3 className="mt-0.5 text-lg font-bold text-slate-900">{grievance.title}</h3>
          </div>
          <div className="flex items-center gap-3">
            <PriorityBadge priority={grievance.priority} />
            <StatusBadge status={grievance.status} />
            <button
              type="button"
              onClick={onClose}
              aria-label={t('close')}
              className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="grid flex-1 grid-cols-12 gap-6 overflow-y-auto p-7">
          {/* Left: Details & AI Recommendation */}
          <div className="col-span-7 space-y-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                {t('complaintDescription')}
              </p>
              <p className="mt-1.5 whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
                {grievance.description}
              </p>
            </div>

            <div className="flex items-start gap-2.5 rounded-2xl border border-slate-100 bg-slate-50 p-4 text-sm">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary-600" />
              <div>
                <p className="font-semibold text-slate-800">{grievance.location}</p>
                <p className="text-xs text-slate-500">{grievance.address}</p>
              </div>
            </div>

            {/* Citizen Info */}
            <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-400">
                {t('citizenInfo')}
              </p>
              <div className="grid grid-cols-3 gap-3 text-xs">
                <div className="flex items-center gap-2 text-slate-700">
                  <User className="h-4 w-4 text-primary-500" />
                  <span className="truncate font-semibold">{grievance.citizenName}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-600">
                  <Mail className="h-4 w-4 text-primary-500" />
                  <span className="truncate">{grievance.citizenEmail}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-600">
                  <Phone className="h-4 w-4 text-primary-500" />
                  <span className="truncate">{grievance.citizenMobile || '—'}</span>
                </div>
              </div>
            </div>

            {/* AI Metadata */}
            <div className="rounded-2xl border border-accent-100 bg-gradient-to-br from-accent-50/50 to-primary-50/40 p-4">
              <div className="flex items-center gap-2 text-xs font-bold text-accent-700">
                <Sparkles className="h-4 w-4" />
                {t('aiRecommendations')}
              </div>
              <div className="mt-3 grid grid-cols-2 gap-3 text-xs">
                <div>
                  <p className="text-slate-400">{t('aiSuggestedCategory')}</p>
                  <p className="mt-0.5 font-semibold text-slate-900">
                    {grievance.suggestedCategory || grievance.category || '—'}
                  </p>
                </div>
                <div>
                  <p className="text-slate-400">{t('aiRecommendedDept')}</p>
                  <p className="mt-0.5 font-semibold text-primary-700">
                    {grievance.suggestedDepartment || grievance.departmentName || '—'}
                  </p>
                </div>
              </div>
              {grievance.classificationReason && (
                <p className="mt-2.5 border-t border-accent-100/80 pt-2 text-xs text-slate-600">
                  {grievance.classificationReason}
                </p>
              )}
            </div>

            {grievance.imageUrl && (
              <div>
                <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-400">
                  <ImageIcon className="h-3.5 w-3.5" />
                  {t('attachedImage')}
                </p>
                <img
                  src={grievance.imageUrl}
                  alt="Complaint evidence"
                  className="max-h-56 rounded-2xl border border-slate-200 object-cover"
                />
              </div>
            )}
          </div>

          {/* Right: Action Form & History */}
          <div className="col-span-5 space-y-5">
            <form
              onSubmit={handleSave}
              className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-5"
            >
              <h4 className="text-sm font-bold text-slate-900">{t('manageGrievance')}</h4>

              {error && (
                <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {success && (
                <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-700">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{success}</span>
                </div>
              )}

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  {t('assignDepartment')}
                </label>
                <select
                  value={departmentId}
                  onChange={(e) => setDepartmentId(e.target.value)}
                  className="input-field"
                >
                  <option value="">{t('selectDepartment')}</option>
                  {departments.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  {t('updateStatus')}
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="input-field"
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {translateStatus(s)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  {t('adminRemarks')}
                </label>
                <textarea
                  rows={3}
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  placeholder={t('adminRemarksPlaceholder')}
                  className="input-field resize-none"
                />
              </div>

              <button type="submit" disabled={saving} className="btn-primary w-full">
                <Save className="h-4 w-4" />
                {saving ? t('updating') : t('saveChanges')}
              </button>
            </form>

            {/* Recent History */}
            <div className="rounded-2xl border border-slate-100 bg-white p-4">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-400">
                {t('statusHistory')}
              </p>
              <div className="max-h-48 space-y-2.5 overflow-y-auto">
                {grievance.history?.map((h, idx) => (
                  <div key={h.id || idx} className="rounded-xl bg-slate-50 p-2.5 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-slate-800">
                        {translateStatus(h.status)}
                      </span>
                      <span className="text-[10px] text-slate-400">
                        {h.createdAt ? new Date(h.createdAt).toLocaleString() : ''}
                      </span>
                    </div>
                    {h.remarks && <p className="mt-1 text-slate-600">{h.remarks}</p>}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
