import { useEffect, useMemo, useState } from 'react';
import {
  ExternalLink,
  GitPullRequest,
  Globe,
  Scissors,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { buildReferenceHairstyleSpec, getHairstyleById } from '../shared/hairstyles';
import {
  CONTRIBUTING_URL,
  GOOD_FIRST_ISSUES_URL,
  LICENSE_URL,
  REPO_URL,
} from '../shared/contribute';
import { t, UI_COPY } from '../shared/i18n';
import { recommendHairstyles } from '../shared/recommender';
import {
  REFERENCE_HAIRSTYLE_ID,
  type HairConstraints,
  type Locale,
  type LocalizedText,
  type PreviewResponse,
  type StylingState,
} from '../shared/types';
import { BeforeAfterSlider } from './components/BeforeAfterSlider';
import { ConstraintForm } from './components/ConstraintForm';
import { ContributeSection } from './components/ContributeSection';
import { HairColorTintPanel } from './components/HairColorTintPanel';
import { PhotoUploadCard } from './components/PhotoUploadCard';
import { RecommendationCard } from './components/RecommendationCard';
import { ReferencePhotoPanel } from './components/ReferencePhotoPanel';
import { SalonCardModal } from './components/SalonCardModal';
import {
  buildClientFallbackPreview,
  buildSamplePortraitDataUrl,
  compressPhotoLocally,
} from './lib/localPreview';
import { analyzeFaceLandmarks, type FaceAnalysisResult } from './lib/faceGeometry';
import { verifyPreviewIdentity, type IdentityDriftReport } from './lib/identityCheck';
import { detectFaceLandmarksFromDataUrl } from './lib/mediapipe';

const INITIAL_CONSTRAINTS: HairConstraints = {
  faceShape: 'oval',
  texture: 'medium',
  density: 'medium',
  curl: 'straight',
  dailyMinutes: 3,
  goal: 'safe',
};

const STYLING_STATES: readonly { value: StylingState; label: LocalizedText }[] = [
  { value: 'natural', label: UI_COPY.stateNatural },
  { value: 'everyday', label: UI_COPY.stateEveryday },
  { value: 'styled', label: UI_COPY.stateStyled },
];

export default function App() {
  const [locale, setLocale] = useState<Locale>('en');
  const [photoDataUrl, setPhotoDataUrl] = useState<string>(() => buildSamplePortraitDataUrl());
  const [constraints, setConstraints] = useState<HairConstraints>(INITIAL_CONSTRAINTS);
  const [stylingState, setStylingState] = useState<StylingState>('everyday');
  const [selectedHairstyleId, setSelectedHairstyleId] = useState<string | null>(null);
  const [preview, setPreview] = useState<PreviewResponse | null>(null);
  const [previewSourcePhotoUrl, setPreviewSourcePhotoUrl] = useState<string | null>(null);
  const [identityReport, setIdentityReport] = useState<IdentityDriftReport | null>(null);
  const [isCheckingIdentity, setIsCheckingIdentity] = useState(false);
  const [isCompressing, setIsCompressing] = useState(false);
  const [isDetectingFace, setIsDetectingFace] = useState(false);
  const [isSamplePhoto, setIsSamplePhoto] = useState(true);
  const [faceAnalysis, setFaceAnalysis] = useState<FaceAnalysisResult | null>(null);
  const [faceDetectNotice, setFaceDetectNotice] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectionMode, setSelectionMode] = useState<'presets' | 'reference'>('presets');
  const [referencePhotoDataUrl, setReferencePhotoDataUrl] = useState<string | null>(null);
  const [isCompressingReference, setIsCompressingReference] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSalonCardOpen, setIsSalonCardOpen] = useState(false);

  const recommendations = useMemo(() => recommendHairstyles(constraints), [constraints]);

  // 切換中／英文時同步更新 <html lang>，讓螢幕報讀器使用正確語音
  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  useEffect(() => {
    if (!preview || !previewSourcePhotoUrl) {
      setIdentityReport(null);
      setIsCheckingIdentity(false);
      return;
    }

    if (preview.identityCheckStatus !== 'pending_client_check') {
      setIdentityReport(null);
      setIsCheckingIdentity(false);
      return;
    }

    let cancelled = false;
    setIsCheckingIdentity(true);
    setIdentityReport(null);

    void verifyPreviewIdentity(previewSourcePhotoUrl, preview.imageDataUrl).then((report) => {
      if (cancelled) return;
      setIdentityReport(report);
      setIsCheckingIdentity(false);
    });

    return () => {
      cancelled = true;
    };
  }, [preview, previewSourcePhotoUrl]);

  async function handleFileSelected(file: File) {
    setErrorMessage(null);
    setIsCompressing(true);
    try {
      const compressed = await compressPhotoLocally(file, 1024);
      setPhotoDataUrl(compressed);
      setIsSamplePhoto(false);
      setFaceAnalysis(null);
      setFaceDetectNotice(null);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to process image.');
    } finally {
      setIsCompressing(false);
    }
  }

  async function handleDetectFace() {
    if (isSamplePhoto) return;
    setIsDetectingFace(true);
    setFaceDetectNotice(null);
    try {
      const detected = await detectFaceLandmarksFromDataUrl(photoDataUrl);
      if (!detected.ok) {
        setFaceAnalysis(null);
        setFaceDetectNotice(
          detected.reason === 'no_face'
            ? t(UI_COPY.detectNoFace, locale)
            : t(UI_COPY.detectUnavailable, locale),
        );
        return;
      }
      const analysis = analyzeFaceLandmarks(detected.landmarks);
      if (!analysis) {
        setFaceAnalysis(null);
        setFaceDetectNotice(t(UI_COPY.detectNoFace, locale));
        return;
      }
      setFaceAnalysis(analysis);
      setConstraints((prev) => ({ ...prev, faceShape: analysis.faceShape }));
    } finally {
      setIsDetectingFace(false);
    }
  }

  async function handleReferenceFileSelected(file: File) {
    setErrorMessage(null);
    setIsCompressingReference(true);
    try {
      const compressed = await compressPhotoLocally(file, 1024);
      setReferencePhotoDataUrl(compressed);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to process reference image.');
    } finally {
      setIsCompressingReference(false);
    }
  }

  async function runPreview(hairstyleId: string, nextState: StylingState = stylingState) {
    const isReferenceMode = hairstyleId === REFERENCE_HAIRSTYLE_ID;
    if (isReferenceMode && !referencePhotoDataUrl) {
      return;
    }

    setSelectedHairstyleId(hairstyleId);
    setStylingState(nextState);
    setErrorMessage(null);
    setIsGenerating(true);
    const requestPhotoUrl = photoDataUrl;

    try {
      const response = await fetch('/api/preview', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          photoDataUrl: requestPhotoUrl,
          hairstyleId,
          referencePhotoDataUrl: isReferenceMode ? (referencePhotoDataUrl ?? undefined) : undefined,
          constraints,
          resolution: '0.5K',
          stylingState: nextState,
          locale,
        }),
      });

      if (!response.ok) {
        const errPayload = await response.json().catch(() => null);
        const serverMessage =
          typeof errPayload === 'object' &&
          errPayload !== null &&
          'error' in errPayload &&
          typeof errPayload.error === 'string'
            ? errPayload.error
            : null;
        throw new Error(serverMessage ?? `Preview API returned HTTP ${response.status}.`);
      }

      const data = await response.json();
      if (isPreviewResponse(data)) {
        setPreviewSourcePhotoUrl(requestPhotoUrl);
        setPreview(data);
        return;
      }
      throw new Error('Unexpected response shape from /api/preview.');
    } catch (err) {
      // Allow bare `npm run dev` (without wrangler dev) to remain interactive
      const style = isReferenceMode
        ? buildReferenceHairstyleSpec(constraints)
        : getHairstyleById(hairstyleId);
      if (style && err instanceof TypeError) {
        setPreviewSourcePhotoUrl(requestPhotoUrl);
        setPreview(buildClientFallbackPreview(style, nextState, locale, isReferenceMode));
        return;
      }
      if (style && import.meta.env.DEV) {
        setPreviewSourcePhotoUrl(requestPhotoUrl);
        setPreview(buildClientFallbackPreview(style, nextState, locale, isReferenceMode));
        return;
      }
      setErrorMessage(err instanceof Error ? err.message : 'Preview request failed.');
    } finally {
      setIsGenerating(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-xl focus:bg-slate-900 focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-white focus:outline-2 focus:outline-sky-500"
      >
        {locale === 'en' ? 'Skip to main content' : '跳到主要內容'}
      </a>
      <header className="border-b border-slate-200 bg-white/85 backdrop-blur dark:border-slate-800 dark:bg-slate-900/85">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6 md:flex-nowrap">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-sky-400 dark:bg-sky-500 dark:text-slate-950">
              <Scissors className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h1 className="text-lg font-bold tracking-tight">Hairstyle Magic</h1>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                {t(UI_COPY.brandTagline, locale)}
              </p>
            </div>
          </div>

          <nav
            aria-label={locale === 'en' ? 'Primary' : '主要導覽'}
            className="flex flex-wrap items-center gap-2 md:shrink-0"
          >
            <a
              href="#contribute"
              className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-sky-300 bg-sky-50 px-3 text-xs font-semibold text-sky-900 transition hover:bg-sky-100 focus-visible:outline-2 focus-visible:outline-sky-500 dark:border-sky-800 dark:bg-sky-950/60 dark:text-sky-200 dark:hover:bg-sky-900/60"
            >
              <GitPullRequest className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t(UI_COPY.navContribute, locale)}</span>
            </a>

            <a
              href={REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-800 transition hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-sky-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
            >
              <span>GitHub</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>

            <button
              type="button"
              onClick={() => setLocale((prev) => (prev === 'en' ? 'zh-TW' : 'en'))}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-800 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-sky-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
            >
              <Globe className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{locale === 'en' ? '繁體中文' : 'English'}</span>
            </button>
          </nav>
        </div>
      </header>

      <main id="main-content" className="mx-auto max-w-5xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-xs text-sky-900 dark:border-sky-900 dark:bg-sky-950/40 dark:text-sky-200">
          <p className="flex-1">{t(UI_COPY.mockNotice, locale)}</p>
          <a
            href="#contribute"
            className="shrink-0 font-semibold underline underline-offset-4 hover:text-sky-700 focus-visible:outline-2 focus-visible:outline-sky-500 dark:hover:text-sky-100"
          >
            {t(UI_COPY.mockNoticeAction, locale)} →
          </a>
        </div>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:p-6">
          <h2 className="mb-4 text-base font-bold">{t(UI_COPY.step1Title, locale)}</h2>
          <PhotoUploadCard
            photoDataUrl={photoDataUrl}
            locale={locale}
            isProcessing={isCompressing}
            isDetectingFace={isDetectingFace}
            isSamplePhoto={isSamplePhoto}
            faceAnalysis={faceAnalysis}
            faceDetectNotice={faceDetectNotice}
            onFileSelected={(file) => void handleFileSelected(file)}
            onUseSample={() => {
              setPhotoDataUrl(buildSamplePortraitDataUrl());
              setIsSamplePhoto(true);
              setFaceAnalysis(null);
              setFaceDetectNotice(null);
            }}
            onDetectFace={() => void handleDetectFace()}
          />
          <HairColorTintPanel
            photoDataUrl={photoDataUrl}
            isSamplePhoto={isSamplePhoto}
            locale={locale}
          />
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:p-6">
          <h2 className="mb-4 text-base font-bold">{t(UI_COPY.step2Title, locale)}</h2>
          <ConstraintForm value={constraints} locale={locale} onChange={setConstraints} />
        </section>

        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-bold">{t(UI_COPY.step3Title, locale)}</h2>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                aria-pressed={selectionMode === 'presets'}
                onClick={() => setSelectionMode('presets')}
                className={`min-h-10 rounded-xl px-3.5 text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-sky-500 ${
                  selectionMode === 'presets'
                    ? 'bg-slate-900 text-white dark:bg-sky-500 dark:text-slate-950'
                    : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800'
                }`}
              >
                {t(UI_COPY.modePresets, locale)}
              </button>
              <button
                type="button"
                aria-pressed={selectionMode === 'reference'}
                onClick={() => setSelectionMode('reference')}
                className={`min-h-10 rounded-xl px-3.5 text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-sky-500 ${
                  selectionMode === 'reference'
                    ? 'bg-slate-900 text-white dark:bg-sky-500 dark:text-slate-950'
                    : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800'
                }`}
              >
                {t(UI_COPY.modeReference, locale)}
              </button>
            </div>
          </div>

          {selectionMode === 'presets' ? (
            <div className="grid gap-4 md:grid-cols-3">
              {recommendations.map((rec) => (
                <RecommendationCard
                  key={rec.hairstyle.id}
                  recommendation={rec}
                  locale={locale}
                  isSelected={selectedHairstyleId === rec.hairstyle.id}
                  isLoading={isGenerating}
                  onPreview={(id) => void runPreview(id)}
                />
              ))}
            </div>
          ) : (
            <ReferencePhotoPanel
              referencePhotoDataUrl={referencePhotoDataUrl}
              locale={locale}
              isCompressing={isCompressingReference}
              isGenerating={isGenerating}
              onReferenceFileSelected={(file) => void handleReferenceFileSelected(file)}
              onClearReference={() => setReferencePhotoDataUrl(null)}
              onPreviewReference={() => void runPreview(REFERENCE_HAIRSTYLE_ID)}
            />
          )}
        </section>

        {errorMessage && (
          <div
            role="alert"
            className="rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-sm text-rose-800 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-200"
          >
            {errorMessage}
          </div>
        )}

        {preview && (
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-base font-bold">{t(UI_COPY.step4Title, locale)}</h2>
              <button
                type="button"
                onClick={() => setIsSalonCardOpen(true)}
                className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-sky-500 px-4 text-sm font-semibold text-sky-700 hover:bg-sky-50 focus-visible:outline-2 focus-visible:outline-sky-500 dark:text-sky-300 dark:hover:bg-sky-950/50"
              >
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span>{t(UI_COPY.openSalonCard, locale)}</span>
              </button>
            </div>

            <div className="grid gap-6 md:grid-cols-2 md:items-start">
              <BeforeAfterSlider
                beforeSrc={previewSourcePhotoUrl ?? photoDataUrl}
                afterSrc={preview.imageDataUrl}
                altBefore={t(UI_COPY.beforeLabel, locale)}
                altAfter={t(preview.salonCard.hairstyleName, locale)}
                locale={locale}
              />

              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-bold">{t(preview.salonCard.hairstyleName, locale)}</h3>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                    {t(preview.salonCard.summary, locale)}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs dark:border-slate-800 dark:bg-slate-950/60">
                  <div className="flex items-center gap-2 font-semibold text-slate-800 dark:text-slate-100">
                    {identityReport?.status === 'significant_drift' ? (
                      <ShieldAlert className="h-4 w-4 text-rose-600 dark:text-rose-400" aria-hidden="true" />
                    ) : (
                      <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                    )}
                    <span>{t(UI_COPY.identityLabel, locale)}:</span>
                    <span className="font-mono text-[11px] uppercase tracking-wide text-slate-600 dark:text-slate-300">
                      {preview.identityCheckStatus === 'skipped_mock'
                        ? 'skipped_mock'
                        : isCheckingIdentity
                          ? 'checking'
                          : (identityReport?.status ?? 'unavailable')}
                    </span>
                  </div>
                  <p className="mt-1 text-slate-600 dark:text-slate-300">
                    {preview.identityCheckStatus === 'skipped_mock'
                      ? t(UI_COPY.identitySkippedMock, locale)
                      : isCheckingIdentity
                        ? t(UI_COPY.identityChecking, locale)
                        : identityReport
                          ? t(identityReport.message, locale)
                          : ''}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {STYLING_STATES.map((item) => (
                    <button
                      key={item.value}
                      type="button"
                      disabled={isGenerating}
                      onClick={() => void runPreview(preview.hairstyleId, item.value)}
                      className={`min-h-10 rounded-xl px-3.5 text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-sky-500 ${
                        stylingState === item.value
                          ? 'bg-slate-900 text-white dark:bg-sky-500 dark:text-slate-950'
                          : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800'
                      }`}
                    >
                      {t(item.label, locale)}
                    </button>
                  ))}
                </div>

                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Provider: <code className="rounded bg-slate-100 px-1.5 py-0.5 dark:bg-slate-800">{preview.provider}</code>
                  {' · '}
                  Resolution: <code className="rounded bg-slate-100 px-1.5 py-0.5 dark:bg-slate-800">{preview.resolution}</code>
                </p>
              </div>
            </div>
          </section>
        )}

        <ContributeSection locale={locale} />
      </main>

      <footer className="border-t border-slate-200 py-6 text-center text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-center gap-x-4 gap-y-2 px-4 sm:px-6">
          <span>{t(UI_COPY.footerContribute, locale)}</span>
          <a
            href={REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium underline underline-offset-4 hover:text-slate-800 focus-visible:outline-2 focus-visible:outline-sky-500 dark:hover:text-slate-200"
          >
            GitHub
          </a>
          <a
            href={GOOD_FIRST_ISSUES_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium underline underline-offset-4 hover:text-slate-800 focus-visible:outline-2 focus-visible:outline-sky-500 dark:hover:text-slate-200"
          >
            {t(UI_COPY.footerGoodFirstIssues, locale)}
          </a>
          <a
            href={CONTRIBUTING_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium underline underline-offset-4 hover:text-slate-800 focus-visible:outline-2 focus-visible:outline-sky-500 dark:hover:text-slate-200"
          >
            {t(UI_COPY.footerContributing, locale)}
          </a>
          <a
            href={LICENSE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium underline underline-offset-4 hover:text-slate-800 focus-visible:outline-2 focus-visible:outline-sky-500 dark:hover:text-slate-200"
          >
            MIT
          </a>
        </div>
      </footer>

      <SalonCardModal
        card={isSalonCardOpen ? (preview?.salonCard ?? null) : null}
        locale={locale}
        onClose={() => setIsSalonCardOpen(false)}
      />
    </div>
  );
}

function isPreviewResponse(value: unknown): value is PreviewResponse {
  if (typeof value !== 'object' || value === null) return false;
  return (
    'imageDataUrl' in value &&
    typeof value.imageDataUrl === 'string' &&
    'hairstyleId' in value &&
    typeof value.hairstyleId === 'string' &&
    'provider' in value &&
    typeof value.provider === 'string' &&
    'identityCheckStatus' in value &&
    (value.identityCheckStatus === 'skipped_mock' ||
      value.identityCheckStatus === 'pending_client_check') &&
    'salonCard' in value &&
    typeof value.salonCard === 'object' &&
    value.salonCard !== null
  );
}
