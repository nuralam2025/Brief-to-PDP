#!/usr/bin/env node
/**
 * Brief validation — standalone pre-build compliance checker.
 * Run: node scripts/validate-brief.js [path/to/brief.json]
 */

import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');

const briefFile = process.argv[2]
  || resolve(ROOT, 'src', 'briefs', 'pixel-10a-uk.json');

const FORBIDDEN_WORDS   = ['best', 'fastest', "world's", 'only', 'number one', '#1'];
const REQUIRED_STATUSES = ['APPROVED_FOR_PIPELINE'];

let exitCode = 0;
const errors   = [];
const warnings = [];

function error(msg)   { errors.push(`  ✖ ${msg}`);   exitCode = 1; }
function warn(msg)    { warnings.push(`  ⚠ ${msg}`); }

console.log(`▶ Validating brief: ${briefFile}\n`);

let brief;
try {
  brief = JSON.parse(readFileSync(briefFile, 'utf8'));
} catch (e) {
  console.error(`✖ Failed to parse brief JSON: ${e.message}`);
  process.exit(1);
}

// ── Schema checks ──────────────────────────────────────────
const requiredPaths = [
  'meta.briefId', 'meta.market', 'meta.locale', 'meta.status',
  'meta.channel', 'meta.launchQuarter',
  'product.name', 'product.priceFrom',
  'campaign.keyMessage',
  'copy.headline.text', 'copy.subheadline.text',
  'copy.cta.primary.text', 'copy.cta.primary.url',
  'legal.requiredDisclaimer',
  'channel.dimensions.width', 'channel.dimensions.height',
];

function get(obj, path) {
  return path.split('.').reduce((o, k) => o?.[k], obj);
}

for (const path of requiredPaths) {
  if (!get(brief, path)) error(`Missing required field: ${path}`);
}

// ── Status check ───────────────────────────────────────────
const status = brief?.meta?.status;
if (status && !REQUIRED_STATUSES.includes(status)) {
  error(`Brief status "${status}" is not approved for pipeline. Must be one of: ${REQUIRED_STATUSES.join(', ')}`);
}

// ── Copy compliance ────────────────────────────────────────
const headline    = brief?.copy?.headline?.text || '';
const subheadline = brief?.copy?.subheadline?.text || '';
const bodyText    = brief?.copy?.bodyCopy?.text || '';
const allCopy     = [headline, subheadline, bodyText].join(' ').toLowerCase();

// Forbidden superlatives
for (const word of FORBIDDEN_WORDS) {
  if (allCopy.includes(word.toLowerCase())) {
    error(`Legal: copy contains forbidden word/phrase: "${word}"`);
  }
}

// Word count limits
const headlineWords    = headline.trim().split(/\s+/).length;
const subheadlineWords = subheadline.trim().split(/\s+/).length;

if (headlineWords > 8)    error(`Headline exceeds 8-word limit: ${headlineWords} words`);
if (subheadlineWords > 15) error(`Subheadline exceeds 15-word limit: ${subheadlineWords} words`);

// Disclaimer presence
const disclaimer = brief?.legal?.requiredDisclaimer;
if (disclaimer && !disclaimer.toLowerCase().includes('subject to availability')) {
  error('Legal: required disclaimer must include "Subject to availability."');
}

// Battery claim check
if (headline.includes('30+') || subheadline.includes('30+') || bodyText.includes('30+')) {
  // Permitted — tested data — no action needed
}

// Competitor brand check
const competitorTerms = ['samsung', 'apple', 'iphone', 'galaxy', 'oneplus', 'xiaomi', 'huawei'];
for (const term of competitorTerms) {
  if (allCopy.includes(term)) {
    error(`Legal: copy contains competitor brand mention: "${term}"`);
  }
}

// ── Channel dimension check ────────────────────────────────
const { width, height } = brief?.channel?.dimensions || {};
if (width !== 1440) warn(`Expected channel width 1440px, got: ${width}`);
if (height !== 600)  warn(`Expected channel height 600px, got: ${height}`);

// ── Feature hierarchy check ────────────────────────────────
const features = brief?.featureHierarchy || [];
if (features.length === 0) {
  warn('No feature hierarchy defined — AI brief may be incomplete');
}
if (features[0]?.title && !features[0].title.toLowerCase().includes('battery')) {
  warn('Feature hierarchy: battery should be ranked #1 per campaign objective');
}

// ── Output ─────────────────────────────────────────────────
if (warnings.length) {
  console.log('Warnings:');
  warnings.forEach(w => console.log(w));
  console.log('');
}

if (errors.length) {
  console.log('Errors:');
  errors.forEach(e => console.log(e));
  console.log('');
  console.log(`✖ Brief validation failed (${errors.length} error(s))`);
} else {
  console.log(`✔ Brief validation passed`);
  console.log(`  Brief ID : ${brief.meta.briefId}`);
  console.log(`  Product  : ${brief.product.name}`);
  console.log(`  Market   : ${brief.meta.market} (${brief.meta.locale})`);
  console.log(`  Status   : ${brief.meta.status}`);
  console.log(`  Headline : "${headline}" (${headlineWords} words)`);
}

process.exit(exitCode);
