# AGENTS.md

Instructions for AI coding agents and future chat sessions working on **OSS Index** (`oss.bugragormus.dev`).

## Project Identity

- **Name**: OSS Index (`oss.bugragormus.dev`)
- **Repository**: `https://github.com/bugragormus/oss-index` (public, MIT License)
- **Purpose**: Portfolio-quality discovery & search interface for the Swiss Federal Administration's open source software catalog, built on [`swiss/index`](https://github.com/swiss/index) and the [`publiccode.yml`](https://yml.publiccode.tools/) v0.5.0 standard.
- **Languages**: **English** is primary (`/`). **Turkish** is secondary (`/tr/`).

## Non-Negotiable Rules

1. **Zero Runtime LLM Calls**: Never call any LLM API from the browser or a server route. All enrichment runs at build/batch time via `scripts/pipeline/`.
2. **Zero Required API Keys**: Default pipeline enrichment (`--enrich=local`) MUST work deterministically with zero paid keys. Optional BYOK LLM enrichment (`--enrich=llm`) is CLI/build-time only. Never add a "paste your API key" box to the live UI.
3. **Clean-Room Implementation**: Do not copy source code from `swiss/oss-catalog` (AGPL-3.0-or-later). We only consume publicly published `publiccode.yml` metadata and public GitHub/GitLab repository metadata.
4. **Strict i18n**: Every UI string must live in `src/i18n/en.ts` and `src/i18n/tr.ts`. Never hardcode user-facing copy inside components.
5. **Anti-AI-Slop Design Standard**: Follow `docs/DESIGN_SYSTEM.md` strictly. Warm stone canvas (`#FAF9F6`), crisp `1px` hairlines (`#E5E2DA`), deep ink (`#111113`), **one surgical accent** (`#D64526`), `Geist` + `Geist Mono`. No neon gradients, no blurry background blobs, no heavy drop shadows, no decorative stock clutter.
6. **Commit Hygiene**: Use Conventional Commits (`feat:`, `fix:`, `docs:`, `chore:`, `refactor:`, `test:`).
7. **Secrets Safety**: Never commit `.env`, API keys, or GitHub tokens.

## Key Commands

```bash
npm install                   # Install dependencies
npm run pipeline              # Fetch + normalize + local enrich + export (zero LLM key)
npm run pipeline:cached       # Re-normalize & re-export from cached raw snapshot
npm run pipeline:llm          # Optional BYOK LLM enrichment (requires GEMINI_API_KEY)
npm run dev                   # Start Astro dev server at http://localhost:4321
npm run test                  # Run Vitest unit tests (pipeline, search, synonyms)
npm run check                 # Run Astro/TypeScript checks
npm run build                 # Production static build to ./dist/
npm run preview               # Preview built site locally
```

## Directory Map

```text
├── AGENTS.md                 # This file (rules & continuity)
├── README.md                 # Portfolio overview & quickstart
├── docs/
│   ├── ARCHITECTURE.md       # System design & search architecture
│   ├── DATA_PIPELINE.md      # publiccode.yml v0.5.0 schema, normalization & BYOK contract
│   ├── DESIGN_SYSTEM.md      # Color, type, layout & component rules
│   ├── DECISIONS.md          # ADRs (Cloudflare, MiniSearch, local enrich, MIT)
│   ├── ROADMAP.md            # v1/v2 checklist (keep updated!)
│   └── CONTRIBUTING_UPSTREAM.md
├── scripts/pipeline/         # Fetch, normalize, validate, enrich, export scripts
├── data/
│   ├── raw/                  # Cached raw publiccode.yml snapshot (committed or CI artifact)
│   └── reports/              # Validation report (missing categories, invalid YAML, etc.)
├── public/data/
│   ├── catalog.json          # Final normalized & enriched catalog consumed by UI
│   └── meta.json             # Counts, facets, lastUpdated timestamp
├── src/
│   ├── i18n/                 # Typed EN & TR dictionaries + helpers
│   ├── lib/                  # Types, search engine (MiniSearch), bilingual synonyms
│   ├── layouts/              # BaseLayout (Geist fonts, header, footer, lang switcher)
│   ├── components/           # CatalogExplorer (React island), ToolCard, Header, Footer
│   ├── pages/                # EN routes (/, /tools/[slug], /sources, /about)
│   └── pages/tr/             # TR routes (/tr/, /tr/tools/[slug], /tr/sources, /tr/about)
└── tests/                    # Vitest tests for normalizer, enrichment & search
```

## Before Finishing Any Task

1. Run `npm run test && npm run check && npm run build`.
2. Verify both `/` (EN) and `/tr/` (TR) render cleanly.
3. Update `docs/ROADMAP.md` when completing milestones.
