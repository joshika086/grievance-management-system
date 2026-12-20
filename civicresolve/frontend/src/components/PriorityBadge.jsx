import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { normalizePriority } from '../services/storage';

const PRIORITY_STYLES = {
  HIGH: 'bg-red-50 text-red-700 border-red-200',
  MEDIUM: 'bg-orange-50 text-orange-700 border-orange-200',
  LOW: 'bg-emerald-50 text-emerald-700 border-emerald-200',
};

const PRIORITY_DOTS = {
  HIGH: 'bg-red-600',
  MEDIUM: 'bg-orange-500',
  LOW: 'bg-emerald-600',
};

export default function PriorityBadge({ priority }) {
  const { translatePriority } = useLanguage();
  const normalized = normalizePriority(priority);
  const style = PRIORITY_STYLES[normalized];
  const dot = PRIORITY_DOTS[normalized];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${style}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />
      {translatePriority(normalized)}
    </span>
  );
}
