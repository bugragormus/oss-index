# Contributing Upstream

OSS Index automatically produces a data-quality report at `data/reports/validation.json` whenever the pipeline runs. This turns the project into a practical way to contribute back to the Swiss open-source ecosystem.

## 1. Fix Missing or Invalid `publiccode.yml` Metadata (Highest Impact)
Common real-world issues detected by our Zod validator:
- Missing `categories` (e.g. `swisstopo/swissgeol-ocr`)
- Missing `description.en` or `localisedName` when `name` is in German/French/Italian
- Missing or non-SPDX `legal.license`
- Outdated `publiccodeYmlVersion`

Workflow:
1. Check `data/reports/validation.json`.
2. Fork the target repository and validate your edited `publiccode.yml` with the [publiccode editor](https://www.opensource.admin.ch/de/editor).
3. Submit a small, focused PR using Conventional Commits (`chore: add categories to publiccode.yml`).

## 2. Add Missing Organizations to `swiss/index`
If you discover a Swiss federal, cantonal, or municipal GitHub/GitLab organization not listed in [`swiss/index`](https://github.com/swiss/index), open a PR adding it alphabetically in the right section.

## 3. Contribute Code to `swiss/oss-catalog`
Per their `CONTRIBUTING.md`:
- Fork `github.com/swiss/oss-catalog` and branch from `main`.
- UI changes must follow the [Swiss Federal Design System](https://github.com/swiss/designsystem).
- Run `pnpm scope:client test` and `pnpm scope:client typecheck`.
- Use Conventional Commits.
- Note: `swiss/oss-catalog` is licensed **AGPL-3.0-or-later**.
