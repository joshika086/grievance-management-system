import React from 'react';
import { useLanguage } from '../context/LanguageContext';

const STATUS_STYLES = {
  PENDING: 'bg-purple-50 text-purple-700 border-purple-200',
  IN_PROGRESS: 'bg-amber-50 text-amber-700 border-amber-200',
  RESOLVED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
};

const DOT_STYLES = {
  PENDING: 'bg-purple-600',
  IN_PROGRESS: 'bg-amber-500',
  RESOLVED: 'bg-emerald-500',
};

export default function StatusBadge({ status }) {
  const { translateStatus } = useLanguage();
  const style = STATUS_STYLES[status] || STATUS_STYLES.PENDING;
  const dot = DOT_STYLES[status] || DOT_STYLES.PENDING;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${style}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />
      {translateStatus(status)}
    </span>
  );
}
