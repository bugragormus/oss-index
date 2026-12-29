# Architecture Decision Records (ADRs)

## ADR-001: Cloudflare Static Assets over Cloud Run
- **Decision**: Deploy to Cloudflare (`oss.bugragormus.dev`) as a static Astro site.
- **Context**: `swiss/index` updates slowly (weekly cadence). Running an always-on Cloud Run container or database adds complexity and cost with zero benefit in v1.
- **Consequences**: `$0` hosting, global edge latency, seamless fit with existing `*.bugragormus.dev` sites, already-authenticated `wrangler`.

## ADR-002: Zero-Key Local Enrichment Default + Optional BYOK CLI
- **Decision**: Default `--enrich=local` runs deterministically with zero API keys; optional `--enrich=llm` supports BYOK `GEMINI_API_KEY` at build/batch time.
- **Context**: Project owner prefers not to bind personal paid API keys or expose key prompts in the live UI.
- **Consequences**: Anyone can clone, run, and deploy out of the box with zero cost. Forks wanting LLM-rewritten summaries can opt in cleanly via `.env`.

## ADR-003: Client-Side MiniSearch + Bilingual Intent Synonyms
- **Decision**: Use MiniSearch (~7 KB) with weighted fields and a curated EN/TR synonym map instead of a server-side vector DB.
- **Context**: Total catalog size across Swiss public `publiccode.yml` repos is well under a few hundred entries — ideal for instant in-browser search.
- **Consequences**: `<5ms` keystroke search, offline-friendly, zero runtime API latency or cost.

## ADR-004: Public Repository with MIT License
- **Decision**: Publish `bugragormus/oss-index` as a public MIT-licensed repository.
- **Context**: Portfolio piece aligned with Swiss open-source culture. We write clean-room code reading public `publiccode.yml` files without copying `swiss/oss-catalog` (AGPL-3.0).
- **Consequences**: Showcases engineering quality, enables free GitHub Actions weekly sync, and simplifies upstream community collaboration.

## ADR-005: English Primary (`/`), Turkish Secondary (`/tr/`)
- **Decision**: Serve English at root and Turkish under `/tr/` with typed dictionaries.
- **Context**: International reach for Swiss open-source reviewers & recruiters, plus full Turkish support for demos and Turkish users.
