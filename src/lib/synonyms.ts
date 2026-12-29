/**
 * Bilingual (TR + EN) intent expansion map for zero-cost natural-language search.
 * Expands user queries with domain-relevant English/publiccode terminology before
 * querying MiniSearch.
 */
export const INTENT_SYNONYMS: Record<string, string[]> = {
  // Finance / Invoicing / ERP
  fatura: ['invoice', 'invoicing', 'billing', 'accounting', 'erp', 'finance', 'payment'],
  muhasebe: ['accounting', 'finance', 'billing', 'erp', 'budget'],
  erp: ['erp', 'enterprise', 'resource', 'accounting', 'finance', 'workflow'],
  invoice: ['invoicing', 'billing', 'accounting', 'finance'],
  billing: ['invoicing', 'accounting', 'finance', 'payment'],
  vergi: ['tax', 'finance', 'accounting', 'fiscal'],
  bütçe: ['budget', 'finance', 'accounting'],
  butce: ['budget', 'finance', 'accounting'],

  // Maps / GIS / Geodata
  harita: ['map', 'gis', 'geo', 'geodata', 'geospatial', 'swisstopo', 'spatial', 'viewer'],
  cbs: ['gis', 'geospatial', 'geodata', 'map', 'spatial', 'swisstopo', 'geojson'],
  coğrafi: ['geo', 'gis', 'geospatial', 'geodata', 'map', 'swisstopo'],
  cografi: ['geo', 'gis', 'geospatial', 'geodata', 'map', 'swisstopo'],
  gis: ['geo', 'geodata', 'geospatial', 'map', 'spatial', 'swisstopo', 'ogc'],
  map: ['gis', 'geo', 'geodata', 'geospatial', 'viewer', 'swisstopo'],

  // Auth / Identity / Security
  kimlik: ['auth', 'identity', 'iam', 'sso', 'oidc', 'eiam', 'swiyu', 'login', 'trust'],
  doğrulama: ['auth', 'authentication', 'verification', 'signature', 'validator', 'trust', 'oidc'],
  dogrulama: ['auth', 'authentication', 'verification', 'signature', 'validator', 'trust', 'oidc'],
  güvenli: ['security', 'secure', 'auth', 'crypto', 'encryption', 'trust', 'certificate'],
  guvenli: ['security', 'secure', 'auth', 'crypto', 'encryption', 'trust', 'certificate'],
  güvenlik: ['security', 'secure', 'cert', 'govcert', 'audit', 'cyber'],
  guvenlik: ['security', 'secure', 'cert', 'govcert', 'audit', 'cyber'],
  şifre: ['auth', 'password', 'crypto', 'security', 'key'],
  sifre: ['auth', 'password', 'crypto', 'security', 'key'],
  imza: ['signature', 'sign', 'validator', 'pdf', 'trust', 'pki'],
  auth: ['authentication', 'identity', 'iam', 'sso', 'oidc', 'oauth', 'eiam', 'swiyu'],
  login: ['auth', 'sso', 'oidc', 'iam', 'identity'],

  // Documents / OCR / PDF
  belge: ['document', 'pdf', 'ocr', 'archive', 'siard', 'record'],
  doküman: ['document', 'pdf', 'ocr', 'docs', 'documentation'],
  dokuman: ['document', 'pdf', 'ocr', 'docs', 'documentation'],
  pdf: ['pdf', 'ocr', 'document', 'archive', 'scan'],
  ocr: ['ocr', 'pdf', 'textract', 'tesseract', 'document', 'scan'],
  arşiv: ['archive', 'archiving', 'preservation', 'siard', 'kost', 'record'],
  arsiv: ['archive', 'archiving', 'preservation', 'siard', 'kost', 'record'],

  // Data / Statistics / Open Data
  veri: ['data', 'opendata', 'dataset', 'database', 'statistics', 'metadata', 'api'],
  istatistik: ['statistics', 'stats', 'data', 'dashboard', 'opendata', 'chart'],
  rapor: ['report', 'dashboard', 'statistics', 'analytics', 'pdf'],
  data: ['opendata', 'dataset', 'statistics', 'metadata', 'analytics', 'pipeline'],

  // Design / UI / Frontend
  tasarım: ['design', 'design-system', 'ui', 'component', 'web', 'css', 'accessibility'],
  tasarim: ['design', 'design-system', 'ui', 'component', 'web', 'css', 'accessibility'],
  arayüz: ['ui', 'component', 'design-system', 'frontend', 'web'],
  arayuz: ['ui', 'component', 'design-system', 'frontend', 'web'],
  kütüphane: ['library', 'sdk', 'component', 'package', 'framework'],
  kutuphane: ['library', 'sdk', 'component', 'package', 'framework'],

  // Collaboration / Portal / Citizen
  form: ['form', 'survey', 'workflow', 'input', 'builder'],
  portal: ['portal', 'web', 'citizen', 'platform', 'cms'],
  sohbet: ['chat', 'chatbot', 'messaging', 'collaboration'],
  çeviri: ['translation', 'translator', 'language', 'i18n', 'localisation'],
  ceviri: ['translation', 'translator', 'language', 'i18n', 'localisation'],
  ücretsiz: ['open-source', 'free', 'mit', 'apache', 'gpl', 'agpl'],
  ucretsiz: ['open-source', 'free', 'mit', 'apache', 'gpl', 'agpl'],
  free: ['open-source', 'mit', 'apache', 'gpl', 'agpl'],
  yapay: ['ai', 'machine-learning', 'ml', 'nlp', 'ocr', 'llm'],
  zeka: ['ai', 'machine-learning', 'ml', 'nlp', 'ocr'],
  ai: ['machine-learning', 'ml', 'nlp', 'ocr', 'llm', 'data'],

  // Infrastructure / DevOps / Weather / Agriculture
  hava: ['weather', 'meteo', 'meteoswiss', 'climate', 'forecast'],
  tarım: ['agriculture', 'agri', 'agridata', 'farm'],
  tarim: ['agriculture', 'agri', 'agridata', 'farm'],
  sunucu: ['backend', 'api', 'server', 'cloud', 'kubernetes', 'gitops', 'devops'],
  api: ['api', 'rest', 'backend', 'sdk', 'openapi', 'integration'],
  test: ['testing', 'qa', 'validation', 'validator', 'checker'],
};

const STOP_WORDS = new Set([
  've',
  'ile',
  'bir',
  'için',
  'icin',
  'olan',
  'aracı',
  'araci',
  'araç',
  'arac',
  'tool',
  'tools',
  'for',
  'with',
  'the',
  'and',
  'free',
  'open',
  'source',
  'ücretsiz',
  'ucretsiz',
  'açık',
  'acik',
  'kaynak',
]);

export function expandQueryTerms(rawQuery: string): string {
  const normalized = rawQuery
    .toLowerCase()
    .replace(/[\/,;:()[\]{}]+/g, ' ')
    .trim();
  if (!normalized) return '';

  const tokens = normalized.split(/\s+/).filter(Boolean);
  const expanded = new Set<string>();

  for (const token of tokens) {
    expanded.add(token);
    const syns = INTENT_SYNONYMS[token];
    if (syns) {
      for (const s of syns) expanded.add(s);
    }
    // Check substring stem match for Turkish suffixes (e.g. "faturası" -> "fatura")
    if (token.length >= 4) {
      for (const [key, values] of Object.entries(INTENT_SYNONYMS)) {
        if (key.length >= 4 && token.startsWith(key)) {
          expanded.add(key);
          for (const s of values) expanded.add(s);
        }
      }
    }
  }

  // Remove generic filler terms only if we have more specific terms
  const filtered = [...expanded].filter((t) => !STOP_WORDS.has(t));
  return (filtered.length > 0 ? filtered : [...expanded]).join(' ');
}
