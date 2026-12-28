import type {
  HairConstraints,
  HairstyleSpec,
  Locale,
  PreviewResolution,
  SalonCard,
  StylingState,
} from '../../shared/types';

export interface ProviderPreviewInput {
  readonly photoDataUrl: string;
  readonly referencePhotoDataUrl?: string;
  readonly hairstyle: HairstyleSpec;
  readonly constraints: HairConstraints;
  readonly resolution: PreviewResolution;
  readonly stylingState: StylingState;
  readonly locale: Locale;
}

export interface ProviderPreviewOutput {
  readonly provider: string;
  readonly isMock: boolean;
  readonly imageDataUrl: string;
  readonly salonCard: SalonCard;
  readonly identityCheckStatus: 'skipped_mock' | 'pending_client_check';
}

/**
 * Pluggable AI backend contract.
 * Implement this interface to add HairFastGAN, Stable-Hair, FLUX Kontext,
 * OpenAI GPT Image, or a self-hosted ComfyUI worker without changing the UI.
 */
export interface HairProvider {
  readonly name: string;
  readonly isMock: boolean;
  generatePreview(input: ProviderPreviewInput): Promise<ProviderPreviewOutput>;
}
