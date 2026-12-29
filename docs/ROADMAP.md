# Roadmap

Keep this checklist updated at the end of every session so any future chat or agent knows the exact state of the project.

## v1 (Current Milestone)
- [x] Inspect `swiss/oss-catalog`, `swiss/index`, and real `publiccode.yml` v0.5.0 files
- [x] Analyze visual DNA of all 4 reference portfolio sites
- [x] Write continuity & architecture docs (`AGENTS.md`, `README.md`, `docs/*`)
- [x] Scaffold Astro 5 + TypeScript + Tailwind v4 + Vitest
- [x] Implement `scripts/pipeline/` (`fetch`, `normalize`, `enrich` local + optional BYOK llm, `export`)
- [x] Run pipeline on real `swiss/index` orgs and save snapshot + validation report (127 tools from 23/59 orgs, 21 validation notes)
- [x] Build design system tokens, header/footer, language switcher (`EN | TR`)
- [x] Build Catalog Explorer (instant search, synonym expansion, multi-facet filters, cards)
- [x] Build Tool Detail page (`/tools/[slug]` & `/tr/tools/[slug]`) with raw `publiccode.yml` viewer
- [x] Build Sources & Data Quality page (`/sources`) and About page (`/about`)
- [x] Add unit tests (normalizer, enrichment, search synonyms)
- [x] Verify `npm run test && npm run check && npm run build` (260 static pages built in 1.43s)
- [x] Add `.github/workflows/sync-catalog.yml` weekly sync workflow
- [x] Create public GitHub repo `bugragormus/oss-index` and push
- [x] Deploy to Cloudflare (`https://oss.bugragormus.dev`)

## v2 (Completed & Future Ideas)
- [x] Pre-computed build-time local embeddings (`Xenova/all-MiniLM-L6-v2`, zero API keys) for semantic "Similar tools"
- [x] Side-by-side comparison mode (up to 3 tools) with floating dark-ink tray & monograph matrix modal
- [x] Interactive Swiss-style proportional Publisher Tier & License distribution bars
- [x] Clean non-hybrid TR summaries with honest `EN` source language badge
- [ ] GitLab org scanning expansion (e.g. `gitlab.com/swiss-armed-forces`, `gitlabext.wsl.ch/safe`)
- [ ] Optional user-exported bookmarks / shortlist comparison view (localStorage only)
- [ ] Data-quality scorecards & direct "Open Fix PR" templates for invalid `publiccode.yml` files
- [ ] Open-source PRs submitted to `opendata-swiss/ogdch-handbook` and `swisstopo/topo-satromo` (branches pushed)
