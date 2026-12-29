import { execSync } from 'node:child_process';
import type { OrgTier, RawSnapshot, RawSnapshotItem } from '../../src/lib/types';

export const SWISS_INDEX_README_URL =
  'https://raw.githubusercontent.com/swiss/index/main/README.md';

export interface DiscoveredOrg {
  handle: string;
  tier: OrgTier;
}

export function getGitHubToken(): string | null {
  if (process.env.GITHUB_TOKEN?.trim()) return process.env.GITHUB_TOKEN.trim();
  if (process.env.GH_TOKEN?.trim()) return process.env.GH_TOKEN.trim();
  try {
    const token = execSync('gh auth token', {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
    return token || null;
  } catch {
    return null;
  }
}

export function parseSwissIndexOrgs(markdown: string): DiscoveredOrg[] {
  const lines = markdown.split(/\r?\n/);
  let currentTier: OrgTier = 'federal';
  const seen = new Set<string>();
  const orgs: DiscoveredOrg[] = [];

  for (const line of lines) {
    if (line.startsWith('## ')) {
      const heading = line.toLowerCase();
      if (heading.includes('cantonal') || heading.includes('municipal')) {
        currentTier = 'cantonal-municipal';
      } else if (heading.includes('decentralized')) {
        currentTier = 'academic';
      } else if (heading.includes('federal projects')) {
        currentTier = 'project';
      } else {
        currentTier = 'federal';
      }
      continue;
    }

    const match = line.match(/https:\/\/github\.com\/([A-Za-z0-9_.-]+)\/?/);
    if (!match) continue;
    const handle = match[1].replace(/\/$/, '');
    const key = handle.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    orgs.push({ handle, tier: currentTier });
  }

  return orgs;
}

async function ghFetch<T>(url: string, token: string | null): Promise<T> {
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'oss-index-pipeline/0.1 (+https://oss.bugragormus.dev)',
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(url, { headers });
  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new Error(`GitHub API ${res.status} for ${url}: ${body.slice(0, 200)}`);
  }
  return (await res.json()) as T;
}

async function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

interface SearchCodeResponse {
  total_count: number;
  items: {
    name: string;
    path: string;
    html_url: string;
    repository: {
      full_name: string;
      owner: { login: string };
      description: string | null;
      html_url: string;
    };
  }[];
}

interface RepoMetadata {
  default_branch: string;
  stargazers_count: number;
  language: string | null;
  topics?: string[];
  pushed_at: string | null;
  archived: boolean;
  description: string | null;
  html_url: string;
}

export async function fetchSwissCatalogSnapshot(): Promise<RawSnapshot> {
  const token = getGitHubToken();
  if (!token) {
    console.warn('[fetch] No GITHUB_TOKEN found; GitHub code search may fail or rate-limit.');
  }

  console.log('[fetch] Loading publisher orgs from swiss/index...');
  const readmeRes = await fetch(SWISS_INDEX_README_URL);
  if (!readmeRes.ok) {
    throw new Error(`Failed to load swiss/index README: ${readmeRes.status}`);
  }
  const readme = await readmeRes.text();
  const orgs = parseSwissIndexOrgs(readme);
  const tierByOrg = new Map(orgs.map((o) => [o.handle.toLowerCase(), o.tier]));
  console.log(`[fetch] Discovered ${orgs.length} GitHub orgs.`);

  // Chunk orgs into small groups so GitHub search queries stay under query length limits.
  const chunkSize = 8;
  const discoveredFiles = new Map<
    string,
    { repoFullName: string; orgHandle: string; path: string; htmlUrl: string; description: string | null }
  >();

  for (let i = 0; i < orgs.length; i += chunkSize) {
    const chunk = orgs.slice(i, i + chunkSize);
    const orgQuery = chunk.map((o) => `org:${o.handle}`).join('+');
    const url = `https://api.github.com/search/code?q=filename:publiccode.yml+${orgQuery}&per_page=100`;

    try {
      const result = await ghFetch<SearchCodeResponse>(url, token);
      for (const item of result.items) {
        // Prefer root publiccode.yml files (skip nested test fixtures / seed dirs)
        if (item.path !== 'publiccode.yml') continue;
        const repoKey = item.repository.full_name.toLowerCase();
        if (!discoveredFiles.has(repoKey)) {
          discoveredFiles.set(repoKey, {
            repoFullName: item.repository.full_name,
            orgHandle: item.repository.owner.login,
            path: item.path,
            htmlUrl: item.repository.html_url,
            description: item.repository.description,
          });
        }
      }
      console.log(
        `[fetch] Chunk ${Math.floor(i / chunkSize) + 1}/${Math.ceil(orgs.length / chunkSize)} -> ${result.items.length} matches (${discoveredFiles.size} unique root repos)`
      );
    } catch (err) {
      console.warn(`[fetch] Chunk failed (${chunk.map((c) => c.handle).join(', ')}):`, (err as Error).message);
    }

    // Respect GitHub code search rate limit (30 req/min authenticated)
    if (i + chunkSize < orgs.length) {
      await sleep(2200);
    }
  }

  console.log(`[fetch] Fetching repo metadata & raw publiccode.yml for ${discoveredFiles.size} repositories...`);
  const items: RawSnapshotItem[] = [];

  for (const entry of discoveredFiles.values()) {
    try {
      const meta = await ghFetch<RepoMetadata>(
        `https://api.github.com/repos/${entry.repoFullName}`,
        token
      );
      const branch = meta.default_branch || 'main';
      const sourceYamlUrl = `https://raw.githubusercontent.com/${entry.repoFullName}/${branch}/${entry.path}`;
      const yamlRes = await fetch(sourceYamlUrl);
      if (!yamlRes.ok) {
        console.warn(`[fetch] Could not download ${sourceYamlUrl}: ${yamlRes.status}`);
        continue;
      }
      const rawYaml = await yamlRes.text();

      items.push({
        repoFullName: entry.repoFullName,
        orgHandle: entry.orgHandle,
        orgTier: tierByOrg.get(entry.orgHandle.toLowerCase()) ?? 'federal',
        path: entry.path,
        defaultBranch: branch,
        htmlUrl: meta.html_url || entry.htmlUrl,
        rawYaml,
        sourceYamlUrl,
        stars: meta.stargazers_count ?? 0,
        language: meta.language ?? null,
        topics: meta.topics ?? [],
        pushedAt: meta.pushed_at ?? null,
        archived: Boolean(meta.archived),
        description: meta.description ?? entry.description ?? null,
      });
    } catch (err) {
      console.warn(`[fetch] Skipping ${entry.repoFullName}:`, (err as Error).message);
    }
    await sleep(120);
  }

  items.sort((a, b) => b.stars - a.stars || a.repoFullName.localeCompare(b.repoFullName));

  return {
    fetchedAt: new Date().toISOString(),
    sourceIndexUrl: 'https://github.com/swiss/index',
    orgsScanned: orgs.map((o) => o.handle),
    items,
  };
}
