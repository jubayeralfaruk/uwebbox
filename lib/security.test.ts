import test from 'node:test';
import assert from 'node:assert/strict';
import {
  InquiryCreateSchema,
  SlidingWindowFirewall,
  hasNoSqlOperators,
} from './security';

test('blocks nested NoSQL operators and prototype pollution keys', () => {
  assert.equal(hasNoSqlOperators({ email: { $gt: '' } }), true);
  assert.equal(hasNoSqlOperators({ items: [{ $ne: null }] }), true);
  assert.equal(hasNoSqlOperators(JSON.parse('{"__proto__": {"admin": true}}')), true);
  assert.equal(hasNoSqlOperators({ email: 'founder@uwebbox.com', count: 3 }), false);
});

test('enforces sliding-window firewall rate limiting and resets after window', () => {
  const fw = new SlidingWindowFirewall(2, 1000);
  assert.equal(fw.check('10.0.0.1', 100).allowed, true);
  assert.equal(fw.check('10.0.0.1', 200).allowed, true);
  const blocked = fw.check('10.0.0.1', 300);
  assert.equal(blocked.allowed, false);
  assert.ok(blocked.retryAfterSec >= 1);

  // Separate client IP unaffected
  assert.equal(fw.check('10.0.0.2', 300).allowed, true);
  // Window expires for first IP
  assert.equal(fw.check('10.0.0.1', 1200).allowed, true);
});

test('validates inquiry schema and rejects incomplete briefs', () => {
  const invalid = InquiryCreateSchema.safeParse({
    name: 'A',
    email: 'not-an-email',
    phone: '123',
    serviceInterest: 'Web',
    message: 'short',
  });
  assert.equal(invalid.success, false);

  const valid = InquiryCreateSchema.safeParse({
    name: 'Jubayer Faruk',
    email: 'founder@uwebbox.com',
    phone: '01711000222',
    company: 'UWebBox',
    serviceInterest: 'Meta AI Comment Shield',
    message: 'Need automated Facebook comment moderation and courier fraud API.',
  });
  assert.equal(valid.success, true);
});
