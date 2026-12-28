import { GeminiHairProvider } from './gemini';
import { MockHairProvider } from './mock';
import type { HairProvider } from './types';
import type { PreviewCacheBucket, PreviewCacheDatabase } from '../security';

export interface WorkerEnv {
  readonly HAIR_PROVIDER?: string;
  readonly GEMINI_API_KEY?: string;
  readonly GEMINI_TEXT_MODEL?: string;
  readonly GEMINI_IMAGE_MODEL?: string;
  readonly TURNSTILE_SECRET_KEY?: string;
  readonly DAILY_FREE_PREVIEWS?: string;
  readonly DB?: D1Database | PreviewCacheDatabase;
  readonly TEMP_PHOTOS?: R2Bucket | PreviewCacheBucket;
  readonly ASSETS?: Fetcher;
}

const DEFAULT_TEXT_MODEL = 'gemini-2.5-flash';
const DEFAULT_IMAGE_MODEL = 'gemini-3.1-flash-image';

/**
 * Resolves the active provider from Worker environment bindings.
 * Defaults safely to `mock` when no key is configured so local dev and forks
 * run immediately without accidentally billing a paid API.
 */
export function resolveHairProvider(env: WorkerEnv): HairProvider {
  const requested = (env.HAIR_PROVIDER ?? 'mock').toLowerCase();

  if (requested === 'gemini' && env.GEMINI_API_KEY && env.GEMINI_API_KEY.trim().length > 0) {
    return new GeminiHairProvider({
      apiKey: env.GEMINI_API_KEY.trim(),
      textModel: env.GEMINI_TEXT_MODEL ?? DEFAULT_TEXT_MODEL,
      imageModel: env.GEMINI_IMAGE_MODEL ?? DEFAULT_IMAGE_MODEL,
    });
  }

  return new MockHairProvider();
}
