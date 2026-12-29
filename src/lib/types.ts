export type Locale = 'en' | 'tr';

export type OrgTier = 'federal' | 'project' | 'cantonal-municipal' | 'academic';

export interface LocalizedText {
  en: string;
  tr: string;
}

export interface LocalizedList {
  en: string[];
  tr: string[];
}

export interface CatalogTool {
  id: string;
  slug: string;
  name: string;
  originalName: string;
  url: string;
  landingUrl?: string;
  documentationUrl?: string;
  org: {
    handle: string;
    name: string;
    tier: OrgTier;
    uri?: string;
  };
  repo: {
    fullName: string;
    stars: number;
    language: string | null;
    topics: string[];
    pushedAt: string | null;
    archived: boolean;
    defaultBranch: string;
    description: string | null;
  };
  publiccodeVersion: string | null;
  releaseDate: string | null;
  softwareType: string | null;
  developmentStatus: string | null;
  platforms: string[];
  categories: string[];
  inferredCategories: boolean;
  license: string;
  licenseFamily: string;
  maintenanceType: string | null;
  availableLanguages: string[];
  localisationReady: boolean;
  usedBy: string[];
  features: string[];
  rawYaml: string;
  sourceYamlUrl: string;
  contentHash: string;
  shortDescription: string;
  longDescription: string;
  enrichmentMode: 'local' | 'llm';
  ai: {
    summary: LocalizedText;
    summaryFallbackTr?: boolean;
    tags: string[];
    useCases: LocalizedList;
  };
  similarIds?: string[];
  qualityIssues: string[];
}

export interface CatalogMeta {
  generatedAt: string;
  sourceIndexUrl: string;
  totalTools: number;
  totalOrgsScanned: number;
  totalOrgsWithPubliccode: number;
  enrichmentMode: 'local' | 'llm';
  facets: {
    categories: { value: string; count: number }[];
    licenseFamilies: { value: string; count: number }[];
    orgTiers: { value: OrgTier; count: number }[];
    softwareTypes: { value: string; count: number }[];
    languages: { value: string; count: number }[];
    repoLanguages: { value: string; count: number }[];
  };
  validationSummary: {
    totalIssues: number;
    missingCategories: number;
    missingEnglishDescription: number;
    missingLicense: number;
    missingShortDescription: number;
  };
}

export interface ValidationIssue {
  repo: string;
  org: string;
  url: string;
  code:
    | 'missing-categories'
    | 'missing-english-description'
    | 'missing-license'
    | 'missing-short-description'
    | 'invalid-yaml';
  message: string;
}

export interface RawSnapshotItem {
  repoFullName: string;
  orgHandle: string;
  orgTier: OrgTier;
  path: string;
  defaultBranch: string;
  htmlUrl: string;
  rawYaml: string;
  sourceYamlUrl: string;
  stars: number;
  language: string | null;
  topics: string[];
  pushedAt: string | null;
  archived: boolean;
  description: string | null;
}

export interface RawSnapshot {
  fetchedAt: string;
  sourceIndexUrl: string;
  orgsScanned: string[];
  items: RawSnapshotItem[];
}
