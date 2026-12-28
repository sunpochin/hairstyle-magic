import { useId } from 'react';
import { Camera, Sparkles, ShieldCheck } from 'lucide-react';
import { t, UI_COPY } from '../../shared/i18n';
import type { Locale } from '../../shared/types';

interface PhotoUploadCardProps {
  photoDataUrl: string;
  locale: Locale;
  isProcessing: boolean;
  onFileSelected: (file: File) => void;
  onUseSample: () => void;
}

export function PhotoUploadCard({
  photoDataUrl,
  locale,
  isProcessing,
  onFileSelected,
  onUseSample,
}: PhotoUploadCardProps) {
  const fileInputId = useId();

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
      <div className="aspect-[4/5] w-32 shrink-0 overflow-hidden rounded-2xl border border-slate-300 bg-slate-100 dark:border-slate-700 dark:bg-slate-800">
        <img
          src={photoDataUrl}
          alt={t(UI_COPY.beforeLabel, locale)}
          className="h-full w-full object-cover"
        />
      </div>
      <div className="flex flex-1 flex-col gap-3">
        <p className="text-sm text-slate-600 dark:text-slate-300">{t(UI_COPY.step1Hint, locale)}</p>
        <div className="flex flex-wrap gap-2">
          <label
            htmlFor={fileInputId}
            className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl bg-slate-900 px-4 text-sm font-semibold text-white transition hover:bg-slate-700 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-sky-500 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400"
          >
            <Camera className="h-4 w-4" aria-hidden="true" />
            <span>{isProcessing ? '…' : t(UI_COPY.uploadButton, locale)}</span>
            <input
              id={fileInputId}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              disabled={isProcessing}
              className="sr-only"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) onFileSelected(file);
                event.target.value = '';
              }}
            />
          </label>
          <button
            type="button"
            onClick={onUseSample}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 text-sm font-medium text-slate-800 transition hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            <span>{t(UI_COPY.useSampleButton, locale)}</span>
          </button>
        </div>
        <p className="inline-flex items-center gap-1.5 text-xs text-emerald-700 dark:text-emerald-400">
          <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{t(UI_COPY.privacyBadge, locale)}</span>
        </p>
      </div>
    </div>
  );
}
