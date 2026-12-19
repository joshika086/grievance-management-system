import React from 'react';
import { useLanguage } from '../context/LanguageContext';

const PRIORITY_STYLES = {
  LOW: 'bg-slate-100 text-slate-600',
  MEDIUM: 'bg-sky-50 text-sky-700',
  HIGH: 'bg-orange-50 text-orange-700',
  CRITICAL: 'bg-rose-50 text-rose-700',
};

export default function PriorityBadge({ priority }) {
  const { translatePriority } = useLanguage();
  const style = PRIORITY_STYLES[priority] || PRIORITY_STYLES.MEDIUM;

  return (
    <span className={`inline-flex items-center rounded-lg px-2.5 py-1 text-xs font-semibold ${style}`}>
      {translatePriority(priority)}
    </span>
  );
}
