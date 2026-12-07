import test from 'node:test';
import assert from 'node:assert/strict';
import { NextRequest } from 'next/server';
import {
  BUSINESS_DIVISIONS,
  DRAFT_CASE_STUDY_SLOTS,
  DRAFT_ENGAGEMENT_MODELS,
  DRAFT_INSIGHTS,
  ENGINEERING_PRINCIPLES,
  FUTURE_PRODUCT_RECORDS,
  FUTURE_SERVICE_RECORDS,
} from './ecosystem-catalog';
import { getPublicAiStatus } from './server/ai-provider';
import {
  DEMO_SAMPLE_NUMBERS,
  demoCourierRiskProvider,
  isPredefinedDemoPhone,
} from './courier-risk';
import { POST as courierCheckPost } from '../app/api/courier-check/route';

test('defines all five UWebBox strategic business divisions with unique routes', () => {
  assert.equal(BUSINESS_DIVISIONS.length, 5);
  const names = BUSINESS_DIVISIONS.map((d) => d.name);
  assert.deepEqual(names, [
    'AI & Business Automation',
    'Software & Web Engineering',
    'Commerce Intelligence',
    'Digital Products',
    'Developer Resources & Open Source',
  ]);
  const routes = new Set(BUSINESS_DIVISIONS.map((d) => d.href));
  assert.equal(routes.size, 5);
});

test('maintains structured draft catalogs without live AI activation', () => {
  assert.ok(FUTURE_SERVICE_RECORDS.length >= 3);
  assert.ok(FUTURE_PRODUCT_RECORDS.length >= 3);
  assert.equal(ENGINEERING_PRINCIPLES.length, 4);
  assert.ok(DRAFT_ENGAGEMENT_MODELS.length >= 3);
  assert.ok(DRAFT_CASE_STUDY_SLOTS.length >= 3);
  assert.ok(DRAFT_INSIGHTS.length >= 3);

  const aiStatus = getPublicAiStatus();
  assert.equal(aiStatus.liveAiEnabled, false);
  assert.equal(aiStatus.activeProvider, 'none');
  assert.ok(aiStatus.supportedFutureProviders.length >= 4);
});

test('fraud checker enforces predefined fictional sample numbers only and labels demo data', async () => {
  assert.equal(demoCourierRiskProvider.isLive, false);
  assert.equal(isPredefinedDemoPhone('01711000222'), true);
  assert.equal(isPredefinedDemoPhone('01712345678'), false);

  // Predefined fictional sample succeeds
  const okReq = new NextRequest('http://localhost:3000/api/courier-check', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-forwarded-for': '203.0.113.50',
    },
    body: JSON.stringify({ phone: DEMO_SAMPLE_NUMBERS[0].phone }),
  });
  const okRes = await courierCheckPost(okReq);
  assert.equal(okRes.status, 200);
  const okJson = await okRes.json();
  assert.equal(okJson.demoMode, true);
  assert.equal(okJson.notice, 'DEMO — FICTIONAL SAMPLE DATA');
  assert.equal(okJson.report.isDemoOnly, true);
  assert.equal(okJson.report.isPredefinedSample, true);
  assert.ok(Array.isArray(okJson.report.sampleOrderHistory));
  assert.ok(okJson.report.sampleOrderHistory.length > 0);

  // Arbitrary / real phone number is rejected to prevent misleading lookups
  const blockedReq = new NextRequest('http://localhost:3000/api/courier-check', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-forwarded-for': '203.0.113.51',
    },
    body: JSON.stringify({ phone: '01755667788' }),
  });
  const blockedRes = await courierCheckPost(blockedReq);
  assert.equal(blockedRes.status, 400);
  const blockedJson = await blockedRes.json();
  assert.match(blockedJson.error, /DEMO — FICTIONAL SAMPLE DATA ONLY/i);
});
