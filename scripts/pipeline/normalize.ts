import { createHash } from 'node:crypto';
import { parse as parseYaml } from 'yaml';
import { z } from 'zod';
import type { CatalogTool, RawSnapshotItem, ValidationIssue } from '../../src/lib/types';

const DescriptionEntrySchema = z
  .object({
    localisedName: z.string().optional(),
    shortDescription: z.string().optional(),
    longDescription: z.string().optional(),
    documentation: z.string().optional(),
    features: z.array(z.string()).optional(),
  })
  .passthrough();

const PublicCodeSchema = z
  .object({
    publiccodeYmlVersion: z.union([z.string(), z.number()]).optional(),
    name: z.string().optional(),
    url: z.string().optional(),
    landingURL: z.string().optional(),
    releaseDate: z.union([z.string(), z.date()]).optional(),
    softwareType: z.string().optional(),
    developmentStatus: z.string().optional(),
    platforms: z.array(z.string()).optional(),
    categories: z.array(z.string()).optional(),
    usedBy: z.array(z.string()).optional(),
    organisation: z
      .object({
        name: z.string().optional(),
        uri: z.string().optional(),
      })
      .passthrough()
      .optional(),
    legal: z
      .object({
        license: z.string().optional(),
      })
      .passthrough()
      .optional(),
    maintenance: z
      .object({
        type: z.string().optional(),
      })
      .passthrough()
      .optional(),
    localisation: z
      .object({
        localisationReady: z.boolean().optional(),
        availableLanguages: z.array(z.string()).optional(),
      })
      .passthrough()
      .optional(),
    description: z.record(z.string(), DescriptionEntrySchema).optional(),
  })
  .passthrough();

export function toSlug(repoFullName: string): string {
  return repoFullName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function normalizeLicenseFamily(spdx: string): string {
  const upper = spdx.toUpperCase().trim();
  if (!upper || upper === 'UNKNOWN') return 'Other';
  if (upper.includes('MIT')) return 'MIT';
  if (upper.includes('APACHE')) return 'Apache';
  if (upper.includes('AGPL')) return 'AGPL';
  if (upper.includes('LGPL')) return 'LGPL';
  if (upper.includes('GPL')) return 'GPL';
  if (upper.includes('BSD')) return 'BSD';
  if (upper.includes('MPL')) return 'MPL';
  if (upper.includes('EUPL')) return 'EUPL';
  if (upper.includes('CC0') || upper.includes('UNLICENSE')) return 'Public Domain';
  return 'Other';
}

function cleanText(value: string | undefined | null): string {
  if (!value) return '';
  return value.replace(/\r?\n+/g, ' ').replace(/\s+/g, ' ').trim();
}

function formatDateValue(value: string | Date | undefined): string | null {
  if (!value) return null;
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value.toISOString().slice(0, 10);
  }
  const str = String(value).trim();
  return str || null;
}

export function computeContentHash(rawYaml: string, description: string | null): string {
  return createHash('sha256')
    .update(rawYaml)
    .update('\n---\n')
    .update(description ?? '')
    .digest('hex')
    .slice(0, 16);
}

export interface NormalizeResult {
  tools: CatalogTool[];
  issues: ValidationIssue[];
}

export function normalizeSnapshot(items: RawSnapshotItem[]): NormalizeResult {
  const tools: CatalogTool[] = [];
  const issues: ValidationIssue[] = [];

  for (const item of items) {
    let parsedRaw: unknown;
    try {
      parsedRaw = parseYaml(item.rawYaml);
    } catch (err) {
      issues.push({
        repo: item.repoFullName,
        org: item.orgHandle,
        url: item.sourceYamlUrl,
        code: 'invalid-yaml',
        message: (err as Error).message,
      });
      continue;
    }

    const result = PublicCodeSchema.safeParse(parsedRaw);
    if (!result.success) {
      issues.push({
        repo: item.repoFullName,
        org: item.orgHandle,
        url: item.sourceYamlUrl,
        code: 'invalid-yaml',
        message: result.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; '),
      });
      continue;
    }

    const data = result.data;
    const descMap = data.description ?? {};
    const enDesc = descMap.en;
    const fallbackLang = Object.keys(descMap).find((k) => descMap[k]?.shortDescription || descMap[k]?.longDescription);
    const chosenDesc = enDesc ?? (fallbackLang ? descMap[fallbackLang] : undefined);

    const qualityIssues: string[] = [];
    const categories = (data.categories ?? []).map((c) => c.trim().toLowerCase()).filter(Boolean);
    if (categories.length === 0) {
      qualityIssues.push('missing-categories');
      issues.push({
        repo: item.repoFullName,
        org: item.orgHandle,
        url: item.sourceYamlUrl,
        code: 'missing-categories',
        message: 'publiccode.yml has no categories field.',
      });
    }

    if (!enDesc?.shortDescription && !enDesc?.longDescription) {
      qualityIssues.push('missing-english-description');
      issues.push({
        repo: item.repoFullName,
        org: item.orgHandle,
        url: item.sourceYamlUrl,
        code: 'missing-english-description',
        message: 'Missing English description block.',
      });
    }

    const license = cleanText(data.legal?.license) || 'Unknown';
    if (license === 'Unknown') {
      qualityIssues.push('missing-license');
      issues.push({
        repo: item.repoFullName,
        org: item.orgHandle,
        url: item.sourceYamlUrl,
        code: 'missing-license',
        message: 'Missing legal.license SPDX identifier.',
      });
    }

    const shortDescription =
      cleanText(enDesc?.shortDescription) ||
      cleanText(chosenDesc?.shortDescription) ||
      cleanText(item.description);

    if (!cleanText(enDesc?.shortDescription) && !cleanText(chosenDesc?.shortDescription)) {
      qualityIssues.push('missing-short-description');
      issues.push({
        repo: item.repoFullName,
        org: item.orgHandle,
        url: item.sourceYamlUrl,
        code: 'missing-short-description',
        message: 'Missing description.*.shortDescription.',
      });
    }

    const longDescription = cleanText(enDesc?.longDescription) || cleanText(chosenDesc?.longDescription);
    const originalName = cleanText(data.name) || item.repoFullName.split('/')[1];
    const displayName = cleanText(enDesc?.localisedName) || originalName;
    const features = (enDesc?.features ?? chosenDesc?.features ?? [])
      .map((f) => cleanText(f))
      .filter(Boolean);

    const langSet = new Set<string>();
    for (const lang of data.localisation?.availableLanguages ?? []) {
      const code = lang.trim().toLowerCase();
      if (code) langSet.add(code);
    }
    for (const lang of Object.keys(descMap)) {
      const code = lang.trim().toLowerCase();
      if (code) langSet.add(code);
    }

    const slug = toSlug(item.repoFullName);

    tools.push({
      id: slug,
      slug,
      name: displayName,
      originalName,
      url: cleanText(data.url) || item.htmlUrl,
      landingUrl: cleanText(data.landingURL) || undefined,
      documentationUrl: cleanText(chosenDesc?.documentation) || undefined,
      org: {
        handle: item.orgHandle,
        name: cleanText(data.organisation?.name) || item.orgHandle,
        tier: item.orgTier,
        uri: cleanText(data.organisation?.uri) || undefined,
      },
      repo: {
        fullName: item.repoFullName,
        stars: item.stars,
        language: item.language,
        topics: item.topics,
        pushedAt: item.pushedAt,
        archived: item.archived,
        defaultBranch: item.defaultBranch,
        description: item.description,
      },
      publiccodeVersion: data.publiccodeYmlVersion ? String(data.publiccodeYmlVersion) : null,
      releaseDate: formatDateValue(data.releaseDate),
      softwareType: cleanText(data.softwareType) || null,
      developmentStatus: cleanText(data.developmentStatus) || null,
      platforms: (data.platforms ?? []).map((p) => p.trim().toLowerCase()).filter(Boolean),
      categories,
      inferredCategories: false,
      license,
      licenseFamily: normalizeLicenseFamily(license),
      maintenanceType: cleanText(data.maintenance?.type) || null,
      availableLanguages: [...langSet].sort(),
      localisationReady: Boolean(data.localisation?.localisationReady),
      usedBy: (data.usedBy ?? []).map((u) => cleanText(u)).filter(Boolean),
      features,
      rawYaml: item.rawYaml,
      sourceYamlUrl: item.sourceYamlUrl,
      contentHash: computeContentHash(item.rawYaml, item.description),
      shortDescription,
      longDescription,
      enrichmentMode: 'local',
      ai: {
        summary: { en: shortDescription, tr: shortDescription },
        tags: [],
        useCases: { en: [], tr: [] },
      },
      qualityIssues,
    });
  }

  return { tools, issues };
}
