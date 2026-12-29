import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import type { CatalogMeta, CatalogTool, OrgTier, RawSnapshot } from '../../src/lib/types';
import { fetchSwissCatalogSnapshot } from './fetch';
import { normalizeSnapshot } from './normalize';
import { enrichTools } from './enrich';
import { attachSimilarTools } from './embed';

const RAW_PATH = path.resolve(process.cwd(), 'data/raw/snapshot.json');
const REPORT_PATH = path.resolve(process.cwd(), 'data/reports/validation.json');
const CATALOG_PATH = path.resolve(process.cwd(), 'public/data/catalog.json');
const META_PATH = path.resolve(process.cwd(), 'public/data/meta.json');

function countFacets<T extends string>(values: T[]): { value: T; count: number }[] {
  const counts = new Map<T, number>();
  for (const v of values) {
    if (!v) continue;
    counts.set(v, (counts.get(v) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([value, count]) => ({ value, count }))
    .sort((a, b) => b.count - a.count || a.value.localeCompare(b.value));
}

function buildMeta(snapshot: RawSnapshot, tools: CatalogTool[], enrichmentMode: 'local' | 'llm'): CatalogMeta {
  const orgsWithPubliccode = new Set(tools.map((t) => t.org.handle.toLowerCase()));
  const countIssue = (code: string) => tools.filter((t) => t.qualityIssues.includes(code)).length;

  return {
    generatedAt: new Date().toISOString(),
    sourceIndexUrl: snapshot.sourceIndexUrl,
    totalTools: tools.length,
    totalOrgsScanned: snapshot.orgsScanned.length,
    totalOrgsWithPubliccode: orgsWithPubliccode.size,
    enrichmentMode,
    facets: {
      categories: countFacets(tools.flatMap((t) => t.categories)),
      licenseFamilies: countFacets(tools.map((t) => t.licenseFamily)),
      orgTiers: countFacets(tools.map((t) => t.org.tier as OrgTier)),
      softwareTypes: countFacets(tools.map((t) => t.softwareType ?? 'unknown').filter((v) => v !== 'unknown')),
      languages: countFacets(tools.flatMap((t) => t.availableLanguages)),
      repoLanguages: countFacets(tools.map((t) => t.repo.language ?? '').filter(Boolean)),
    },
    validationSummary: {
      totalIssues: tools.reduce((sum, t) => sum + t.qualityIssues.length, 0),
      missingCategories: countIssue('missing-categories'),
      missingEnglishDescription: countIssue('missing-english-description'),
      missingLicense: countIssue('missing-license'),
      missingShortDescription: countIssue('missing-short-description'),
    },
  };
}

async function main() {
  const args = process.argv.slice(2);
  const useCached = args.includes('--cached');
  const enrichMode: 'local' | 'llm' = args.includes('--enrich=llm') ? 'llm' : 'local';

  let snapshot: RawSnapshot;
  if (useCached && existsSync(RAW_PATH)) {
    console.log(`[pipeline] Reading cached snapshot from ${RAW_PATH}`);
    snapshot = JSON.parse(await readFile(RAW_PATH, 'utf8')) as RawSnapshot;
  } else {
    snapshot = await fetchSwissCatalogSnapshot();
    await mkdir(path.dirname(RAW_PATH), { recursive: true });
    await writeFile(RAW_PATH, JSON.stringify(snapshot, null, 2), 'utf8');
    console.log(`[pipeline] Saved raw snapshot (${snapshot.items.length} repos).`);
  }

  const { tools: normalized, issues } = normalizeSnapshot(snapshot.items);
  const { tools: enriched, usedMode } = await enrichTools(normalized, enrichMode);
  const { tools: withEmbeddings, mode: embedMode } = await attachSimilarTools(enriched);
  const meta = buildMeta(snapshot, withEmbeddings, usedMode);

  await mkdir(path.dirname(REPORT_PATH), { recursive: true });
  await mkdir(path.dirname(CATALOG_PATH), { recursive: true });

  await writeFile(REPORT_PATH, JSON.stringify({ generatedAt: meta.generatedAt, totalIssues: issues.length, issues }, null, 2), 'utf8');
  await writeFile(CATALOG_PATH, JSON.stringify(withEmbeddings, null, 2), 'utf8');
  await writeFile(META_PATH, JSON.stringify(meta, null, 2), 'utf8');

  console.log(
    `[pipeline] Done! ${meta.totalTools} tools from ${meta.totalOrgsWithPubliccode}/${meta.totalOrgsScanned} orgs (enrich=${usedMode}, embed=${embedMode}, validation issues=${issues.length}).`
  );
}

main().catch((err) => {
  console.error('[pipeline] Fatal error:', err);
  process.exit(1);
});
