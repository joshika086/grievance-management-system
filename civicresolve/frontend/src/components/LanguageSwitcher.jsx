import React from 'react';
import { Globe } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export default function LanguageSwitcher({ compact = false }) {
  const { language, setLanguage } = useLanguage();

  return (
    <div className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-50 p-1">
      {!compact && <Globe className="ml-2 mr-1 h-3.5 w-3.5 text-slate-400" />}
      <button
        type="button"
        onClick={() => setLanguage('en')}
        className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
          language === 'en'
            ? 'bg-gradient-to-r from-primary-600 to-accent-600 text-white shadow-sm'
            : 'text-slate-600 hover:text-slate-900'
        }`}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => setLanguage('ta')}
        className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
          language === 'ta'
            ? 'bg-gradient-to-r from-primary-600 to-accent-600 text-white shadow-sm'
            : 'text-slate-600 hover:text-slate-900'
        }`}
      >
        தமிழ்
      </button>
    </div>
  );
}
