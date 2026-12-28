import { useId } from 'react';
import { AlertTriangle, Camera, ScanFace, ShieldCheck, Sparkles } from 'lucide-react';
import { t, UI_COPY } from '../../shared/i18n';
import type { FaceShape, Locale } from '../../shared/types';
import type { FaceAnalysisResult } from '../lib/faceGeometry';

interface PhotoUploadCardProps {
  photoDataUrl: string;
  locale: Locale;
  isProcessing: boolean;
  isDetectingFace: boolean;
  isSamplePhoto: boolean;
  faceAnalysis: FaceAnalysisResult | null;
  faceDetectNotice: string | null;
  onFileSelected: (file: File) => void;
  onUseSample: () => void;
  onDetectFace: () => void;
}

const FACE_SHAPE_DISPLAY: Record<FaceShape, { en: string; 'zh-TW': string }> = {
  oval: { en: 'Oval', 'zh-TW': '鵝蛋臉' },
  round: { en: 'Round', 'zh-TW': '圓臉' },
  square: { en: 'Square', 'zh-TW': '方臉' },
  heart: { en: 'Heart', 'zh-TW': '心型臉' },
  diamond: { en: 'Diamond', 'zh-TW': '菱型臉' },
  oblong: { en: 'Oblong', 'zh-TW': '長臉' },
};

export function PhotoUploadCard({
  photoDataUrl,
  locale,
  isProcessing,
  isDetectingFace,
  isSamplePhoto,
  faceAnalysis,
  faceDetectNotice,
  onFileSelected,
  onUseSample,
  onDetectFace,
}: PhotoUploadCardProps) {
  const fileInputId = useId();

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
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
          <button
            type="button"
            disabled={isDetectingFace || isSamplePhoto}
            title={isSamplePhoto ? t(UI_COPY.detectSampleHint, locale) : undefined}
            onClick={onDetectFace}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-sky-300 bg-sky-50 px-4 text-sm font-medium text-sky-900 transition hover:bg-sky-100 disabled:cursor-not-allowed disabled:opacity-55 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 dark:border-sky-800 dark:bg-sky-950/50 dark:text-sky-200 dark:hover:bg-sky-900/60"
          >
            <ScanFace className="h-4 w-4" aria-hidden="true" />
            <span>
              {isDetectingFace
                ? t(UI_COPY.detectingFace, locale)
                : t(UI_COPY.detectFaceButton, locale)}
            </span>
          </button>
        </div>

        {isSamplePhoto && (
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {t(UI_COPY.detectSampleHint, locale)}
          </p>
        )}

        {faceDetectNotice && (
          <p className="text-xs text-amber-700 dark:text-amber-300">{faceDetectNotice}</p>
        )}

        {faceAnalysis && (
          <div className="space-y-1.5 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs dark:border-slate-800 dark:bg-slate-950/50">
            <p className="font-semibold text-slate-800 dark:text-slate-100">
              {t(UI_COPY.detectedFaceBadge, locale)}:{' '}
              <span className="text-sky-700 dark:text-sky-300">
                {t(FACE_SHAPE_DISPLAY[faceAnalysis.faceShape], locale)}
              </span>{' '}
              ({faceAnalysis.confidence}, L/W {faceAnalysis.ratios.lengthToWidth})
            </p>
            {faceAnalysis.poseWarnings.map((warning) => (
              <p
                key={warning.en}
                className="flex items-start gap-1.5 text-amber-700 dark:text-amber-300"
              >
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{t(warning, locale)}</span>
              </p>
            ))}
          </div>
        )}

        <p className="inline-flex items-center gap-1.5 text-xs text-emerald-700 dark:text-emerald-400">
          <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{t(UI_COPY.privacyBadge, locale)}</span>
        </p>
      </div>
    </div>
  );
}
