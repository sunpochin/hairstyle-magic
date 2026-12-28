import { useEffect, useRef, useState } from 'react';
import { Copy, Check, Scissors, X } from 'lucide-react';
import { t, UI_COPY } from '../../shared/i18n';
import type { Locale, SalonCard } from '../../shared/types';

interface SalonCardModalProps {
  card: SalonCard | null;
  locale: Locale;
  onClose: () => void;
}

/**
 * Native <dialog> modal presenting a barber/stylist-ready handoff card
 * with one-click plain-text copy for LINE, WhatsApp, or SMS.
 */
export function SalonCardModal({ card, locale, onClose }: SalonCardModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (card && !dialog.open) {
      dialog.showModal();
    } else if (!card && dialog.open) {
      dialog.close();
    }
  }, [card]);

  if (!card) return null;

  const plainText = [
    `Hairstyle: ${t(card.hairstyleName, locale)}`,
    `Sides: ${t(card.instructions.sidesSpec, locale)}`,
    `Top: ${t(card.instructions.topLength, locale)}`,
    `Fringe: ${t(card.instructions.fringeStyle, locale)}`,
    `Perm advice: ${t(card.instructions.permAdvice, locale)}`,
    `Products: ${t(card.instructions.products, locale)}`,
    `Maintenance: ${t(card.instructions.maintenanceNote, locale)}`,
  ].join('\n');

  async function handleCopy() {
    await navigator.clipboard.writeText(plainText);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === dialogRef.current) onClose();
      }}
      className="m-auto w-[min(92vw,34rem)] rounded-2xl border border-slate-200 bg-white p-0 text-slate-900 shadow-2xl backdrop:bg-slate-950/60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
    >
      <div className="flex items-start justify-between border-b border-slate-200 p-5 dark:border-slate-800">
        <div className="flex items-center gap-2.5">
          <Scissors className="h-5 w-5 text-sky-500" aria-hidden="true" />
          <div>
            <h2 className="text-lg font-bold">{t(card.hairstyleName, locale)}</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t(card.summary, locale)}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label={t(UI_COPY.close, locale)}
          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-sky-500 dark:hover:bg-slate-800"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <dl className="divide-y divide-slate-200 px-5 text-sm dark:divide-slate-800">
        <SpecRow label={locale === 'en' ? 'Sides & nape' : '兩側與後頸'} value={t(card.instructions.sidesSpec, locale)} />
        <SpecRow label={locale === 'en' ? 'Top length' : '頂部長度'} value={t(card.instructions.topLength, locale)} />
        <SpecRow label={locale === 'en' ? 'Fringe' : '劉海處理'} value={t(card.instructions.fringeStyle, locale)} />
        <SpecRow label={locale === 'en' ? 'Perm suggestion' : '燙髮建議'} value={t(card.instructions.permAdvice, locale)} />
        <SpecRow label={locale === 'en' ? 'Daily product' : '推薦髮品'} value={t(card.instructions.products, locale)} />
        <SpecRow label={locale === 'en' ? 'Trim cadence' : '修剪週期'} value={t(card.instructions.maintenanceNote, locale)} />
      </dl>

      {card.tailoredWarnings.length > 0 && (
        <div className="mx-5 mt-3 rounded-xl bg-amber-50 p-3 text-xs text-amber-900 dark:bg-amber-950/50 dark:text-amber-200">
          {card.tailoredWarnings.map((warning) => (
            <p key={warning.en}>{t(warning, locale)}</p>
          ))}
        </div>
      )}

      <div className="flex flex-wrap justify-end gap-2 border-t border-slate-200 p-5 dark:border-slate-800">
        <button
          type="button"
          onClick={() => void handleCopy()}
          className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-slate-900 px-4 text-sm font-semibold text-white hover:bg-slate-700 focus-visible:outline-2 focus-visible:outline-sky-500 dark:bg-sky-500 dark:text-slate-950"
        >
          {copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
          <span>{copied ? t(UI_COPY.copied, locale) : t(UI_COPY.copySalonCard, locale)}</span>
        </button>
      </div>
    </dialog>
  );
}

function SpecRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid gap-1 py-3 sm:grid-cols-3 sm:gap-3">
      <dt className="font-semibold text-slate-500 dark:text-slate-400">{label}</dt>
      <dd className="text-slate-800 sm:col-span-2 dark:text-slate-100">{value}</dd>
    </div>
  );
}
