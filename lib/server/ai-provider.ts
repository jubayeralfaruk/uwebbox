/**
 * Provider-agnostic AI architecture boundary for UWebBox.
 *
 * Business policy (Phase 02):
 * - No paid AI provider is activated by default for the public website.
 * - Keeps the backend ready to plug in Gemini, OpenAI, Anthropic, or self-hosted
 *   inference adapters in a future approved phase without changing UI contracts.
 */

export type AiProviderId = 'none' | 'gemini' | 'openai' | 'anthropic' | 'custom';

export interface AiCompletionRequest {
  prompt: string;
  systemInstruction?: string;
  domain?: string;
  maxTokens?: number;
}

export interface AiCompletionResponse {
  text: string;
  provider: AiProviderId;
  model: string;
}

export interface AiProviderAdapter {
  readonly id: AiProviderId;
  readonly label: string;
  isConfigured(): boolean;
  generate?(request: AiCompletionRequest): Promise<AiCompletionResponse>;
}

export interface PublicAiStatus {
  liveAiEnabled: boolean;
  activeProvider: AiProviderId;
  supportedFutureProviders: Array<{
    id: Exclude<AiProviderId, 'none'>;
    name: string;
    role: string;
  }>;
  policyNote: string;
}

export const FUTURE_AI_PROVIDERS: PublicAiStatus['supportedFutureProviders'] = [
  {
    id: 'gemini',
    name: 'Google Gemini',
    role: 'Long-context reasoning and multimodal document workflows (deferred)',
  },
  {
    id: 'openai',
    name: 'OpenAI',
    role: 'Structured JSON extraction and conversational agents (deferred)',
  },
  {
    id: 'anthropic',
    name: 'Anthropic Claude',
    role: 'Code architecture review and policy-safe technical analysis (deferred)',
  },
  {
    id: 'custom',
    name: 'Self-Hosted / Open Weights',
    role: 'Private VPC deployment for data-sensitive enterprise clients (deferred)',
  },
];

export function getPublicAiStatus(): PublicAiStatus {
  return {
    liveAiEnabled: false,
    activeProvider: 'none',
    supportedFutureProviders: FUTURE_AI_PROVIDERS,
    policyNote:
      'Live public AI execution is intentionally inactive during this development stage. UWebBox maintains a provider-agnostic server boundary so approved models can be enabled later without rebuilding client interfaces.',
  };
}
