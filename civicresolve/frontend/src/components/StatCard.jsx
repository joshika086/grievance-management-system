import React from 'react';

const COLOR_MAP = {
  blue: 'bg-primary-50 text-primary-600 ring-primary-100',
  purple: 'bg-accent-50 text-accent-600 ring-accent-100',
  amber: 'bg-amber-50 text-amber-600 ring-amber-100',
  emerald: 'bg-emerald-50 text-emerald-600 ring-emerald-100',
  slate: 'bg-slate-100 text-slate-600 ring-slate-200',
};

export default function StatCard({ title, value, icon: Icon, color = 'blue', subtitle }) {
  const iconStyle = COLOR_MAP[color] || COLOR_MAP.blue;

  return (
    <div className="card flex items-center justify-between p-6 transition hover:shadow-soft">
      <div>
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">{value}</p>
        {subtitle && <p className="mt-1 text-xs text-slate-400">{subtitle}</p>}
      </div>
      <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ring-1 ${iconStyle}`}>
        <Icon className="h-6 w-6" />
      </div>
    </div>
  );
}
