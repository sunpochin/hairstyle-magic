import { useId, useState } from 'react';
import { MoveHorizontal } from 'lucide-react';
import { t, UI_COPY } from '../../shared/i18n';
import type { Locale } from '../../shared/types';

interface BeforeAfterSliderProps {
  beforeSrc: string;
  afterSrc: string;
  altBefore: string;
  altAfter: string;
  locale: Locale;
}

/**
 * Accessible before/after image comparison built on a native range input.
 * Preserves keyboard arrow navigation, touch dragging, and screen reader labels.
 */
export function BeforeAfterSlider({
  beforeSrc,
  afterSrc,
  altBefore,
  altAfter,
  locale,
}: BeforeAfterSliderProps) {
  const [position, setPosition] = useState<number>(55);
  const inputId = useId();

  return (
    <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl border border-slate-300 bg-slate-900 shadow-sm dark:border-slate-700">
      <img
        src={afterSrc}
        alt={altAfter}
        className="absolute inset-0 h-full w-full select-none object-cover"
        draggable={false}
      />
      <img
        src={beforeSrc}
        alt={altBefore}
        className="absolute inset-0 h-full w-full select-none object-cover"
        style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
        draggable={false}
      />

      {/* Divider line & handle */}
      <div
        className="pointer-events-none absolute inset-y-0 z-10 w-0.5 bg-white shadow-[0_0_8px_rgba(15,23,42,0.6)]"
        style={{ left: `${position}%` }}
      >
        <div className="flex h-10 w-10 -translate-x-1/2 translate-y-[calc(50%-20px)] items-center justify-center rounded-full border-2 border-white bg-slate-900/85 text-white shadow-lg">
          <MoveHorizontal className="h-4 w-4" aria-hidden="true" />
        </div>
      </div>

      <span className="pointer-events-none absolute left-3 top-3 z-10 rounded-full bg-slate-900/75 px-3 py-1 text-xs font-semibold text-white">
        {t(UI_COPY.beforeLabel, locale)}
      </span>
      <span className="pointer-events-none absolute right-3 top-3 z-10 rounded-full bg-sky-600/90 px-3 py-1 text-xs font-semibold text-white">
        {t(UI_COPY.afterLabel, locale)}
      </span>

      <label htmlFor={inputId} className="sr-only">
        {t(UI_COPY.sliderLabel, locale)}
      </label>
      <input
        id={inputId}
        type="range"
        min={0}
        max={100}
        step={1}
        value={position}
        aria-valuetext={`${position}% ${t(UI_COPY.beforeLabel, locale)}`}
        onChange={(event) => setPosition(Number(event.target.value))}
        className="compare-range absolute inset-0 z-20 h-full w-full"
      />
    </div>
  );
}
