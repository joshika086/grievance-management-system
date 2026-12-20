import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  Upload,
  X,
  CheckCircle2,
  AlertCircle,
  Send,
  SearchCheck,
  FilePlus2,
} from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { aiService } from '../../services/aiService';
import { departmentService } from '../../services/departmentService';
import { grievanceService } from '../../services/grievanceService';
import PriorityBadge from '../../components/PriorityBadge';
import { getErrorMessage } from '../../services/api';

const PRIORITIES = ['HIGH', 'MEDIUM', 'LOW'];

export default function SubmitGrievancePage() {
  const { user } = useAuth();
  const { language, t, translatePriority } = useLanguage();

  const [departments, setDepartments] = useState([]);
  const [form, setForm] = useState({
    title: '',
    description: '',
    citizenName: user?.fullName || '',
    citizenEmail: user?.email || '',
    citizenMobile: user?.mobileNumber || '',
    location: '',
    address: '',
    category: '',
    departmentId: '',
    priority: 'MEDIUM',
  });
  const [suggestion, setSuggestion] = useState(null);
  const [manualDepartmentOverride, setManualDepartmentOverride] = useState(false);
  const [manualPriorityOverride, setManualPriorityOverride] = useState(false);
  const [checkingRules, setCheckingRules] = useState(false);
  const [ruleError, setRuleError] = useState('');

  const [imageDataUrl, setImageDataUrl] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submittedGrievance, setSubmittedGrievance] = useState(null);

  useEffect(() => {
    const fetchDepartments = async () => {
      const data = await departmentService.getActiveDepartments();
      setDepartments(data);
    };
    fetchDepartments();
  }, []);

  // Automatically detect priority and suggest department as the user types title/description
  useEffect(() => {
    if (!departments.length) return;
    const text = `${form.title} ${form.description}`.trim();
    if (text.length < 6) {
      setSuggestion(null);
      if (!manualPriorityOverride) {
        setForm((prev) => ({ ...prev, priority: 'MEDIUM' }));
      }
      return;
    }

    const timer = setTimeout(async () => {
      const result = await aiService.classifyGrievance({
        title: form.title,
        description: form.description,
        language,
      });
      setSuggestion(result);
      setForm((prev) => ({
        ...prev,
        category: !manualDepartmentOverride && result.matched ? result.category || prev.category : prev.category,
        departmentId:
          !manualDepartmentOverride && result.matched && result.departmentId
            ? String(result.departmentId)
            : prev.departmentId,
        priority:
          !manualPriorityOverride && PRIORITIES.includes(result.priority)
            ? result.priority
            : prev.priority,
      }));
    }, 350);

    return () => clearTimeout(timer);
  }, [form.title, form.description, departments, language, manualDepartmentOverride, manualPriorityOverride]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'departmentId') {
      setManualDepartmentOverride(true);
    }
    if (name === 'priority') {
      setManualPriorityOverride(true);
    }
    setForm((prev) => ({ ...prev, [name]: value }));
    setSubmitError('');
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1024 * 1024) {
      setSubmitError('Image size must be less than 1 MB for browser localStorage persistence.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setImageDataUrl(typeof reader.result === 'string' ? reader.result : '');
      setSubmitError('');
    };
    reader.readAsDataURL(file);
  };

  const removeImage = () => {
    setImageDataUrl('');
  };

  const handleRunClassifier = async () => {
    if (!form.description.trim() && !form.title.trim()) {
      setRuleError('Please enter a complaint title or description first.');
      return;
    }
    setCheckingRules(true);
    setRuleError('');
    setManualDepartmentOverride(false);
    setManualPriorityOverride(false);

    try {
      const result = await aiService.classifyGrievance({
        title: form.title,
        description: form.description,
        language,
      });
      setSuggestion(result);
      setForm((prev) => ({
        ...prev,
        category: result.matched ? result.category || prev.category : prev.category,
        departmentId:
          result.matched && result.departmentId ? String(result.departmentId) : prev.departmentId,
        priority: PRIORITIES.includes(result.priority) ? result.priority : 'MEDIUM',
      }));
    } catch (err) {
      setRuleError(getErrorMessage(err, 'Could not run department classification.'));
    } finally {
      setCheckingRules(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError('');

    try {
      const created = await grievanceService.submitGrievance({
        title: form.title,
        description: form.description,
        citizenName: form.citizenName,
        citizenEmail: form.citizenEmail,
        citizenMobile: form.citizenMobile,
        location: form.location,
        address: form.address || form.location,
        category: form.category,
        departmentId: form.departmentId,
        priority: form.priority,
        suggestedCategory: suggestion?.matched ? suggestion.category : '',
        suggestedDepartment: suggestion?.matched ? suggestion.departmentName : '',
        suggestedPriority: suggestion?.matched ? suggestion.priority : '',
        classificationReason: suggestion?.reasoning || '',
        imageUrl: imageDataUrl,
      });
      setSubmittedGrievance(created);
    } catch (err) {
      setSubmitError(getErrorMessage(err, 'Failed to submit complaint. Please try again.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setForm({
      title: '',
      description: '',
      citizenName: user?.fullName || '',
      citizenEmail: user?.email || '',
      citizenMobile: user?.mobileNumber || '',
      location: '',
      address: '',
      category: '',
      departmentId: '',
      priority: 'MEDIUM',
    });
    setSuggestion(null);
    setManualDepartmentOverride(false);
    setManualPriorityOverride(false);
    setRuleError('');
    setSubmitError('');
    setImageDataUrl('');
    setSubmittedGrievance(null);
  };

  return (
    <DashboardLayout pageTitle={t('navSubmitGrievance')}>
      {submittedGrievance ? (
        <div className="mx-auto max-w-2xl">
          <div className="card p-10 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200">
              <CheckCircle2 className="h-9 w-9" />
            </div>
            <h2 className="mt-5 text-2xl font-bold text-slate-900">
              {t('grievanceSubmittedTitle')}
            </h2>
            <p className="mt-2 text-sm text-slate-500">{t('grievanceSubmittedDesc')}</p>

            <div className="mt-6 rounded-2xl border border-primary-100 bg-primary-50/50 p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-primary-600">
                {t('grievanceId')}
              </p>
              <p className="mt-1 font-mono text-2xl font-bold text-primary-800">
                {submittedGrievance.grievanceCode}
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-3 text-xs text-slate-600">
                <span className="rounded-lg bg-white px-3 py-1.5 shadow-sm">
                  <strong>{t('category')}:</strong> {submittedGrievance.category || '—'}
                </span>
                <span className="rounded-lg bg-white px-3 py-1.5 shadow-sm">
                  <strong>{t('department')}:</strong>{' '}
                  {submittedGrievance.departmentName || t('notAssignedYet')}
                </span>
                <span className="inline-flex items-center gap-2 rounded-lg bg-white px-3 py-1.5 shadow-sm">
                  <strong>{t('priority')}:</strong>{' '}
                  <PriorityBadge priority={submittedGrievance.priority} />
                </span>
              </div>
            </div>

            <div className="mt-8 flex items-center justify-center gap-3">
              <Link
                to={`/track-grievance?id=${encodeURIComponent(submittedGrievance.grievanceCode)}`}
                className="btn-primary"
              >
                <SearchCheck className="h-4 w-4" />
                {t('trackThisGrievance')}
              </Link>
              <button type="button" onClick={handleReset} className="btn-secondary">
                <FilePlus2 className="h-4 w-4" />
                {t('submitAnother')}
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-12 gap-6">
          {/* Main Form */}
          <form onSubmit={handleSubmit} className="card col-span-8 space-y-5 p-7">
            <div>
              <h2 className="text-xl font-bold text-slate-900">{t('submitGrievanceTitle')}</h2>
              <p className="mt-1 text-sm text-slate-500">{t('submitGrievanceDesc')}</p>
            </div>

            {submitError && (
              <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-700">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{submitError}</span>
              </div>
            )}

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                {t('complaintTitle')} <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                name="title"
                required
                value={form.title}
                onChange={handleChange}
                placeholder={t('complaintTitlePlaceholder')}
                className="input-field"
              />
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label className="block text-sm font-medium text-slate-700">
                  {t('complaintDescription')} <span className="text-rose-500">*</span>
                </label>
                <button
                  type="button"
                  onClick={handleRunClassifier}
                  disabled={checkingRules}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-primary-600 to-accent-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:from-primary-700 hover:to-accent-700 disabled:opacity-60"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  {checkingRules ? t('analyzing') : t('analyzeWithAi')}
                </button>
              </div>
              <textarea
                name="description"
                required
                rows={4}
                value={form.description}
                onChange={handleChange}
                placeholder={t('complaintDescriptionPlaceholder')}
                className="input-field resize-none"
              />
            </div>

            {/* Citizen Details */}
            <div className="grid grid-cols-3 gap-4 rounded-2xl border border-slate-100 bg-slate-50/70 p-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  {t('fullName')} <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  name="citizenName"
                  required
                  value={form.citizenName}
                  onChange={handleChange}
                  placeholder="Arun Kumar"
                  className="input-field"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  {t('email')} <span className="text-rose-500">*</span>
                </label>
                <input
                  type="email"
                  name="citizenEmail"
                  required
                  value={form.citizenEmail}
                  onChange={handleChange}
                  placeholder="citizen@example.com"
                  className="input-field"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  {t('mobileNumber')} <span className="text-rose-500">*</span>
                </label>
                <input
                  type="tel"
                  name="citizenMobile"
                  required
                  pattern="[0-9]{10}"
                  title="Enter a valid 10-digit mobile number"
                  value={form.citizenMobile}
                  onChange={handleChange}
                  placeholder="9876543210"
                  className="input-field"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  {t('location')} <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  name="location"
                  required
                  value={form.location}
                  onChange={handleChange}
                  placeholder={t('locationPlaceholder')}
                  className="input-field"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  {t('category')}
                </label>
                <input
                  type="text"
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  placeholder={t('categoryPlaceholder')}
                  className="input-field"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                {t('address')}{' '}
                <span className="text-xs font-normal text-slate-400">({t('optional')})</span>
              </label>
              <textarea
                name="address"
                rows={2}
                value={form.address}
                onChange={handleChange}
                placeholder={t('addressPlaceholder')}
                className="input-field resize-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  {t('department')} <span className="text-rose-500">*</span>
                </label>
                <select
                  name="departmentId"
                  required
                  value={form.departmentId}
                  onChange={handleChange}
                  className="input-field"
                >
                  <option value="">{t('selectDepartment')}</option>
                  {departments.map((dept) => (
                    <option key={dept.id} value={dept.id}>
                      {dept.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  {t('priority')}
                </label>
                <select
                  name="priority"
                  value={form.priority}
                  onChange={handleChange}
                  className="input-field"
                >
                  {PRIORITIES.map((p) => (
                    <option key={p} value={p}>
                      {translatePriority(p)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Optional Image Upload */}
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                {t('uploadImage')}{' '}
                <span className="text-xs font-normal text-slate-400">({t('optional')})</span>
              </label>

              {!imageDataUrl ? (
                <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/70 px-6 py-6 text-center transition hover:border-primary-300 hover:bg-primary-50/30">
                  <Upload className="h-6 w-6 text-slate-400" />
                  <p className="mt-2 text-xs font-medium text-slate-700">{t('uploadImage')}</p>
                  <p className="mt-0.5 text-[11px] text-slate-400">{t('uploadHint')}</p>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handleImageChange}
                    className="hidden"
                  />
                </label>
              ) : (
                <div className="relative inline-block overflow-hidden rounded-2xl border border-slate-200">
                  <img
                    src={imageDataUrl}
                    alt="Complaint evidence preview"
                    className="h-40 w-64 object-cover"
                  />
                  <button
                    type="button"
                    onClick={removeImage}
                    aria-label={t('removeImage')}
                    className="absolute right-2 top-2 rounded-full bg-slate-900/75 p-1.5 text-white transition hover:bg-rose-600"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>

            <div className="flex justify-end border-t border-slate-100 pt-5">
              <button type="submit" disabled={submitting} className="btn-primary px-7 py-3">
                <Send className="h-4 w-4" />
                {submitting ? t('submitting') : t('submitComplaintBtn')}
              </button>
            </div>
          </form>

          {/* Rule-Based Department Classification Panel */}
          <div className="col-span-4 space-y-5">
            <div className="card bg-gradient-to-br from-white via-primary-50/30 to-accent-50/40 p-6">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary-600 to-accent-600 text-white">
                  <Sparkles className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">{t('aiRecommendations')}</h3>
                  <p className="text-xs text-slate-500">Keyword rule-based matching</p>
                </div>
              </div>

              <p className="mt-4 text-xs leading-relaxed text-slate-600">{t('aiReviewHint')}</p>

              {ruleError && (
                <div className="mt-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{ruleError}</span>
                </div>
              )}

              {suggestion?.matched ? (
                <div className="mt-5 space-y-3 rounded-2xl border border-primary-100 bg-white p-4 shadow-sm">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                      {t('category')}
                    </p>
                    <p className="mt-0.5 text-sm font-bold text-slate-900">{suggestion.category}</p>
                  </div>

                  <div className="border-t border-slate-100 pt-3">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                      {t('department')}
                    </p>
                    <p className="mt-0.5 text-sm font-bold text-primary-700">
                      {suggestion.departmentName}
                    </p>
                  </div>

                  <div className="border-t border-slate-100 pt-3">
                    <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                      {t('priority')}
                    </p>
                    <PriorityBadge priority={suggestion.priority} />
                  </div>

                  {suggestion.reasoning && (
                    <div className="border-t border-slate-100 pt-3">
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                        {t('aiReasoning')}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600">
                        {suggestion.reasoning}
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="mt-5 rounded-2xl border border-dashed border-slate-200 bg-white/70 p-5 text-left text-xs text-slate-500">
                  <p className="font-semibold text-slate-700">Example keyword rules:</p>
                  <ul className="mt-2 space-y-1.5">
                    <li>• Water leakage → Water Department</li>
                    <li>• Road damage / pothole → Road and Transport Department</li>
                    <li>• Garbage collection → Sanitation Department</li>
                    <li>• Streetlight failure → Electricity Department</li>
                    <li>• Drainage / sewage → Drainage Department</li>
                  </ul>
                </div>
              )}

              <button
                type="button"
                onClick={handleRunClassifier}
                disabled={checkingRules}
                className="btn-secondary mt-5 w-full"
              >
                <Sparkles className="h-4 w-4 text-accent-600" />
                {checkingRules ? t('analyzing') : t('analyzeWithAi')}
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
