/**
 * HTML structure and accessibility tests for the PDP Hero Banner template.
 */

import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');
const html = readFileSync(resolve(ROOT, 'src/templates/pdp-hero-banner.html'), 'utf8');

describe('HTML — document structure', () => {
  it('starts with DOCTYPE', () => {
    assert.ok(html.trimStart().startsWith('<!DOCTYPE html>'), 'DOCTYPE missing or malformed');
  });

  it('has <html> root element', () => {
    assert.ok(html.includes('<html'), 'Missing <html> element');
  });

  it('has <head> and <body>', () => {
    assert.ok(html.includes('<head>'), 'Missing <head>');
    assert.ok(html.includes('<body>'), 'Missing <body>');
  });

  it('has <title> element', () => {
    assert.ok(html.includes('<title>'), 'Missing <title>');
  });

  it('has viewport meta tag', () => {
    assert.ok(html.includes('name="viewport"'), 'Missing viewport meta tag');
  });

  it('has Open Graph meta tags', () => {
    assert.ok(html.includes('property="og:title"'),       'Missing og:title');
    assert.ok(html.includes('property="og:description"'), 'Missing og:description');
    assert.ok(html.includes('property="og:locale"'),      'Missing og:locale');
  });

  it('has robots noindex (internal asset — not for search indexing)', () => {
    assert.ok(html.includes('name="robots"'), 'Missing robots meta tag');
    assert.ok(html.includes('noindex'),       'Robots should be noindex for internal asset');
  });
});

describe('HTML — semantic elements', () => {
  it('has <section> for hero', () => {
    assert.ok(html.includes('<section'), 'Missing <section> element');
  });

  it('has <footer> for legal disclaimer', () => {
    assert.ok(html.includes('<footer'), 'Missing <footer> element');
  });

  it('has <h1> for product name (sr-only)', () => {
    assert.ok(html.includes('<h1'), 'Missing h1 element');
  });

  it('has role="heading" for visual headline', () => {
    assert.ok(html.includes('role="heading"'), 'Missing role="heading" on headline');
  });

  it('uses <a> for CTA (not <button>)', () => {
    assert.ok(html.includes('<a\n') || html.includes('<a '), 'Missing anchor element for CTA');
  });

  it('CTA has rel="noopener"', () => {
    assert.ok(html.includes('rel="noopener"'), 'CTA link missing rel="noopener"');
  });
});

describe('HTML — accessibility', () => {
  it('all interactive elements have accessible labels', () => {
    const swatchCount = (html.match(/class="colour-swatch"/g) || []).length;
    const labelCount  = (html.match(/aria-label="(Obsidian|Fog|Lavender|Berry)"/g) || []).length;
    assert.equal(labelCount, 4, `Expected 4 colour swatch aria-labels, found ${labelCount}`);
    assert.equal(swatchCount, labelCount, 'Swatch count and aria-label count mismatch');
  });

  it('decorative elements use aria-hidden', () => {
    assert.ok(html.includes('aria-hidden="true"'), 'Decorative elements should use aria-hidden');
  });

  it('hero section has descriptive aria-label', () => {
    assert.ok(html.includes('aria-label="Google Pixel 10a'), 'Hero section aria-label missing');
  });

  it('colour group has role="group" with aria-label', () => {
    assert.ok(html.includes('role="group"'), 'Colour picker should use role="group"');
    assert.ok(html.includes('aria-label="Available colours"'), 'Colour group aria-label missing');
  });

  it('spec chips have a wrapping aria-label', () => {
    assert.ok(html.includes('aria-label="Key specifications"'),
      'Spec chips container missing aria-label');
  });
});

describe('HTML — data attributes (pipeline tracking)', () => {
  it('has data-brief-id', () => {
    assert.ok(html.includes('data-brief-id='), 'Missing data-brief-id');
  });

  it('has data-channel', () => {
    assert.ok(html.includes('data-channel='), 'Missing data-channel');
  });

  it('has data-market', () => {
    assert.ok(html.includes('data-market='), 'Missing data-market');
  });

  it('has data-locale', () => {
    assert.ok(html.includes('data-locale='), 'Missing data-locale');
  });

  it('has data-cta on primary CTA', () => {
    assert.ok(html.includes('data-cta="primary"'), 'Missing data-cta on primary CTA');
  });
});

describe('HTML — brand elements', () => {
  it('includes Google G SVG logo', () => {
    assert.ok(html.includes('class="google-g"'), 'Missing Google G logo');
  });

  it('references Google brand colour (#4285F4)', () => {
    assert.ok(html.includes('#4285F4') || html.includes('4285F4'),
      'Google Blue #4285F4 not referenced');
  });

  it('includes all 4 device colour swatches', () => {
    assert.ok(html.includes('data-colour="obsidian"'),  'Obsidian swatch missing');
    assert.ok(html.includes('data-colour="fog"'),       'Fog swatch missing');
    assert.ok(html.includes('data-colour="lavender"'),  'Lavender swatch missing');
    assert.ok(html.includes('data-colour="berry"'),     'Berry swatch missing');
  });
});
