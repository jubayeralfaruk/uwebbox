import { NextRequest, NextResponse } from 'next/server';
import { ResearchRequestSchema, hasNoSqlOperators } from '@/lib/security';
import {
  authenticateRequest,
  checkAiRateLimit,
  evaluateAiAccess,
  extractClientIp,
  registerResearchInteraction,
} from '@/lib/server/auth';
import { formatGeminiError, getGeminiClient } from '@/lib/server/gemini';

export async function POST(req: NextRequest) {
  const session = authenticateRequest(req);
  const access = evaluateAiAccess(session, 'research-create');
  if (!access.allowed || !session) {
    return NextResponse.json(
      { error: access.error || 'Authentication required.' },
      { status: access.status ?? 401 }
    );
  }

  const rl = checkAiRateLimit({
    ip: extractClientIp(req),
    userId: session.sub,
    role: session.role,
    feature: 'research-create',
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

  const parsed = ResearchRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Invalid research prompt.' },
      { status: 400 }
    );
  }

  try {
    const ai = getGeminiClient();
    const prompt = `Conduct thorough, citation-backed technical and market research for UWebBox (a software engineering and e-commerce automation company) on the following topic. Present a clear executive summary, verified findings with source links, and actionable implementation recommendations.\n\nTopic: ${parsed.data.query}`;

    const interaction = await ai.interactions.create({
      agent: 'deep-research-preview-04-2026',
      input: prompt,
      background: true,
      agent_config: {
        type: 'deep-research',
        thinking_summaries: 'auto',
      },
    });

    if (typeof interaction.id === 'string' && interaction.id.length > 0) {
      registerResearchInteraction(interaction.id, session.sub);
    }

    return NextResponse.json(
      {
        interactionId: interaction.id,
        status: interaction.status ?? 'in_progress',
      },
      { status: 202 }
    );
  } catch (err) {
    const mapped = formatGeminiError(err);
    return NextResponse.json({ error: mapped.message }, { status: mapped.status });
  }
}
