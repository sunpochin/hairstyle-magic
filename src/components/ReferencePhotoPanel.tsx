import { useId } from 'react';
import { ImagePlus, Sparkles, Trash2 } from 'lucide-react';
import { t, UI_COPY } from '../../shared/i18n';
import type { Locale } from '../../shared/types';

interface ReferencePhotoPanelProps {
  referencePhotoDataUrl: string | null;
  locale: Locale;
  isCompressing: boolean;
  isGenerating: boolean;
  onReferenceFileSelected: (file: File) => void;
  onClearReference: () => void;
  onPreviewReference: () => void;
}

export function ReferencePhotoPanel({
  referencePhotoDataUrl,
  locale,
  isCompressing,
  isGenerating,
  onReferenceFileSelected,
  onClearReference,
  onPreviewReference,
}: ReferencePhotoPanelProps) {
  const inputId = useId();

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
        {referencePhotoDataUrl ? (
          <div className="aspect-[4/5] w-32 shrink-0 overflow-hidden rounded-2xl border border-slate-300 bg-slate-100 dark:border-slate-700 dark:bg-slate-800">
            <img
              src={referencePhotoDataUrl}
              alt={t(UI_COPY.referenceAlt, locale)}
              className="h-full w-full object-cover"
            />
          </div>
        ) : (
          <div className="flex aspect-[4/5] w-32 shrink-0 items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50 text-slate-400 dark:border-slate-700 dark:bg-slate-950">
            <ImagePlus className="h-8 w-8" aria-hidden="true" />
          </div>
        )}

        <div className="flex flex-1 flex-col gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              {t(UI_COPY.referenceTitle, locale)}
            </h3>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              {t(UI_COPY.referenceHint, locale)}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <label
              htmlFor={inputId}
              className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-800 transition hover:bg-slate-100 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-sky-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
            >
              <ImagePlus className="h-4 w-4" aria-hidden="true" />
              <span>{isCompressing ? '…' : t(UI_COPY.referenceUploadButton, locale)}</span>
              <input
                id={inputId}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                disabled={isCompressing || isGenerating}
                className="sr-only"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (file) onReferenceFileSelected(file);
                  event.target.value = '';
                }}
              />
            </label>

            {referencePhotoDataUrl && (
              <>
                <button
                  type="button"
                  disabled={isGenerating || isCompressing}
                  onClick={onPreviewReference}
                  className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-slate-900 px-4 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-55 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400"
                >
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {isGenerating
                      ? t(UI_COPY.previewing, locale)
                      : t(UI_COPY.referencePreviewCta, locale)}
                  </span>
                </button>
                <button
                  type="button"
                  disabled={isGenerating}
                  onClick={onClearReference}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 transition hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-sky-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  <span>{t(UI_COPY.referenceClearButton, locale)}</span>
                </button>
              </>
            )}
          </div>

          <p className="text-xs text-amber-700 dark:text-amber-300">
            {t(UI_COPY.referenceRealisticNote, locale)}
          </p>
        </div>
      </div>
    </div>
  );
}
