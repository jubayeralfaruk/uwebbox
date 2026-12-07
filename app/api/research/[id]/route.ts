import { NextRequest, NextResponse } from 'next/server';
import { ResearchIdSchema } from '@/lib/security';
import {
  authenticateRequest,
  checkAiRateLimit,
  evaluateAiAccess,
  extractClientIp,
  verifyResearchInteractionOwnership,
} from '@/lib/server/auth';
import { formatGeminiError, getGeminiClient } from '@/lib/server/gemini';

interface ProgressStep {
  type: string;
  label: string;
  detail: string;
}

function extractStepsAndOutput(interaction: any): {
  fullReport: string;
  progressSteps: ProgressStep[];
} {
  let fullReport = '';
  const progressSteps: ProgressStep[] = [];
  const steps = Array.isArray(interaction?.steps) ? interaction.steps : [];

  for (const step of steps) {
    if (!step || typeof step !== 'object') continue;

    if (step.type === 'model_output' && Array.isArray(step.content)) {
      for (const part of step.content) {
        if (part?.type === 'text' && typeof part.text === 'string') {
          fullReport += part.text;
        }
      }
    } else if (step.type === 'thought') {
      const summaryText = Array.isArray(step.summary)
        ? step.summary
            .map((c: any) => (typeof c?.text === 'string' ? c.text : ''))
            .join('')
            .trim()
        : '';
      if (summaryText) {
        progressSteps.push({
          type: 'thought',
          label: 'Reasoning',
          detail: summaryText,
        });
      }
    } else if (step.type === 'google_search_call') {
      const queries = Array.isArray(step.arguments?.queries)
        ? step.arguments.queries.join(' · ')
        : typeof step.query === 'string'
        ? step.query
        : 'Searching web sources';
      progressSteps.push({
        type: 'search',
        label: 'Web Search',
        detail: queries,
      });
    } else if (step.type === 'url_context_call') {
      const urls = Array.isArray(step.arguments?.urls)
        ? step.arguments.urls.join(', ')
        : typeof step.url === 'string'
        ? step.url
        : 'Reading reference URL';
      progressSteps.push({
        type: 'url',
        label: 'Source Read',
        detail: urls,
      });
    }
  }

  return { fullReport: fullReport.trim(), progressSteps };
}

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = authenticateRequest(req);
  const access = evaluateAiAccess(session, 'research-poll');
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
    feature: 'research-poll',
  });
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `Polling rate limit exceeded. Retry in ${rl.retryAfterSec}s.` },
      {
        status: 429,
        headers: { 'Retry-After': String(rl.retryAfterSec) },
      }
    );
  }

  const { id } = await context.params;
  const parsedId = ResearchIdSchema.safeParse(id);
  if (!parsedId.success) {
    return NextResponse.json(
      { error: parsedId.error.issues[0]?.message || 'Invalid interaction ID.' },
      { status: 400 }
    );
  }

  const ownership = verifyResearchInteractionOwnership(
    parsedId.data,
    session.sub
  );
  if (!ownership.allowed) {
    return NextResponse.json(
      { error: ownership.error || 'Access denied.' },
      { status: ownership.status ?? 403 }
    );
  }

  try {
    const ai = getGeminiClient();
    const interaction: any = await ai.interactions.get(parsedId.data);
    const { fullReport, progressSteps } = extractStepsAndOutput(interaction);

    return NextResponse.json({
      interactionId: interaction.id,
      status: interaction.status ?? 'in_progress',
      report: fullReport,
      steps: progressSteps,
      error: interaction.error
        ? 'Deep Research could not complete for this request.'
        : null,
    });
  } catch (err) {
    const mapped = formatGeminiError(err);
    return NextResponse.json({ error: mapped.message }, { status: mapped.status });
  }
}
