import React from 'react';
import { ShieldCheck, Sparkles, GitCommitHorizontal, Languages } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export default function AuthBrandPanel() {
  const { t } = useLanguage();

  const features = [
    {
      icon: Sparkles,
      title: t('featureAiClassify'),
      desc: t('featureAiClassifyDesc'),
    },
    {
      icon: GitCommitHorizontal,
      title: t('featureTracking'),
      desc: t('featureTrackingDesc'),
    },
    {
      icon: Languages,
      title: t('featureBilingual'),
      desc: t('featureBilingualDesc'),
    },
  ];

  return (
    <div className="relative flex flex-col justify-between overflow-hidden rounded-3xl bg-gradient-to-br from-primary-700 via-primary-600 to-accent-700 p-10 text-white shadow-xl">
      {/* Subtle decorative rings */}
      <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-white/10 blur-2xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-16 h-80 w-80 rounded-full bg-accent-400/20 blur-3xl" />

      <div className="relative z-10">
        <div className="inline-flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 backdrop-blur-sm ring-1 ring-white/25">
            <ShieldCheck className="h-7 w-7 text-white" />
          </div>
          <div>
            <p className="text-xl font-bold tracking-tight">{t('appName')}</p>
            <p className="text-xs font-medium text-blue-100">{t('appTagline')}</p>
          </div>
        </div>

        <h1 className="mt-12 text-3xl font-bold leading-tight tracking-tight">
          {t('authHeroTitle')}
        </h1>
        <p className="mt-4 max-w-md text-sm leading-relaxed text-blue-100">
          {t('authHeroDesc')}
        </p>

        <div className="mt-10 space-y-4">
          {features.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="flex items-start gap-4 rounded-2xl bg-white/10 p-4 backdrop-blur-sm ring-1 ring-white/15"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15">
                  <Icon className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-white">{item.title}</h3>
                  <p className="mt-0.5 text-xs text-blue-100">{item.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="relative z-10 mt-10 border-t border-white/15 pt-5 text-xs text-blue-100">
        {t('appSubtitle')}
      </div>
    </div>
  );
}
