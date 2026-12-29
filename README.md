# OSS Index

A fast, editorial open-source discovery and search interface for software developed by or for the **Swiss Confederation, cantons, municipalities, and federal academic units** — built on [`swiss/index`](https://github.com/swiss/index) and the [`publiccode.yml`](https://yml.publiccode.tools/) v0.5.0 standard.

Live target: **`https://oss.bugragormus.dev`**

## Highlights

- **Real Public Data Pipeline**: Discovers publishers from `github.com/swiss/index`, fetches `publiccode.yml` files and repository metadata, validates against `publiccode.yml` v0.5.0 with Zod, and emits a clean static catalog + data-quality report.
- **Zero-Key Enrichment (with Optional BYOK)**: Default enrichment (`--enrich=local`) runs 100% deterministically with zero API keys — generating clean summaries, inferred missing categories (e.g. `swisstopo/swissgeol-ocr`), tags, and bilingual use cases. Anyone forking the repo can optionally pass `--enrich=llm` with their own `GEMINI_API_KEY` at build time.
- **Instant Bilingual Search**: Client-side [MiniSearch](https://lucaong.github.io/minisearch/) with field weighting, fuzzy matching, and a curated EN/TR intent synonym map (e.g. *"fatura / erp"*, *"harita / cbs"*, *"kimlik doğrulama"*).
- **Editorial Design**: Warm stone canvas, `1px` hairlines, `Geist` + `Geist Mono`, single Swiss-vermilion accent (`#D64526`), zero drop-shadow clutter.
- **Bilingual UI**: English primary (`/`), Turkish secondary (`/tr/`).
- **Raw Artifact Inspection**: Every tool detail page includes a clean toggle to inspect the original `publiccode.yml` source.

## Quickstart

```bash
npm install
npm run pipeline:cached   # Build catalog from included snapshot (no token needed)
npm run dev               # Open http://localhost:4321
```

To pull fresh data directly from GitHub:

```bash
export GITHUB_TOKEN=ghp_...   # optional, recommended to avoid rate limits
npm run pipeline
```

To run optional build-time LLM enrichment (BYOK):

```bash
export GEMINI_API_KEY=...
npm run pipeline:llm
```

## Documentation

- [`AGENTS.md`](AGENTS.md) — Rules & continuity guide for AI agents and contributors
- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — System & search architecture
- [`docs/DATA_PIPELINE.md`](docs/DATA_PIPELINE.md) — Pipeline schema, normalization & enrichment contract
- [`docs/DESIGN_SYSTEM.md`](docs/DESIGN_SYSTEM.md) — Visual tokens, typography & layout principles
- [`docs/DECISIONS.md`](docs/DECISIONS.md) — Architecture Decision Records (ADRs)
- [`docs/ROADMAP.md`](docs/ROADMAP.md) — v1 / v2 status & backlog
- [`docs/CONTRIBUTING_UPSTREAM.md`](docs/CONTRIBUTING_UPSTREAM.md) — Guide for contributing `publiccode.yml` fixes back to Swiss repositories

## Attribution & License

This is an independent, clean-room project licensed under the **MIT License**. It reads publicly available `publiccode.yml` files indexed from [`swiss/index`](https://github.com/swiss/index) and does not copy code from `swiss/oss-catalog` (AGPL-3.0).
