import { NextRequest, NextResponse } from 'next/server';
import { ThinkingLevel } from '@google/genai';
import { ThinkRequestSchema, hasNoSqlOperators } from '@/lib/security';
import {
  authenticateRequest,
  checkAiRateLimit,
  evaluateAiAccess,
  extractClientIp,
  getApiFirewall,
} from '@/lib/server/auth';
import { formatGeminiError, getGeminiClient } from '@/lib/server/gemini';

const DOMAIN_CONTEXT: Record<string, string> = {
  architecture:
    'Full-stack Next.js, React, Node.js, Express, MongoDB, JWT security, and cloud deployment architecture.',
  'meta-automation':
    'Meta Graph API webhooks, automated Facebook comment hiding, intent classification, comment-to-Messenger inbox routing, and order confirmation.',
  'courier-fraud':
    'Bangladesh courier API integration (Steadfast, Pathao, RedX, Paperfly), cross-courier delivery ratio scoring, and fake-order mitigation.',
  'nextjs-pixel':
    'Next.js storefront engineering with Meta Pixel, server-side Conversions API (CAPI) event deduplication, and conversion rate optimization.',
  'custom-product':
    'Custom B2B software products including digital clinical eye charts, AI voice calling, direct text-to-call pipelines, and browser 3D video tools.',
};

export async function POST(req: NextRequest) {
  const clientIp = extractClientIp(req);
  const ipGate = getApiFirewall().check(`ai:think:raw-ip:${clientIp}`);
  if (!ipGate.allowed) {
    return NextResponse.json(
      { error: `Too many requests from this IP. Retry in ${ipGate.retryAfterSec}s.` },
      {
        status: 429,
        headers: { 'Retry-After': String(ipGate.retryAfterSec) },
      }
    );
  }

  const session = authenticateRequest(req);
  const access = evaluateAiAccess(session, 'think');
  if (!access.allowed || !session) {
    return NextResponse.json(
      { error: access.error || 'Authentication required.' },
      { status: access.status ?? 401 }
    );
  }

  const rl = checkAiRateLimit({
    ip: clientIp,
    userId: session.sub,
    role: session.role,
    feature: 'think',
  });
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `AI request limit exceeded. Retry in ${rl.retryAfterSec}s.` },
      {
        status: 429,
        headers: { 'Retry-After': String(rl.retryAfterSec) },
      }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }

  if (hasNoSqlOperators(body)) {
    return NextResponse.json(
      { error: 'Invalid input payload.' },
      { status: 400 }
    );
  }

  const parsed = ThinkRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Please enter your question.' },
      { status: 400 }
    );
  }

  try {
    const ai = getGeminiClient();
    const focus = DOMAIN_CONTEXT[parsed.data.domain] || DOMAIN_CONTEXT.architecture;

    const response = await ai.models.generateContent({
      model: 'gemini-4-carbon',
      contents: parsed.data.prompt,
      config: {
        systemInstruction: `You are the Principal Solutions Architect at UWebBox, a software engineering and commerce automation company. Focus area: ${focus} Provide a structured, deeply reasoned technical blueprint with concrete architecture steps, security considerations, data schemas, and realistic delivery milestones. Respond in the same language the user writes in (English or Bengali). Keep your answer focused, practical, and well-organized in Markdown.`,
        thinkingConfig: {
          thinkingLevel: ThinkingLevel.HIGH,
        },
      },
    });

    return NextResponse.json({
      answer: response.text ?? '',
      model: 'gemini-4-carbon',
    });
  } catch (err) {
    const mapped = formatGeminiError(err);
    return NextResponse.json({ error: mapped.message }, { status: mapped.status });
  }
}
