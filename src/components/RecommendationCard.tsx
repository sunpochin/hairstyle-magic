import { AlertTriangle, CheckCircle2, Wand2 } from 'lucide-react';
import { t, UI_COPY } from '../../shared/i18n';
import type { Locale, Recommendation } from '../../shared/types';

interface RecommendationCardProps {
  recommendation: Recommendation;
  locale: Locale;
  isSelected: boolean;
  isLoading: boolean;
  onPreview: (hairstyleId: string) => void;
}

export function RecommendationCard({
  recommendation,
  locale,
  isSelected,
  isLoading,
  onPreview,
}: RecommendationCardProps) {
  const { hairstyle, score, reasons, warnings } = recommendation;

  return (
    <article
      className={`flex flex-col justify-between gap-4 rounded-2xl border p-5 transition ${
        isSelected
          ? 'border-sky-500 bg-sky-50/70 shadow-sm dark:border-sky-400 dark:bg-sky-950/30'
          : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'
      }`}
    >
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              {t(hairstyle.name, locale)}
            </h3>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              {t(hairstyle.tagline, locale)}
            </p>
          </div>
          <span className="shrink-0 rounded-full bg-slate-900 px-2.5 py-1 text-xs font-semibold text-white dark:bg-slate-100 dark:text-slate-900">
            {t(UI_COPY.matchScore, locale)} {score}%
          </span>
        </div>

        {reasons.length > 0 && (
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-400">
              {t(UI_COPY.whyFits, locale)}
            </p>
            <ul className="space-y-1 text-xs text-slate-700 dark:text-slate-300">
              {reasons.slice(0, 2).map((reason) => (
                <li key={reason.en} className="flex items-start gap-1.5">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" aria-hidden="true" />
                  <span>{t(reason, locale)}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {warnings.length > 0 && (
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wide text-amber-700 dark:text-amber-400">
              {t(UI_COPY.watchOut, locale)}
            </p>
            <ul className="space-y-1 text-xs text-slate-700 dark:text-slate-300">
              {warnings.slice(0, 2).map((warning) => (
                <li key={warning.en} className="flex items-start gap-1.5">
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" aria-hidden="true" />
                  <span>{t(warning, locale)}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <button
        type="button"
        disabled={isLoading}
        onClick={() => onPreview(hairstyle.id)}
        className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400"
      >
        <Wand2 className="h-4 w-4" aria-hidden="true" />
        <span>{isLoading && isSelected ? t(UI_COPY.previewing, locale) : t(UI_COPY.previewCta, locale)}</span>
      </button>
    </article>
  );
}
