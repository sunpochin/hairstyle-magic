import { useEffect, useId, useRef, useState } from 'react';
import { Palette, RotateCcw } from 'lucide-react';
import { t, UI_COPY } from '../../shared/i18n';
import type { Locale } from '../../shared/types';
import {
  HAIR_TINT_PRESETS,
  renderTintedHairDataUrl,
  segmentHairFromDataUrl,
  type HairTintId,
  type HairTintPreset,
} from '../lib/hairTint';

interface HairColorTintPanelProps {
  photoDataUrl: string;
  isSamplePhoto: boolean;
  locale: Locale;
}

interface CachedHairMask {
  readonly sourceUrl: string;
  readonly mask: Float32Array;
  readonly width: number;
  readonly height: number;
}

export function HairColorTintPanel({
  photoDataUrl,
  isSamplePhoto,
  locale,
}: HairColorTintPanelProps) {
  const sliderId = useId();
  const [selectedTintId, setSelectedTintId] = useState<HairTintId | null>(null);
  const [intensity, setIntensity] = useState<number>(65);
  const [tintedUrl, setTintedUrl] = useState<string | null>(null);
  const [isSegmenting, setIsSegmenting] = useState<boolean>(false);
  const [notice, setNotice] = useState<string | null>(null);
  const maskCacheRef = useRef<CachedHairMask | null>(null);

  useEffect(() => {
    maskCacheRef.current = null;
    setSelectedTintId(null);
    setTintedUrl(null);
    setNotice(null);
  }, [photoDataUrl]);

  async function applyPreset(preset: HairTintPreset, nextIntensity: number) {
    if (isSamplePhoto) return;

    setSelectedTintId(preset.id);
    setNotice(null);

    try {
      let cached = maskCacheRef.current;
      if (!cached || cached.sourceUrl !== photoDataUrl) {
        setIsSegmenting(true);
        const segmented = await segmentHairFromDataUrl(photoDataUrl);
        if (!segmented.ok) {
          setSelectedTintId(null);
          setTintedUrl(null);
          setNotice(
            segmented.reason === 'no_hair'
              ? t(UI_COPY.tintNoHair, locale)
              : t(UI_COPY.tintUnavailable, locale),
          );
          return;
        }
        cached = {
          sourceUrl: photoDataUrl,
          mask: segmented.mask,
          width: segmented.width,
          height: segmented.height,
        };
        maskCacheRef.current = cached;
      }

      const rendered = await renderTintedHairDataUrl(
        photoDataUrl,
        cached.mask,
        cached.width,
        cached.height,
        preset,
        nextIntensity / 100,
      );
      setTintedUrl(rendered);
    } catch {
      setNotice(t(UI_COPY.tintUnavailable, locale));
    } finally {
      setIsSegmenting(false);
    }
  }

  function handleReset() {
    setSelectedTintId(null);
    setTintedUrl(null);
    setNotice(null);
  }

  const activePreset = HAIR_TINT_PRESETS.find((item) => item.id === selectedTintId) ?? null;

  return (
    <div className="mt-5 border-t border-slate-200 pt-5 dark:border-slate-800">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Palette className="h-4 w-4 text-sky-600 dark:text-sky-400" aria-hidden="true" />
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            {t(UI_COPY.tintPanelTitle, locale)}
          </h3>
        </div>
        {selectedTintId && (
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-sky-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t(UI_COPY.tintReset, locale)}</span>
          </button>
        )}
      </div>

      <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
        {t(UI_COPY.tintPanelHint, locale)}
      </p>

      <div className="mt-3 flex flex-wrap gap-2">
        {HAIR_TINT_PRESETS.map((preset) => {
          const isSelected = selectedTintId === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
              disabled={isSamplePhoto || isSegmenting}
              aria-pressed={isSelected}
              onClick={() => void applyPreset(preset, intensity)}
              className={`inline-flex min-h-10 items-center gap-2 rounded-xl border px-3 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-55 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 ${
                isSelected
                  ? 'border-sky-600 bg-sky-50 text-sky-900 dark:border-sky-400 dark:bg-sky-950/60 dark:text-sky-200'
                  : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800'
              }`}
            >
              <span
                className="h-3.5 w-3.5 rounded-full border border-slate-400/60"
                style={{ backgroundColor: preset.swatchHex }}
                aria-hidden="true"
              />
              <span>{t(preset.label, locale)}</span>
            </button>
          );
        })}
      </div>

      {isSamplePhoto && (
        <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
          {t(UI_COPY.tintSampleHint, locale)}
        </p>
      )}

      {isSegmenting && (
        <p className="mt-2 text-xs text-sky-700 dark:text-sky-300">
          {t(UI_COPY.tintSegmenting, locale)}
        </p>
      )}

      {notice && (
        <p role="status" className="mt-2 text-xs text-amber-700 dark:text-amber-300">
          {notice}
        </p>
      )}

      {activePreset && tintedUrl && (
        <div className="mt-4 flex flex-col gap-4 rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-950/50 sm:flex-row sm:items-center">
          <div className="aspect-[4/5] w-28 shrink-0 overflow-hidden rounded-xl border border-slate-300 bg-slate-100 dark:border-slate-700 dark:bg-slate-800">
            <img
              src={tintedUrl}
              alt={`${t(UI_COPY.tintPreviewAlt, locale)}: ${t(activePreset.label, locale)}`}
              className="h-full w-full object-cover"
            />
          </div>
          <div className="flex-1 space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-800 dark:text-slate-200">
              <label htmlFor={sliderId}>{t(UI_COPY.tintIntensityLabel, locale)}</label>
              <span>{intensity}%</span>
            </div>
            <input
              id={sliderId}
              type="range"
              min={20}
              max={95}
              step={5}
              value={intensity}
              onChange={(event) => {
                const next = Number(event.target.value);
                setIntensity(next);
                void applyPreset(activePreset, next);
              }}
              className="w-full accent-sky-600"
            />
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t(UI_COPY.tintLocalBadge, locale)}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
