import { describe, expect, it } from 'vitest';
import { parseSwissIndexOrgs } from '../scripts/pipeline/fetch';
import { normalizeLicenseFamily, normalizeSnapshot, toSlug } from '../scripts/pipeline/normalize';
import { enrichToolLocal } from '../scripts/pipeline/enrich';
import { expandQueryTerms } from '../src/lib/synonyms';
import { createCatalogSearch } from '../src/lib/search';
import type { RawSnapshotItem } from '../src/lib/types';

describe('parseSwissIndexOrgs', () => {
  it('assigns publisher tiers accurately from README sections', () => {
    const md = `
## GitHub Organizations with Federal Ownership or Involvement
* https://github.com/swisstopo
## GitHub Organization of Federal Projects
* https://github.com/swiyu-admin-ch
## GitHub Organizations with Cantonal and Municipal Involvement
* https://github.com/statistikZH
## GitHub Organizations Across Decentralized Units of the Swiss Confederation
* https://github.com/epfl-dlab
`;
    const orgs = parseSwissIndexOrgs(md);
    expect(orgs).toEqual([
      { handle: 'swisstopo', tier: 'federal' },
      { handle: 'swiyu-admin-ch', tier: 'project' },
      { handle: 'statistikZH', tier: 'cantonal-municipal' },
      { handle: 'epfl-dlab', tier: 'academic' },
    ]);
  });
});

describe('normalizeSnapshot & enrichToolLocal', () => {
  const sampleItem: RawSnapshotItem = {
    repoFullName: 'swisstopo/swissgeol-ocr',
    orgHandle: 'swisstopo',
    orgTier: 'federal',
    path: 'publiccode.yml',
    defaultBranch: 'main',
    htmlUrl: 'https://github.com/swisstopo/swissgeol-ocr',
    sourceYamlUrl: 'https://raw.githubusercontent.com/swisstopo/swissgeol-ocr/main/publiccode.yml',
    stars: 42,
    language: 'Python',
    topics: ['ocr', 'pdf'],
    pushedAt: '2026-10-01T12:00:00Z',
    archived: false,
    description: 'OCR pipeline for geological PDFs',
    rawYaml: `
publiccodeYmlVersion: 0.5.0
name: swissgeol-ocr
url: https://github.com/swisstopo/swissgeol-ocr
softwareType: standalone/backend
organisation:
  name: swisstopo
description:
  en:
    shortDescription: End-to-end OCR pipeline from scanned PDF to searchable PDF.
legal:
  license: AGPL-3.0-only
`,
  };

  it('flags missing categories and infers document-management / gis', () => {
    const { tools, issues } = normalizeSnapshot([sampleItem]);
    expect(tools).toHaveLength(1);
    expect(issues.some((i) => i.code === 'missing-categories')).toBe(true);

    const enriched = enrichToolLocal(tools[0]);
    expect(enriched.inferredCategories).toBe(true);
    expect(enriched.categories).toContain('document-management');
    expect(enriched.ai.summary.tr.length).toBeGreaterThan(20);
  });

  it('normalizes SPDX license families and slugs', () => {
    expect(toSlug('statistikZH/leu')).toBe('statistikzh-leu');
    expect(normalizeLicenseFamily('AGPL-3.0-only')).toBe('AGPL');
    expect(normalizeLicenseFamily('Apache-2.0')).toBe('Apache');
    expect(normalizeLicenseFamily('MIT')).toBe('MIT');
  });

  it('expands Turkish natural-language queries and finds matching tools', () => {
    expect(expandQueryTerms('harita CBS')).toContain('gis');
    expect(expandQueryTerms('ücretsiz fatura')).toContain('invoicing');

    const { tools } = normalizeSnapshot([sampleItem]);
    const enriched = tools.map(enrichToolLocal);
    const search = createCatalogSearch(enriched, 'tr');
    const results = search('belge pdf');
    expect(results.map((r) => r.slug)).toContain('swisstopo-swissgeol-ocr');
  });
});
