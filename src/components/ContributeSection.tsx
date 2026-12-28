import { CheckCircle2, Code2, ExternalLink, GitPullRequest } from 'lucide-react';
import {
  CONTRIBUTE_TRACKS,
  CONTRIBUTING_URL,
  GOOD_FIRST_ISSUES_URL,
  LIVE_CAPABILITIES,
  REPO_URL,
  type ContributeTrack,
} from '../../shared/contribute';
import { t, UI_COPY } from '../../shared/i18n';
import type { Locale } from '../../shared/types';

interface ContributeSectionProps {
  locale: Locale;
}

const BADGE_CLASSES: Record<ContributeTrack['highlight'], string> = {
  'good-first-issue':
    'bg-violet-100 text-violet-900 dark:bg-violet-950/70 dark:text-violet-200',
  'help-wanted':
    'bg-emerald-100 text-emerald-900 dark:bg-emerald-950/70 dark:text-emerald-200',
  'no-code':
    'bg-amber-100 text-amber-900 dark:bg-amber-950/70 dark:text-amber-200',
};

export function ContributeSection({ locale }: ContributeSectionProps) {
  return (
    <section
      id="contribute"
      className="space-y-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:p-6"
    >
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-5 dark:border-slate-800 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-sky-100 px-3 py-1 text-xs font-semibold text-sky-900 dark:bg-sky-950/70 dark:text-sky-200">
            <GitPullRequest className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t(UI_COPY.contributeEyebrow, locale)}</span>
          </div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
            {t(UI_COPY.contributeTitle, locale)}
          </h2>
          <p className="max-w-2xl text-sm text-slate-600 dark:text-slate-300">
            {t(UI_COPY.contributeSubtitle, locale)}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <a
            href={GOOD_FIRST_ISSUES_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-slate-900 px-4 text-xs font-semibold text-white transition hover:bg-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400"
          >
            <span>{t(UI_COPY.contributeAllIssuesCta, locale)}</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
          <a
            href={CONTRIBUTING_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 text-xs font-semibold text-slate-800 transition hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <span>{t(UI_COPY.contributeGuideCta, locale)}</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>

      <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/60">
        <h3 className="text-xs font-bold uppercase tracking-wide text-slate-700 dark:text-slate-300">
          {t(UI_COPY.contributeLiveTitle, locale)}
        </h3>
        <ul className="grid gap-2 sm:grid-cols-2">
          {LIVE_CAPABILITIES.map((item) => (
            <li
              key={item.id}
              className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300"
            >
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400"
                aria-hidden="true"
              />
              <span>{t(item.label, locale)}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            {t(UI_COPY.contributeTracksTitle, locale)}
          </h3>
          <a
            href={REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-9 items-center gap-1 text-xs font-semibold text-sky-700 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-sky-500 dark:text-sky-300"
          >
            <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>sunpochin/hairstyle-magic</span>
          </a>
        </div>

        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CONTRIBUTE_TRACKS.map((track) => (
            <li key={track.id} className="flex">
              <article className="flex w-full flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/50">
                <header className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${BADGE_CLASSES[track.highlight]}`}
                    >
                      {t(track.badge, locale)}
                    </span>
                    <code className="rounded bg-slate-200/80 px-1.5 py-0.5 text-[11px] text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                      {track.area}
                    </code>
                  </div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    {t(track.title, locale)}
                  </h4>
                </header>

                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {t(track.description, locale)}
                </p>

                <footer className="pt-1">
                  <a
                    href={track.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-800 transition hover:border-sky-500 hover:text-sky-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-sky-400 dark:hover:text-sky-300"
                  >
                    <span>{t(track.ctaLabel, locale)}</span>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  </a>
                </footer>
              </article>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
