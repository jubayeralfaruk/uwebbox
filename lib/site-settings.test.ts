import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_SITE_SETTINGS,
  PRIMARY_SITE_URL,
  PRIMARY_SUPPORT_EMAIL,
  SiteSettingsUpdateSchema,
  buildCanonicalUrl,
  buildSiteJsonLd,
  normalizeOptionalExternalUrl,
  normalizePrimaryCanonicalUrl,
  sanitizeSiteUrl,
  serializeSafeJsonLd,
} from './site-settings';

test('sanitizeSiteUrl allows https/http and blocks unsafe javascript/data schemes', () => {
  assert.equal(
    sanitizeSiteUrl('https://uwebbox.com/'),
    'https://uwebbox.com'
  );
  assert.equal(
    sanitizeSiteUrl('javascript:alert(1)', PRIMARY_SITE_URL),
    PRIMARY_SITE_URL
  );
  assert.equal(
    sanitizeSiteUrl('data:text/html,<h1>x</h1>', PRIMARY_SITE_URL),
    PRIMARY_SITE_URL
  );
});

test('normalizePrimaryCanonicalUrl upgrades legacy uwebboxx.com URLs to https://uwebbox.com', () => {
  assert.equal(
    normalizePrimaryCanonicalUrl('https://uwebboxx.com'),
    'https://uwebbox.com'
  );
  assert.equal(buildCanonicalUrl('/services'), 'https://uwebbox.com/services');
  assert.equal(normalizeOptionalExternalUrl('https://3d.uwebboxx.com'), '');
});

test('SiteSettingsUpdateSchema rejects unsafe social or subdomain URLs and accepts empty optional links', () => {
  const bad = SiteSettingsUpdateSchema.safeParse({
    openSource3dUrl: 'javascript:void(0)',
  });
  assert.equal(bad.success, false);

  const good = SiteSettingsUpdateSchema.safeParse({
    heroHeadline: 'Modern software systems engineered by UWebBox.',
    openSource3dUrl: '',
    supportEmail: PRIMARY_SUPPORT_EMAIL,
  });
  assert.equal(good.success, true);
});

test('buildSiteJsonLd includes Organization & WebSite on primary domain without global FAQPage', () => {
  const ld = buildSiteJsonLd(DEFAULT_SITE_SETTINGS);
  assert.equal(ld['@graph'].length, 2);

  const org = ld['@graph'][0] as Record<string, unknown>;
  assert.equal(org.name, 'UWebBox');
  assert.equal(org.legalName, 'UWebBox');
  assert.equal(org.url, 'https://uwebbox.com');
  assert.equal(org.email, 'support@uwebbox.com');
  assert.ok(Array.isArray(org.sameAs));
  assert.ok((org.sameAs as string[]).includes('https://www.facebook.com/uwebbox'));
  assert.ok((org.sameAs as string[]).includes('https://www.linkedin.com/company/uwebbox'));
  assert.ok(Array.isArray(org.alternateName));
  assert.ok((org.alternateName as string[]).includes('Web Box'));
  assert.ok((org.alternateName as string[]).includes('ওয়েব বক্স'));
  assert.equal((org.alternateName as string[]).includes('UWebBoxx'), false);

  const logo = org.logo as Record<string, unknown>;
  assert.equal(
    logo.url,
    'https://uwebbox.com/assets/aistudio/uwebbox_logo_bf0c87de.png'
  );

  const serialized = serializeSafeJsonLd({ raw: '</script><script>alert(1)' });
  assert.equal(serialized.includes('</script>'), false);
});
