import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_SITE_SETTINGS,
  SiteSettingsUpdateSchema,
  buildSiteJsonLd,
  sanitizeSiteUrl,
  serializeSafeJsonLd,
} from './site-settings';

test('sanitizeSiteUrl allows https/http and blocks unsafe javascript/data schemes', () => {
  assert.equal(
    sanitizeSiteUrl('https://3d.uwebboxx.com/'),
    'https://3d.uwebboxx.com'
  );
  assert.equal(
    sanitizeSiteUrl('javascript:alert(1)', 'https://uwebboxx.com'),
    'https://uwebboxx.com'
  );
  assert.equal(
    sanitizeSiteUrl('data:text/html,<h1>x</h1>', 'https://uwebboxx.com'),
    'https://uwebboxx.com'
  );
});

test('SiteSettingsUpdateSchema rejects unsafe social or subdomain URLs', () => {
  const bad = SiteSettingsUpdateSchema.safeParse({
    openSource3dUrl: 'javascript:void(0)',
  });
  assert.equal(bad.success, false);

  const good = SiteSettingsUpdateSchema.safeParse({
    heroHeadline: 'Modern software systems engineered by UWebBox.',
    openSource3dUrl: 'https://studio.uwebboxx.com',
    supportEmail: 'support@uwebboxx.com',
  });
  assert.equal(good.success, true);
});

test('buildSiteJsonLd includes Web Box & UWebBoxx alternateNames and WebP logo', () => {
  const ld = buildSiteJsonLd(DEFAULT_SITE_SETTINGS);
  const org = ld['@graph'][0] as Record<string, unknown>;
  assert.equal(org.name, 'UWebBox');
  assert.equal(org.legalName, 'UWebBoxx');
  assert.ok(Array.isArray(org.alternateName));
  assert.ok((org.alternateName as string[]).includes('Web Box'));
  assert.ok((org.alternateName as string[]).includes('ওয়েব বক্স'));

  const logo = org.logo as Record<string, unknown>;
  assert.equal(
    logo.url,
    'https://uwebboxx.com/assets/aistudio/uwebbox_logo_bf0c87de.png'
  );

  const serialized = serializeSafeJsonLd({ raw: '</script><script>alert(1)' });
  assert.equal(serialized.includes('</script>'), false);
});
