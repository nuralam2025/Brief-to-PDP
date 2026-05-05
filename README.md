# Brief-to-PDP — AI Marketing Pipeline

**Google Pixel 10a** · UK · Q2 2026 · Web PDP Hero Banner

> Campaign brief → structured JSON → validated HTML/CSS asset → automated CI/CD delivery to Google Store PDP, CMS, and DAM.

---

## What this is

An AI marketing pipeline that ingests a campaign production brief, validates it against copy rules and legal constraints, and produces a pixel-perfect 1440×600 px PDP Hero Banner asset — ready for Google Store UK.

**Brief ID:** `GBR-PIX10A-2026-001`  
**Status:** `APPROVED_FOR_PIPELINE`  
**Channel:** Web PDP Hero Banner · Desktop only (v1)

---

## Project structure

```
Brief-to-PDP/
├── .github/
│   ├── workflows/
│   │   ├── ci.yml          # Validate → Lint → Test → Build → Security scan
│   │   ├── cd.yml          # Staging → Smoke test → Production deploy
│   │   └── preview.yml     # PR preview builds + automated comments
│   ├── CODEOWNERS
│   └── pull_request_template.md
├── src/
│   ├── briefs/
│   │   └── pixel-10a-uk.json    # Agent 01: structured brief (schema-validated)
│   ├── templates/
│   │   └── pdp-hero-banner.html # Agent 03/05: PDP Hero Banner template
│   └── styles/
│       └── pixel-10a.css        # Brand-aligned CSS with design tokens
├── dist/                        # Built output (git-ignored except .gitkeep)
├── tests/
│   ├── compliance.test.js       # Legal & copy compliance tests
│   └── html.test.js             # HTML structure & a11y tests
├── scripts/
│   ├── build.js                 # Inlines CSS → dist/pixel-10a-hero-banner.html
│   └── validate-brief.js        # Standalone pre-build brief validator
└── package.json
```

---

## Quick start

```bash
npm install

# Validate the brief JSON against schema + legal rules
npm run validate

# Run all compliance + HTML tests
npm test

# Build the self-contained HTML asset into dist/
npm run build

# Lint JS + CSS
npm run lint
```

---

## CI/CD pipeline

### `ci.yml` — triggered on every push and PR

| Stage | What it does |
|-------|-------------|
| **Brief Validation** | Parses brief JSON; checks schema, required fields, legal rules |
| **Lint** | ESLint (JS) + Stylelint (CSS) |
| **Test** | Compliance tests + HTML structure/a11y tests (Node built-in test runner) |
| **Build** | Inlines CSS, stamps build metadata, writes `dist/*.html` |
| **Security Scan** | Trivy FS scan — HIGH/CRITICAL findings uploaded to GitHub Security tab |

### `cd.yml` — triggered on merge to `main`

| Stage | What it does |
|-------|-------------|
| **Production Build** | Full rebuild with brief validation + tests as gates |
| **Deploy → Staging** | Uploads artifact; deploys to staging environment |
| **Smoke Test** | Checks file exists, min size, legal disclaimer, CTA URL |
| **Deploy → Production** | Gated on smoke tests passing; deploys to Google Store PDP |

### `preview.yml` — triggered on PRs to `main`

Builds the asset and posts a PR comment with validation results, test counts, and build size. Updates the comment on re-push (no duplicate comments).

---

## Legal compliance rules (GBR-PIX10A-2026-001)

| Rule | Enforcement |
|------|------------|
| No superlatives ('best', 'fastest', 'only', "world's") | `validate-brief.js` + `compliance.test.js` |
| Must include "Subject to availability." | `validate-brief.js` + `compliance.test.js` |
| Battery claim "30+ hours" permitted (tested data) | Allowed — no enforcement |
| No competitor brand mentions | `validate-brief.js` + `compliance.test.js` |
| Headline ≤ 8 words | `validate-brief.js` + `compliance.test.js` |
| Subheadline ≤ 15 words | `validate-brief.js` + `compliance.test.js` |

---

## Brand guidelines (applied)

| Token | Value |
|-------|-------|
| Google Blue | `#4285F4` |
| Near Black | `#202124` |
| Google Green | `#34A853` |
| Google Yellow | `#FBBC04` |
| Display font | Google Sans Display Bold / DM Sans Bold |
| Body font | Google Sans Text / Nunito |
| Hero dimensions | 1440 × 600 px |
| Margin | 80 px outer |

---

## AI pipeline stages

| Stage | Agent | Output |
|-------|-------|--------|
| 01 Brief Ingestion | Parser | `src/briefs/pixel-10a-uk.json` |
| 02 Layout Generation | Layout agent | Template scaffold |
| 03 Copy Generation | Copy agent | Headline, subhead, body, CTA |
| 04 Asset Curation | Image agent | Device imagery |
| 05 Compliance Check | Legal agent | 8-point audit trail |
| 06 Delivery | Build pipeline | `dist/pixel-10a-hero-banner.html` |
