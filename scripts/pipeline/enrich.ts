import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import type { CatalogTool } from '../../src/lib/types';

const CATEGORY_RULES: { category: string; keywords: string[] }[] = [
  { category: 'geographic-information-systems', keywords: ['gis', 'geo', 'geodata', 'map', 'spatial', 'swisstopo', 'geol', 'geojson', 'ogc', 'borehole'] },
  { category: 'document-management', keywords: ['ocr', 'pdf', 'document', 'scan', 'textract', 'tesseract', 'archive', 'siard'] },
  { category: 'design-system', keywords: ['design system', 'design-system', 'ui component', 'web component', 'storybook', 'css', 'tokens', 'frontend'] },
  { category: 'security', keywords: ['security', 'auth', 'iam', 'oidc', 'sso', 'eiam', 'trust', 'signature', 'crypto', 'cert', 'swiyu', 'wallet'] },
  { category: 'data-collection', keywords: ['data', 'opendata', 'dataset', 'statistics', 'metadata', 'pipeline', 'etl', 'harvest', 'catalog'] },
  { category: 'data-analytics', keywords: ['analytics', 'machine learning', 'ml', 'ai', 'nlp', 'dashboard', 'chart', 'forecast', 'meteo'] },
  { category: 'cloud-infrastructure', keywords: ['gitops', 'kubernetes', 'terraform', 'docker', 'infra', 'devops', 'ci/cd', 'helm'] },
  { category: 'finance', keywords: ['invoice', 'billing', 'erp', 'accounting', 'tax', 'budget', 'finance'] },
  { category: 'collaboration', keywords: ['collaboration', 'portal', 'guideline', 'documentation', 'workflow', 'form', 'cms'] },
];

const CATEGORY_TR_LABEL: Record<string, string> = {
  'geographic-information-systems': 'CBS ve haritalama',
  'document-management': 'belge ve PDF/OCR yönetimi',
  'design-system': 'tasarım sistemi ve UI bileşenleri',
  security: 'güvenlik ve kimlik doğrulama',
  'data-collection': 'veri toplama ve kataloglama',
  'data-analytics': 'veri analitiği ve görselleştirme',
  'cloud-infrastructure': 'bulut ve altyapı otomasyonu',
  finance: 'finans ve muhasebe',
  collaboration: 'işbirliği ve dokümantasyon',
  'website-builder': 'web arayüzü geliştirme',
  other: 'kamu yazılımı',
};

const SOFTWARE_TYPE_TR: Record<string, string> = {
  'standalone/web': 'web uygulaması',
  'standalone/backend': 'backend servisi / API',
  'standalone/desktop': 'masaüstü uygulaması',
  'standalone/mobile': 'mobil uygulama',
  library: 'kütüphane / paket',
  addon: 'eklenti',
};

const SOFTWARE_TYPE_EN: Record<string, string> = {
  'standalone/web': 'web application',
  'standalone/backend': 'backend service / API',
  'standalone/desktop': 'desktop application',
  'standalone/mobile': 'mobile application',
  library: 'reusable library',
  addon: 'add-on / extension',
};

function firstSentence(text: string, maxLen = 190): string {
  const clean = text
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\*\*/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!clean) return '';
  const match = clean.match(/^(.+?[.!?])(\s|$)/);
  const sentence = match ? match[1] : clean;
  if (sentence.length <= maxLen) return sentence;
  return `${sentence.slice(0, maxLen - 1).trimEnd()}…`;
}

export function inferCategories(tool: CatalogTool): string[] {
  const haystack = [
    tool.name,
    tool.originalName,
    tool.shortDescription,
    tool.longDescription,
    ...tool.features,
    ...tool.repo.topics,
    tool.org.handle,
  ]
    .join(' ')
    .toLowerCase();

  const matches: string[] = [];
  for (const rule of CATEGORY_RULES) {
    if (rule.keywords.some((kw) => haystack.includes(kw))) {
      matches.push(rule.category);
    }
    if (matches.length >= 2) break;
  }

  return matches.length > 0 ? matches : ['other'];
}

function buildTags(tool: CatalogTool, categories: string[]): string[] {
  const tags = new Set<string>();
  for (const c of categories) {
    if (c !== 'other') tags.add(c);
  }
  for (const topic of tool.repo.topics.slice(0, 4)) {
    tags.add(topic.toLowerCase());
  }
  if (tool.repo.language) tags.add(tool.repo.language.toLowerCase());
  if (tool.softwareType) tags.add(tool.softwareType.split('/').pop()!.toLowerCase());
  if (tool.licenseFamily !== 'Other') tags.add(tool.licenseFamily.toLowerCase());

  const text = `${tool.name} ${tool.shortDescription} ${tool.features.join(' ')}`.toLowerCase();
  for (const kw of ['ocr', 'pdf', 'gis', 'api', 'cli', 'web-components', 'oidc', 'iam', 'opendata', 'docker', 'kubernetes']) {
    if (text.includes(kw.replace('-', ' ')) || text.includes(kw)) tags.add(kw);
  }

  return [...tags].slice(0, 6);
}

export function enrichToolLocal(tool: CatalogTool): CatalogTool {
  const categories = tool.categories.length > 0 ? tool.categories : inferCategories(tool);
  const inferredCategories = tool.categories.length === 0;

  const baseSummary =
    firstSentence(tool.shortDescription) ||
    firstSentence(tool.longDescription) ||
    firstSentence(tool.repo.description ?? '') ||
    `${tool.name} is an open-source project maintained by ${tool.org.name}.`;

  const typeEn = (tool.softwareType && SOFTWARE_TYPE_EN[tool.softwareType]) || 'open-source tool';
  const typeTr = (tool.softwareType && SOFTWARE_TYPE_TR[tool.softwareType]) || 'açık kaynak araç';
  const primaryCat = categories[0] ?? 'other';
  const catTr = CATEGORY_TR_LABEL[primaryCat] ?? primaryCat.replace(/-/g, ' ');

  const summaryTr = `${tool.org.name} tarafından geliştirilen ${catTr} odaklı ${typeTr}. ${baseSummary}`;

  const useCasesEn: string[] = [];
  const useCasesTr: string[] = [];

  for (const feature of tool.features.slice(0, 3)) {
    const clean = feature.replace(/\.$/, '').trim();
    if (clean.length >= 6 && clean.length <= 120) {
      useCasesEn.push(clean);
      useCasesTr.push(clean);
    }
  }

  if (useCasesEn.length === 0) {
    useCasesEn.push(`Deploy or adapt this ${typeEn} under ${tool.license}`);
    useCasesEn.push(`Reference implementation from ${tool.org.name} (${tool.org.handle})`);
    useCasesTr.push(`${tool.license} lisansı ile kuruma özel olarak kurup uyarlama`);
    useCasesTr.push(`${tool.org.name} (${tool.org.handle}) için referans uygulama incelemesi`);
  }

  return {
    ...tool,
    categories,
    inferredCategories,
    enrichmentMode: 'local',
    ai: {
      summary: {
        en: baseSummary,
        tr: summaryTr,
      },
      tags: buildTags(tool, categories),
      useCases: {
        en: useCasesEn.slice(0, 3),
        tr: useCasesTr.slice(0, 3),
      },
    },
  };
}

interface LlmCacheEntry {
  summary: { en: string; tr: string };
  tags: string[];
  useCases: { en: string[]; tr: string[] };
}

const CACHE_PATH = path.resolve(process.cwd(), 'data/cache/llm-enrichment.json');

async function loadCache(): Promise<Record<string, LlmCacheEntry>> {
  if (!existsSync(CACHE_PATH)) return {};
  try {
    return JSON.parse(await readFile(CACHE_PATH, 'utf8'));
  } catch {
    return {};
  }
}

async function saveCache(cache: Record<string, LlmCacheEntry>) {
  await mkdir(path.dirname(CACHE_PATH), { recursive: true });
  await writeFile(CACHE_PATH, JSON.stringify(cache, null, 2), 'utf8');
}

async function callGeminiEnrich(tool: CatalogTool, apiKey: string): Promise<LlmCacheEntry | null> {
  const prompt = `Return strict JSON with keys:
{"summary":{"en":"1 crisp plain-language sentence","tr":"1 concise natural Turkish sentence"},"tags":["3-5 lowercase tags"],"useCases":{"en":["2-3 short concrete use cases"],"tr":["2-3 short natural Turkish use cases"]}}

Project: ${tool.name}
Org: ${tool.org.name} (${tool.org.handle})
Categories: ${tool.categories.join(', ') || 'none'}
Type: ${tool.softwareType ?? 'unknown'}
License: ${tool.license}
Short: ${tool.shortDescription}
Long: ${tool.longDescription.slice(0, 900)}
Features: ${tool.features.join('; ')}`;

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: 'application/json', temperature: 0.2 },
      }),
    }
  );
  if (!res.ok) return null;
  const json = (await res.json()) as {
    candidates?: { content?: { parts?: { text?: string }[] } }[];
  };
  const text = json.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) return null;
  return JSON.parse(text) as LlmCacheEntry;
}

export async function enrichTools(
  tools: CatalogTool[],
  mode: 'local' | 'llm'
): Promise<{ tools: CatalogTool[]; usedMode: 'local' | 'llm' }> {
  if (mode === 'local') {
    return { tools: tools.map(enrichToolLocal), usedMode: 'local' };
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    console.warn('[enrich] GEMINI_API_KEY not set. Falling back cleanly to zero-key local enrichment.');
    return { tools: tools.map(enrichToolLocal), usedMode: 'local' };
  }

  const cache = await loadCache();
  let updated = 0;
  const enriched: CatalogTool[] = [];

  for (const tool of tools) {
    const localBase = enrichToolLocal(tool);
    let entry = cache[tool.contentHash];
    if (!entry) {
      try {
        const generated = await callGeminiEnrich(localBase, apiKey);
        if (generated) {
          entry = generated;
          cache[tool.contentHash] = generated;
          updated++;
        }
      } catch (err) {
        console.warn(`[enrich] LLM skipped for ${tool.repo.fullName}:`, (err as Error).message);
      }
    }

    if (entry) {
      enriched.push({
        ...localBase,
        enrichmentMode: 'llm',
        ai: entry,
      });
    } else {
      enriched.push(localBase);
    }
  }

  if (updated > 0) await saveCache(cache);
  return { tools: enriched, usedMode: 'llm' };
}
