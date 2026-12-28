import { GoogleGenAI } from '@google/genai';
import { buildStaticSalonCard } from './mock';
import type { HairProvider, ProviderPreviewInput, ProviderPreviewOutput } from './types';
import type { StylingState } from '../../shared/types';

export interface GeminiProviderOptions {
  readonly apiKey: string;
  readonly textModel: string;
  readonly imageModel: string;
}

function parseDataUrl(dataUrl: string): { mimeType: string; base64: string } | null {
  const match = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
  if (!match) return null;
  const mimeType = match[1];
  const base64 = match[2];
  if (!mimeType || !base64) return null;
  return { mimeType, base64 };
}

function describeStylingState(state: StylingState): string {
  switch (state) {
    case 'natural':
      return 'Show the haircut completely natural and air-dried with zero hair wax or heat styling — honest everyday reality.';
    case 'everyday':
      return 'Show the haircut with light 3-minute daily blow-drying and minimal matte product.';
    case 'styled':
      return 'Show the haircut neatly styled for going out (around 10 minutes of blow-drying and product).';
  }
}

/**
 * Google GenAI provider using `gemini-3.1-flash-image` for identity-preserving
 * hair-only editing and `gemini-2.5-flash` for future tailored salon notes.
 */
export class GeminiHairProvider implements HairProvider {
  public readonly name = 'gemini';
  public readonly isMock = false;
  private readonly ai: GoogleGenAI;
  private readonly imageModel: string;

  public constructor(options: GeminiProviderOptions) {
    this.ai = new GoogleGenAI({ apiKey: options.apiKey });
    this.imageModel = options.imageModel;
  }

  public async generatePreview(input: ProviderPreviewInput): Promise<ProviderPreviewOutput> {
    const parsed = parseDataUrl(input.photoDataUrl);
    if (!parsed) {
      throw new Error('Invalid image format. Please upload a JPEG, PNG, or WebP photo.');
    }

    // Strict anti-cheat prompt: lock identity, skin texture, expression, lighting,
    // and background so the preview never fakes "looking better" via beautification.
    const prompt = [
      input.hairstyle.promptTemplate,
      describeStylingState(input.stylingState),
      `Subject hair constraints: ${input.constraints.texture} texture, ${input.constraints.density} density, ${input.constraints.curl} natural curl pattern.`,
      `Target output resolution hint: ${input.resolution}.`,
      'CRITICAL IDENTITY LOCK: Modify ONLY the hair. Preserve the exact same face shape, eyes, nose, lips, skin texture, blemishes, age, glasses/accessories, facial expression, lighting, clothing, and background without beautifying or slimming the face.',
    ].join(' ');

    const response = await this.ai.models.generateContent({
      model: this.imageModel,
      contents: [
        {
          inlineData: {
            mimeType: parsed.mimeType,
            data: parsed.base64,
          },
        },
        { text: prompt },
      ],
    });

    const imagePart = extractFirstImagePart(response);
    if (!imagePart) {
      throw new Error('Gemini did not return an edited image. Please try a clearer front-facing photo.');
    }

    return {
      provider: this.name,
      isMock: false,
      imageDataUrl: `data:${imagePart.mimeType};base64,${imagePart.data}`,
      salonCard: buildStaticSalonCard(input),
      identityCheckStatus: 'pending_client_check',
    };
  }
}

function extractFirstImagePart(
  response: Awaited<ReturnType<GoogleGenAI['models']['generateContent']>>,
): { mimeType: string; data: string } | null {
  const candidates = response.candidates;
  if (!candidates) return null;

  for (const candidate of candidates) {
    const parts = candidate.content?.parts;
    if (!parts) continue;
    for (const part of parts) {
      if (part.inlineData?.data && part.inlineData.mimeType?.startsWith('image/')) {
        return {
          mimeType: part.inlineData.mimeType,
          data: part.inlineData.data,
        };
      }
    }
  }
  return null;
}
