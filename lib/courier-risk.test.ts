import test from 'node:test';
import assert from 'node:assert/strict';
import {
  classifyDeliveryRisk,
  lookupDemoCourierProfile,
  normalizeBdPhone,
} from './courier-risk';

test('normalizes valid Bangladeshi phone formats to 11 digits', () => {
  assert.equal(normalizeBdPhone('01711000222'), '01711000222');
  assert.equal(normalizeBdPhone('+880 1711-000222'), '01711000222');
  assert.equal(normalizeBdPhone('8801899555111'), '01899555111');
  assert.equal(normalizeBdPhone('01211000222'), null);
  assert.equal(normalizeBdPhone('12345'), null);
});

test('classifies delivery risk levels accurately across thresholds', () => {
  assert.equal(classifyDeliveryRisk(20, 95).riskLevel, 'low');
  assert.equal(classifyDeliveryRisk(15, 68).riskLevel, 'moderate');
  assert.equal(classifyDeliveryRisk(12, 22).riskLevel, 'high');
  assert.equal(classifyDeliveryRisk(0, 0).riskLevel, 'moderate');
});

test('returns deterministic courier risk breakdown for known demo profiles', () => {
  const reliable = lookupDemoCourierProfile('01711000222');
  assert.equal(reliable.riskLevel, 'low');
  assert.equal(reliable.totalOrders, 42);
  assert.equal(reliable.couriers.length, 4);

  const risky = lookupDemoCourierProfile('01899555111');
  assert.equal(risky.riskLevel, 'high');
  assert.ok(risky.overallSuccessRate < 30);
});
