import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Search,
  Check,
  MapPin,
  Calendar,
  Building2,
  Tag,
  Flag,
  AlertCircle,
  Clock,
  Image as ImageIcon,
} from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import StatusBadge from '../../components/StatusBadge';
import PriorityBadge from '../../components/PriorityBadge';
import { useLanguage } from '../../context/LanguageContext';
import { grievanceService } from '../../services/grievanceService';
import { getErrorMessage } from '../../services/api';

const TIMELINE_STEPS = ['PENDING', 'IN_PROGRESS', 'RESOLVED'];

export default function TrackGrievancePage() {
  const { t, translateStatus } = useLanguage();
  const [searchParams, setSearchParams] = useSearchParams();

  const [queryId, setQueryId] = useState(searchParams.get('id') || '');
  const [myGrievances, setMyGrievances] = useState([]);
  const [tracked, setTracked] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchTrack = async (code) => {
    const clean = code?.trim();
    if (!clean) return;
    setLoading(true);
    setError('');
    try {
      const data = await grievanceService.trackByGrievanceCode(clean);
      setTracked(data);
      setQueryId(data.grievanceCode);
      setSearchParams({ id: data.grievanceCode });
    } catch (err) {
      setTracked(null);
      setError(getErrorMessage(err, 'Grievance not found or you do not have access.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const loadList = async () => {
      try {
        const list = await grievanceService.getMyGrievances();
        setMyGrievances(list);
        const paramId = searchParams.get('id');
        if (paramId) {
          fetchTrack(paramId);
        } else if (list.length > 0) {
          fetchTrack(list[0].grievanceCode);
        }
      } catch {
        // handled silently
      }
    };
    loadList();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchTrack(queryId);
  };

  const activeStepIndex = tracked ? TIMELINE_STEPS.indexOf(tracked.status) : -1;

  return (
    <DashboardLayout pageTitle={t('navTrackGrievance')}>
      <div className="space-y-6">
        {/* Search Bar Card */}
        <div className="card p-6">
          <h2 className="text-lg font-bold text-slate-900">{t('trackTitle')}</h2>
          <p className="mt-1 text-sm text-slate-500">{t('trackDesc')}</p>

          <form onSubmit={handleSearch} className="mt-5 flex items-center gap-3">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={queryId}
                onChange={(e) => setQueryId(e.target.value)}
                placeholder={t('enterGrievanceId')}
                className="input-field pl-10 font-mono"
              />
            </div>
            <button type="submit" disabled={loading} className="btn-primary px-6">
              {loading ? t('loading') : t('trackBtn')}
            </button>
          </form>

          {myGrievances.length > 0 && (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-slate-400">{t('yourComplaints')}:</span>
              {myGrievances.slice(0, 6).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => fetchTrack(item.grievanceCode)}
                  className={`rounded-lg border px-2.5 py-1 font-mono text-xs font-medium transition ${
                    tracked?.grievanceCode === item.grievanceCode
                      ? 'border-primary-500 bg-primary-50 text-primary-700'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-primary-200 hover:text-primary-600'
                  }`}
                >
                  {item.grievanceCode}
                </button>
              ))}
            </div>
          )}
        </div>

        {error && (
          <div className="flex items-center gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {tracked && (
          <div className="space-y-6">
            {/* Visual 5-Step Progress Timeline */}
            <div className="card p-7">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-mono text-xs font-bold text-primary-600">
                    {tracked.grievanceCode}
                  </p>
                  <h3 className="mt-1 text-xl font-bold text-slate-900">{tracked.title}</h3>
                </div>
                <div className="flex items-center gap-2">
                  <PriorityBadge priority={tracked.priority} />
                  <StatusBadge status={tracked.status} />
                </div>
              </div>

              <div className="mt-8">
                <p className="mb-5 text-xs font-semibold uppercase tracking-wide text-slate-400">
                  {t('progressTimeline')}
                </p>

                <div className="relative flex items-start justify-between">
                  {/* Connector line */}
                  <div className="absolute left-12 right-12 top-5 h-1 rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-primary-600 to-accent-600 transition-all duration-500"
                      style={{
                        width: `${Math.max(0, (activeStepIndex / (TIMELINE_STEPS.length - 1)) * 100)}%`,
                      }}
                    />
                  </div>

                  {TIMELINE_STEPS.map((step, index) => {
                    const completed = index < activeStepIndex;
                    const current = index === activeStepIndex;

                    return (
                      <div key={step} className="relative z-10 flex w-1/3 flex-col items-center text-center">
                        <div
                          className={`flex h-10 w-10 items-center justify-center rounded-full border-2 text-xs font-bold transition ${
                            completed
                              ? 'border-primary-600 bg-primary-600 text-white shadow-soft'
                              : current
                              ? 'border-accent-600 bg-white text-accent-700 ring-4 ring-accent-100'
                              : 'border-slate-200 bg-white text-slate-400'
                          }`}
                        >
                          {completed ? <Check className="h-5 w-5" /> : index + 1}
                        </div>
                        <p
                          className={`mt-3 text-xs font-semibold ${
                            completed || current ? 'text-slate-900' : 'text-slate-400'
                          }`}
                        >
                          {translateStatus(step)}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Details & History */}
            <div className="grid grid-cols-12 gap-6">
              <div className="card col-span-7 space-y-5 p-6">
                <h4 className="text-base font-bold text-slate-900">{t('complaintDetails')}</h4>

                <div className="grid grid-cols-2 gap-4 rounded-2xl bg-slate-50 p-4 text-xs">
                  <div className="flex items-start gap-2.5">
                    <Tag className="mt-0.5 h-4 w-4 text-primary-600" />
                    <div>
                      <p className="text-slate-400">{t('category')}</p>
                      <p className="mt-0.5 font-semibold text-slate-800">
                        {tracked.category || '—'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <Building2 className="mt-0.5 h-4 w-4 text-accent-600" />
                    <div>
                      <p className="text-slate-400">{t('department')}</p>
                      <p className="mt-0.5 font-semibold text-slate-800">
                        {tracked.departmentName || t('notAssignedYet')}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <Calendar className="mt-0.5 h-4 w-4 text-primary-600" />
                    <div>
                      <p className="text-slate-400">{t('submittedDate')}</p>
                      <p className="mt-0.5 font-semibold text-slate-800">
                        {tracked.createdAt ? new Date(tracked.createdAt).toLocaleString() : '—'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <Clock className="mt-0.5 h-4 w-4 text-accent-600" />
                    <div>
                      <p className="text-slate-400">{t('latestUpdate')}</p>
                      <p className="mt-0.5 font-semibold text-slate-800">
                        {tracked.updatedAt ? new Date(tracked.updatedAt).toLocaleString() : '—'}
                      </p>
                    </div>
                  </div>

                  <div className="col-span-2 flex items-center gap-2.5 border-t border-slate-200/70 pt-3">
                    <Flag className="h-4 w-4 text-primary-600" />
                    <span className="text-slate-400">{t('priority')}:</span>
                    <PriorityBadge priority={tracked.priority} />
                  </div>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                    {t('complaintDescription')}
                  </p>
                  <p className="mt-1.5 whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
                    {tracked.description}
                  </p>
                </div>

                <div className="flex items-start gap-2 rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 text-sm text-slate-600">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary-600" />
                  <div>
                    <p className="font-semibold text-slate-800">{tracked.location}</p>
                    <p className="text-xs text-slate-500">{tracked.address}</p>
                  </div>
                </div>

                {tracked.imageUrl && (
                  <div>
                    <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-400">
                      <ImageIcon className="h-3.5 w-3.5" />
                      {t('attachedImage')}
                    </p>
                    <img
                      src={tracked.imageUrl}
                      alt="Grievance attachment"
                      className="max-h-72 rounded-2xl border border-slate-200 object-cover"
                    />
                  </div>
                )}
              </div>

              {/* History Log */}
              <div className="card col-span-5 p-6">
                <h4 className="text-base font-bold text-slate-900">{t('statusHistory')}</h4>

                <div className="mt-5 space-y-4">
                  {!tracked.history?.length ? (
                    <p className="text-xs text-slate-400">{t('noRemarks')}</p>
                  ) : (
                    tracked.history.map((entry, idx) => (
                      <div key={entry.id || idx} className="relative flex gap-3 pb-1">
                        <div className="flex flex-col items-center">
                          <span
                            className={`mt-1 h-3 w-3 rounded-full ${
                              idx === 0 ? 'bg-accent-600 ring-4 ring-accent-100' : 'bg-primary-400'
                            }`}
                          />
                          {idx < tracked.history.length - 1 && (
                            <span className="mt-1 h-full w-0.5 bg-slate-200" />
                          )}
                        </div>
                        <div className="flex-1 rounded-xl border border-slate-100 bg-slate-50/70 p-3">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-slate-800">
                              {translateStatus(entry.status)}
                            </span>
                            <span className="text-[10px] text-slate-400">
                              {entry.createdAt ? new Date(entry.createdAt).toLocaleString() : ''}
                            </span>
                          </div>
                          <p className="mt-1 text-xs leading-relaxed text-slate-600">
                            {entry.remarks || t('noRemarks')}
                          </p>
                          {entry.updatedByName && (
                            <p className="mt-1 text-[10px] font-medium text-slate-400">
                              By {entry.updatedByName}
                            </p>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
