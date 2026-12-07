import { GoogleGenAI } from '@google/genai';

export function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error(
      'GEMINI_API_KEY is not configured. Add a billing-enabled Gemini API key in Settings > Secrets to run Deep Research and High-Thinking analysis.'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

export function formatGeminiError(err: unknown): {
  status: number;
  message: string;
} {
  const raw = err instanceof Error ? err.message : String(err);
  const lower = raw.toLowerCase();

  if (
    lower.includes('permission_denied') ||
    lower.includes('api_key_invalid') ||
    lower.includes('403')
  ) {
    return {
      status: 503,
      message:
        'AI provider credentials are unavailable or lack permission. Please contact the site administrator.',
    };
  }
  if (lower.includes('resource_exhausted') || lower.includes('429')) {
    return {
      status: 429,
      message:
        'AI provider quota limit reached. Please wait a moment and try again.',
    };
  }
  if (lower.includes('gemini_api_key is not configured')) {
    return {
      status: 503,
      message:
        'The UWebBox AI Lab is not configured on this server yet. Please contact the administrator.',
    };
  }
  return {
    status: 502,
    message: 'AI processing failed due to an upstream provider error. Please try again later.',
  };
}
