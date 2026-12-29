# Data Pipeline

## Source of Truth

1. **Publisher Organizations**: Parsed from [`swiss/index/README.md`](https://github.com/swiss/index/blob/main/README.md), grouped into publisher tiers:
   - `federal`: Federal Ownership or Involvement
   - `project`: Federal Projects
   - `cantonal-municipal`: Cantonal and Municipal Involvement
   - `academic`: Decentralized Units (ETHZ, EPFL, etc.)
2. **Software Metadata**: `publiccode.yml` (v0.5.0 standard, also tolerating older `0.2.x`–`0.4.x` files) discovered via GitHub Code Search API (`filename:publiccode.yml org:<org>`).
3. **Repository Metadata**: Stars, primary programming language, default branch, `pushed_at`, `archived`, `topics`, and repository description from GitHub REST API.

## Normalization Rules (`scripts/pipeline/normalize.ts`)

- **Slug**: Stable URL-safe slug derived from `<org>-<repo>` (lowercase).
- **Name**: Prefers `description.en.localisedName` when `name` is non-English or verbose (e.g., `statistikZH/leu`).
- **License**: Normalizes SPDX identifiers (`AGPL-3.0-only`, `AGPL-3.0-or-later`, `MIT`, `Apache-2.0`, `BSD-3-Clause`, `GPL-3.0-or-later`, `EUPL-1.2`, etc.) and maps them to a concise license family (`MIT`, `Apache`, `GPL/AGPL`, `BSD`, `MPL`, `EUPL`, `Other`).
- **Languages**: Combines `localisation.availableLanguages` and keys present in `description`.
- **Validation**: Records non-fatal issues into `data/reports/validation.json`:
  - `missing-categories` (e.g. `swisstopo/swissgeol-ocr`)
  - `missing-english-description`
  - `missing-license`
  - `missing-short-description`
  - `invalid-yaml`

## Enrichment Modes (`scripts/pipeline/enrich.ts`)

### 1. Default: `--enrich=local` (Zero API Keys)
100% deterministic local enrichment:
- Produces crisp `summary.{en,tr}` (cleaned `shortDescription` or first meaningful sentence; Turkish keeps technical terms and pairs localized category/type framing when no native TR text exists).
- Infers missing `categories` using keyword matching across `name`, `description`, `features`, and repo `topics` (e.g. `ocr`/`pdf`/`tesseract` → `document-management`, `gis`/`geojson`/`map` → `geographic-information-systems`).
- Extracts 3–6 normalized searchable `tags` (lowercased, deduplicated).
- Builds 2–3 practical `useCases.{en,tr}` grounded in `features`, `softwareType`, `intendedAudience.scope`, and `categories`.

### 2. Optional BYOK: `--enrich=llm`
- Reads `GEMINI_API_KEY` (or optional `OPENAI_API_KEY`) from environment.
- Computes `sha256` hash of the normalized `publiccode.yml` + repo description.
- Checks `data/cache/llm-enrichment.json`; skips unchanged tools so re-runs only process new or modified repos.
- Never runs in the browser or on deployed servers.

## Refresh Cadence

A scheduled GitHub Actions workflow (`.github/workflows/sync-catalog.yml`) runs weekly (`--enrich=local` by default), regenerates `public/data/catalog.json` + `public/data/meta.json`, and commits updated snapshots when changes occur (triggering automatic Cloudflare deployment).
