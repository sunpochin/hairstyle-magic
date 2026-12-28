export type Locale = 'en' | 'zh-TW';

export interface LocalizedText {
  readonly en: string;
  readonly 'zh-TW': string;
}

export type FaceShape = 'oval' | 'round' | 'square' | 'heart' | 'diamond' | 'oblong';
export type HairTexture = 'fine' | 'medium' | 'coarse';
export type HairDensity = 'thin' | 'medium' | 'thick';
export type HairCurl = 'straight' | 'wavy' | 'curly';
export type DailyMinutes = 0 | 3 | 10;
export type StyleGoal = 'safe' | 'refresh' | 'bold';

export interface HairConstraints {
  readonly faceShape: FaceShape;
  readonly texture: HairTexture;
  readonly density: HairDensity;
  readonly curl: HairCurl;
  readonly dailyMinutes: DailyMinutes;
  readonly goal: StyleGoal;
}

export type StyleTier = 'safe' | 'balanced' | 'bold';
export type PreviewResolution = '0.5K' | '1K';
export type StylingState = 'natural' | 'everyday' | 'styled';
export type ClientIdentityStatus =
  | 'aligned'
  | 'slight_drift'
  | 'significant_drift'
  | 'unavailable';

export interface SalonInstructions {
  readonly sidesSpec: LocalizedText;
  readonly topLength: LocalizedText;
  readonly fringeStyle: LocalizedText;
  readonly permAdvice: LocalizedText;
  readonly products: LocalizedText;
  readonly maintenanceNote: LocalizedText;
}

export interface HairstyleSpec {
  readonly id: string;
  readonly category: 'mens' | 'womens' | 'unisex';
  readonly tier: StyleTier;
  readonly name: LocalizedText;
  readonly tagline: LocalizedText;
  readonly bestFaceShapes: readonly FaceShape[];
  readonly avoidFaceShapes: readonly FaceShape[];
  readonly bestTextures: readonly HairTexture[];
  readonly bestDensities: readonly HairDensity[];
  readonly bestCurls: readonly HairCurl[];
  readonly minDailyMinutes: DailyMinutes;
  readonly sideVolumeWarning?: LocalizedText;
  readonly promptTemplate: string;
  readonly salon: SalonInstructions;
}

export interface Recommendation {
  readonly hairstyle: HairstyleSpec;
  readonly score: number;
  readonly reasons: readonly LocalizedText[];
  readonly warnings: readonly LocalizedText[];
}

export interface SalonCard {
  readonly hairstyleId: string;
  readonly hairstyleName: LocalizedText;
  readonly summary: LocalizedText;
  readonly instructions: SalonInstructions;
  readonly tailoredWarnings: readonly LocalizedText[];
  readonly estimatedDailyMinutes: DailyMinutes;
  readonly generatedBy: string;
}

export const REFERENCE_HAIRSTYLE_ID = 'custom-reference';

export interface PreviewRequest {
  readonly photoDataUrl: string;
  readonly hairstyleId: string;
  readonly referencePhotoDataUrl?: string;
  readonly constraints: HairConstraints;
  readonly resolution: PreviewResolution;
  readonly stylingState: StylingState;
  readonly locale: Locale;
  readonly turnstileToken?: string;
}

export interface PreviewResponse {
  readonly provider: string;
  readonly isMock: boolean;
  readonly imageDataUrl: string;
  readonly hairstyleId: string;
  readonly resolution: PreviewResolution;
  readonly stylingState: StylingState;
  readonly salonCard: SalonCard;
  readonly identityCheckStatus: 'skipped_mock' | 'pending_client_check';
  readonly cacheHit?: boolean;
}

export interface HealthResponse {
  readonly status: 'ok';
  readonly provider: string;
  readonly mockMode: boolean;
  readonly hasDatabase: boolean;
  readonly hasTempStorage: boolean;
  readonly hairstyleCount: number;
}
