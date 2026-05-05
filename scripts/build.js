#!/usr/bin/env node
/**
 * Build script — inlines CSS into the HTML template and writes to dist/
 * Produces a single portable .html file for PDP, CMS, and DAM delivery.
 */

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT      = resolve(__dirname, '..');
const SRC       = resolve(ROOT, 'src');
const DIST      = resolve(ROOT, 'dist');

const briefPath    = resolve(SRC, 'briefs', 'pixel-10a-uk.json');
const templatePath = resolve(SRC, 'templates', 'pdp-hero-banner.html');
const cssPath      = resolve(SRC, 'styles', 'pixel-10a.css');
const outPath      = resolve(DIST, 'pixel-10a-hero-banner.html');

function build() {
  console.log('▶ Brief-to-PDP build starting…');

  // Load sources
  const brief    = JSON.parse(readFileSync(briefPath, 'utf8'));
  let   html     = readFileSync(templatePath, 'utf8');
  const css      = readFileSync(cssPath, 'utf8');

  // Validate brief has required fields before producing output
  validateBriefShape(brief);

  // Inline the CSS (replace external link with <style> block for portability)
  html = html.replace(
    /<link rel="stylesheet" href="\.\.\/styles\/pixel-10a\.css" \/>/,
    `<style>\n${css}\n</style>`
  );

  // Remove font preconnect links (optional for offline DAM use)
  // Stamp build metadata
  const buildStamp = new Date().toISOString();
  html = html.replace(
    /<!-- Brief ID\s*:.*?-->/s,
    `<!-- Built: ${buildStamp} | Brief: ${brief.meta.briefId} | Market: ${brief.meta.market} -->`
  );

  // Ensure dist/ exists
  mkdirSync(DIST, { recursive: true });

  writeFileSync(outPath, html, 'utf8');

  const sizeKb = (Buffer.byteLength(html, 'utf8') / 1024).toFixed(1);
  console.log(`✔ Output: dist/pixel-10a-hero-banner.html (${sizeKb} KB)`);
  console.log(`  Brief ID : ${brief.meta.briefId}`);
  console.log(`  Market   : ${brief.meta.market} (${brief.meta.locale})`);
  console.log(`  Channel  : ${brief.meta.channel}`);
  console.log(`  Launch   : ${brief.meta.launchQuarter}`);
  console.log('✔ Build complete.');
}

function validateBriefShape(brief) {
  const required = [
    ['meta.briefId',           brief?.meta?.briefId],
    ['meta.market',            brief?.meta?.market],
    ['meta.locale',            brief?.meta?.locale],
    ['copy.headline.text',     brief?.copy?.headline?.text],
    ['copy.cta.primary.url',   brief?.copy?.cta?.primary?.url],
    ['legal.requiredDisclaimer', brief?.legal?.requiredDisclaimer],
    ['channel.dimensions',     brief?.channel?.dimensions],
  ];

  const missing = required.filter(([, v]) => !v).map(([k]) => k);
  if (missing.length) {
    throw new Error(`Brief validation failed. Missing fields:\n  ${missing.join('\n  ')}`);
  }

  // Compliance checks
  const headline = brief.copy.headline.text;
  const forbidden = ['best', 'fastest', "world's", 'only'];
  const found = forbidden.filter(w => headline.toLowerCase().includes(w));
  if (found.length) {
    throw new Error(`Legal: headline contains forbidden superlative(s): ${found.join(', ')}`);
  }

  const subheadlineWordCount = brief.copy.subheadline.text.split(/\s+/).length;
  if (subheadlineWordCount > 15) {
    throw new Error(`Copy: subheadline exceeds 15-word limit (${subheadlineWordCount} words)`);
  }

  const headlineWordCount = brief.copy.headline.text.split(/\s+/).length;
  if (headlineWordCount > 8) {
    throw new Error(`Copy: headline exceeds 8-word limit (${headlineWordCount} words)`);
  }
}

build();
