import { NextRequest, NextResponse } from 'next/server';
import { getStorageMode, hasAnyAdminUser } from '@/lib/server/mongodb';
import {
  authenticateRequest,
  extractClientIp,
  getApiFirewall,
  getConfiguredAdminEmail,
  isEnvAdminAuthMisconfigured,
  isEnvAdminPasscodeConfigured,
} from '@/lib/server/auth';
import { isSmtpConfigured } from '@/lib/server/mailer';

export async function GET(req: NextRequest) {
  const fw = getApiFirewall().check(`auth-status:${extractClientIp(req)}`);
  if (!fw.allowed) {
    return NextResponse.json(
      { error: `Rate limit exceeded. Retry in ${fw.retryAfterSec}s.` },
      { status: 429 }
    );
  }

  const adminExists = await hasAnyAdminUser();
  const hasEnvAdminPasscode = isEnvAdminPasscodeConfigured();
  const needsAdminSetup = !hasEnvAdminPasscode && !adminExists;

  const session = authenticateRequest(req);
  if (!session || session.role !== 'admin') {
    return NextResponse.json({
      needsAdminSetup,
    });
  }

  const storageMode = await getStorageMode();
  return NextResponse.json({
    needsAdminSetup,
    hasEnvAdminPasscode,
    adminEmailConfigured: Boolean(getConfiguredAdminEmail()),
    envAdminMisconfigured: isEnvAdminAuthMisconfigured(),
    googleClientConfigured: Boolean(process.env.GOOGLE_CLIENT_ID?.trim()),
    jwtSecretConfigured: Boolean(
      process.env.JWT_SECRET && process.env.JWT_SECRET.trim().length >= 16
    ),
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
    storageMode,
    smtpConfigured: isSmtpConfigured(),
  });
}
