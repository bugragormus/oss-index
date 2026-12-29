import MiniSearch from 'minisearch';
import type { CatalogTool, Locale } from './types';
import { expandQueryTerms } from './synonyms';

export interface SearchDocument {
  id: string;
  name: string;
  originalName: string;
  tags: string;
  categories: string;
  shortDescription: string;
  summary: string;
  useCases: string;
  organisationName: string;
  orgHandle: string;
  repoLanguage: string;
  license: string;
  licenseFamily: string;
  softwareType: string;
  features: string;
}

export function createCatalogSearch(tools: CatalogTool[], locale: Locale) {
  const ms = new MiniSearch<SearchDocument>({
    fields: [
      'name',
      'originalName',
      'tags',
      'categories',
      'shortDescription',
      'summary',
      'useCases',
      'organisationName',
      'orgHandle',
      'repoLanguage',
      'license',
      'licenseFamily',
      'softwareType',
      'features',
    ],
    storeFields: ['id'],
    searchOptions: {
      prefix: true,
      fuzzy: 0.15,
      combineWith: 'OR',
      boost: {
        name: 5.0,
        originalName: 2.5,
        tags: 3.5,
        categories: 3.0,
        shortDescription: 2.4,
        organisationName: 1.8,
        orgHandle: 1.6,
        useCases: 1.6,
        summary: 1.4,
        features: 1.3,
        repoLanguage: 1.2,
        license: 1.1,
        licenseFamily: 1.0,
        softwareType: 1.0,
      },
    },
  });

  const docs: SearchDocument[] = tools.map((tool) => ({
    id: tool.id,
    name: tool.name,
    originalName: tool.originalName,
    tags: tool.ai.tags.join(' '),
    categories: tool.categories.map((c) => c.replace(/-/g, ' ')).join(' '),
    shortDescription: tool.shortDescription,
    summary: `${tool.ai.summary[locale]} ${tool.ai.summary.en}`,
    useCases: [...tool.ai.useCases[locale], ...tool.ai.useCases.en].join(' '),
    organisationName: tool.org.name,
    orgHandle: tool.org.handle,
    repoLanguage: tool.repo.language ?? '',
    license: tool.license,
    licenseFamily: tool.licenseFamily,
    softwareType: tool.softwareType ?? '',
    features: tool.features.join(' '),
  }));

  ms.addAll(docs);

  const byId = new Map(tools.map((t) => [t.id, t]));

  return function search(rawQuery: string): CatalogTool[] {
    const trimmed = rawQuery.trim();
    if (!trimmed) return tools;

    const expanded = expandQueryTerms(trimmed);
    const results = ms.search(expanded || trimmed);
    if (results.length === 0) return [];

    // Filter out weak tail matches so searches feel crisp and relevant.
    const topScore = results[0].score;
    const minScore = Math.max(2.0, topScore * 0.22);
    const matched: CatalogTool[] = [];

    for (const r of results) {
      if (r.score < minScore) break;
      const item = byId.get(r.id);
      if (item) matched.push(item);
    }

    return matched;
  };
}
