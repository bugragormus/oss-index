# Architecture

## High-Level Flow

```mermaid
flowchart LR
  idx["swiss/index README"] --> fetch["scripts/pipeline/fetch.ts"]
  gh["GitHub / GitLab APIs"] --> fetch
  fetch --> raw["data/raw/snapshot.json"]
  raw --> norm["normalize.ts (Zod + YAML)"]
  norm --> report["data/reports/validation.json"]
  norm --> enrich["enrich.ts (local | optional llm)"]
  enrich --> export["public/data/catalog.json + meta.json"]
  export --> astro["Astro 5 Static Build"]
  astro --> cf["Cloudflare Workers Static Assets"]
  cf --> user["Browser (MiniSearch + React Island)"]
```

## Core Principles

1. **Static-First, Zero Backend**: Swiss public OSS catalogs change weekly, not millisecond-by-millisecond. Building a static JSON bundle and indexing it client-side gives `<5ms` search latency, `$0` hosting on Cloudflare, and 100% uptime.
2. **Build-Time Enrichment**: Summarization, category inference, and tagging happen during the pipeline step — never at query time.
3. **Resilient Fallback Chain**:
   - Name: `description.en.localisedName` → `name`
   - Summary: `description.en.shortDescription` → `description.de/fr/it.shortDescription` → first clean sentence of `longDescription` → GitHub repo description
   - Categories: explicit `publiccode.yml` `categories` → inferred categories from keywords/features/repo topics/description
4. **Search Architecture**:
   - Powered by **MiniSearch** on the client.
   - Indexed fields & weights:
     - `name`: `4.0`
     - `tags`: `3.0`
     - `categories`: `2.5`
     - `shortDescription`: `2.2`
     - `organisationName`: `1.8`
     - `useCases`: `1.5`
     - `summary`: `1.4`
     - `repoLanguage`: `1.2`
     - `license`: `1.0`
   - **Bilingual Intent Expansion**: Before querying MiniSearch, user queries are expanded using `src/lib/synonyms.ts` so Turkish or English natural-language intents (e.g. `"ücretsiz fatura"`, `"harita cbs"`, `"kimlik doğrulama"`) match relevant English/German publiccode terminology.
5. **Routing & i18n**:
   - English (primary): `/`, `/tools/[slug]/`, `/sources/`, `/about/`
   - Turkish (secondary): `/tr/`, `/tr/tools/[slug]/`, `/tr/sources/`, `/tr/about/`
   - Shared Astro layouts and React components receive `locale: 'en' | 'tr'` explicitly.
