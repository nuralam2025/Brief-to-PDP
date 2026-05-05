/**
 * Compliance test suite — validates brief JSON and built HTML against
 * legal rules defined in GBR-PIX10A-2026-001.
 */

import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');

const brief   = JSON.parse(readFileSync(resolve(ROOT, 'src/briefs/pixel-10a-uk.json'), 'utf8'));
const htmlSrc = readFileSync(resolve(ROOT, 'src/templates/pdp-hero-banner.html'), 'utf8');

// ── Brief schema ──────────────────────────────────────────────────────────────

describe('Brief JSON — schema', () => {
  it('has required meta fields', () => {
    assert.ok(brief.meta.briefId,       'briefId missing');
    assert.ok(brief.meta.market,        'market missing');
    assert.ok(brief.meta.locale,        'locale missing');
    assert.ok(brief.meta.status,        'status missing');
    assert.ok(brief.meta.channel,       'channel missing');
    assert.ok(brief.meta.launchQuarter, 'launchQuarter missing');
  });

  it('has approved status', () => {
    assert.equal(brief.meta.status, 'APPROVED_FOR_PIPELINE');
  });

  it('has product details', () => {
    assert.ok(brief.product.name,      'product name missing');
    assert.ok(brief.product.priceFrom, 'priceFrom missing');
    assert.ok(Array.isArray(brief.product.colors) && brief.product.colors.length > 0, 'colors missing');
  });

  it('has all 4 product colours (Obsidian, Fog, Lavender, Berry)', () => {
    const names = brief.product.colors.map(c => c.name);
    assert.ok(names.includes('Obsidian'), 'Obsidian missing');
    assert.ok(names.includes('Fog'),      'Fog missing');
    assert.ok(names.includes('Lavender'), 'Lavender missing');
    assert.ok(names.includes('Berry'),    'Berry missing');
  });

  it('has feature hierarchy with 5 entries', () => {
    assert.equal(brief.featureHierarchy.length, 5);
  });

  it('has battery as #1 feature', () => {
    assert.equal(brief.featureHierarchy[0].rank, 1);
    assert.match(brief.featureHierarchy[0].title, /battery/i);
  });

  it('has channel dimensions of 1440×600', () => {
    assert.equal(brief.channel.dimensions.width,  1440);
    assert.equal(brief.channel.dimensions.height, 600);
  });
});

// ── Copy compliance ───────────────────────────────────────────────────────────

describe('Brief JSON — copy compliance (legal rules)', () => {
  const FORBIDDEN_SUPERLATIVES = ['best', 'fastest', "world's", 'only'];

  it('headline is within 8-word limit', () => {
    const words = brief.copy.headline.text.trim().split(/\s+/).length;
    assert.ok(words <= 8, `Headline is ${words} words — limit is 8`);
  });

  it('subheadline is within 15-word limit', () => {
    const words = brief.copy.subheadline.text.trim().split(/\s+/).length;
    assert.ok(words <= 15, `Subheadline is ${words} words — limit is 15`);
  });

  it('headline contains no forbidden superlatives', () => {
    const h = brief.copy.headline.text.toLowerCase();
    for (const word of FORBIDDEN_SUPERLATIVES) {
      assert.ok(!h.includes(word), `Forbidden word "${word}" found in headline`);
    }
  });

  it('subheadline mentions battery (30+) or price (£499)', () => {
    const sub = brief.copy.subheadline.text;
    assert.ok(sub.includes('30+') || sub.includes('£499'),
      'Subheadline must reference 30+ hrs battery or £499 price');
  });

  it('required disclaimer includes "Subject to availability"', () => {
    assert.match(brief.legal.requiredDisclaimer, /subject to availability/i);
  });

  it('copy contains no competitor brand mentions', () => {
    const allCopy = [
      brief.copy.headline.text,
      brief.copy.subheadline.text,
      brief.copy.bodyCopy.text,
    ].join(' ').toLowerCase();

    const competitors = ['samsung', 'apple', 'iphone', 'galaxy', 'oneplus', 'xiaomi', 'huawei'];
    for (const brand of competitors) {
      assert.ok(!allCopy.includes(brand), `Competitor brand "${brand}" found in copy`);
    }
  });

  it('CTA primary URL points to Google Store GB', () => {
    assert.match(brief.copy.cta.primary.url, /store\.google\.com\/gb/);
  });
});

// ── HTML template compliance ──────────────────────────────────────────────────

describe('HTML template — structure', () => {
  it('declares lang="en-GB"', () => {
    assert.ok(htmlSrc.includes('lang="en-GB"'), 'lang attribute must be en-GB');
  });

  it('includes brief ID data attribute', () => {
    assert.ok(htmlSrc.includes('data-brief-id="GBR-PIX10A-2026-001"'),
      'Missing brief ID data attribute');
  });

  it('contains required disclaimer text', () => {
    assert.ok(htmlSrc.toLowerCase().includes('subject to availability'),
      'Required disclaimer "Subject to availability" missing from HTML');
  });

  it('contains no forbidden superlatives in visible copy', () => {
    // Strip HTML tags for text-only check
    const textContent = htmlSrc.replace(/<[^>]+>/g, ' ').toLowerCase();
    const forbidden   = ['best battery', "world's", 'fastest'];
    for (const phrase of forbidden) {
      assert.ok(!textContent.includes(phrase),
        `Forbidden phrase "${phrase}" found in HTML text`);
    }
  });

  it('contains no competitor brand names', () => {
    const lower = htmlSrc.toLowerCase();
    const competitors = ['samsung', 'apple', 'iphone', 'galaxy'];
    for (const brand of competitors) {
      assert.ok(!lower.includes(brand), `Competitor "${brand}" found in HTML`);
    }
  });

  it('CTA link points to correct Google Store URL', () => {
    assert.ok(htmlSrc.includes('store.google.com/gb/product/pixel_10a'),
      'Primary CTA URL incorrect or missing');
  });

  it('has accessible aria-label on hero section', () => {
    assert.ok(htmlSrc.includes('aria-label="Google Pixel 10a'), 'Missing aria-label on hero');
  });

  it('has aria-label on CTA link', () => {
    assert.ok(htmlSrc.includes('aria-label="Pre-order Google Pixel 10a'),
      'Missing aria-label on CTA link');
  });

  it('colour swatches have aria-label attributes', () => {
    const colourNames = ['Obsidian', 'Fog', 'Lavender', 'Berry'];
    for (const name of colourNames) {
      assert.ok(htmlSrc.includes(`aria-label="${name}"`),
        `Missing aria-label for colour swatch: ${name}`);
    }
  });

  it('spec chips are present for all key specs', () => {
    const specs = ['Actua', 'Tensor G4', '8 GB RAM', 'IP68', '5G'];
    for (const spec of specs) {
      assert.ok(htmlSrc.includes(spec), `Spec chip missing: ${spec}`);
    }
  });
});

// ── Channel spec ─────────────────────────────────────────────────────────────

describe('HTML template — channel specification', () => {
  it('defines hero at 1440px width', () => {
    assert.ok(htmlSrc.includes('1440px') || htmlSrc.includes('var(--hero-width)'),
      'Hero width 1440px not defined');
  });

  it('has UTF-8 charset declaration', () => {
    assert.ok(htmlSrc.includes('charset="UTF-8"'), 'charset UTF-8 missing');
  });

  it('has meta description', () => {
    assert.ok(htmlSrc.includes('<meta name="description"'), 'meta description missing');
  });
});
