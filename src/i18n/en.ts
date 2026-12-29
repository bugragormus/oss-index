export const en = {
  brand: 'OSS Index',
  tagline: 'Swiss Public Code Discovery',
  nav: {
    catalog: 'Catalog',
    sources: 'Sources',
    about: 'About',
  },
  hero: {
    eyebrow: 'SWISS PUBLIC CODE · CH',
    title: 'Find public open-source software built in Switzerland.',
    titleMuted: 'Search by need, not by repository name.',
    subtitle:
      'Indexed from swiss/index and the publiccode.yml v0.5.0 standard. Zero runtime LLM cost, instant client-side filtering, and inspectable source metadata.',
    searchPlaceholder: 'Search e.g. "GIS map", "OCR PDF", "identity auth", "design system"...',
    quickQueriesLabel: 'Try:',
    quickQueries: ['GIS map', 'OCR PDF', 'design system', 'identity auth', 'open data', 'MIT'],
    clearSearch: 'Clear',
  },
  stats: {
    tools: 'Indexed tools',
    orgs: 'Public orgs',
    licenses: 'License families',
    updated: 'Snapshot',
  },
  filters: {
    all: 'All',
    category: 'Category',
    license: 'License',
    tier: 'Publisher level',
    type: 'Software type',
    language: 'Code language',
    reset: 'Reset filters',
    sortLabel: 'Sort',
    sortStars: 'Most starred',
    sortRecent: 'Recently updated',
    sortName: 'Name (A–Z)',
    showing: (shown: number, total: number) => `Showing ${shown} of ${total} tools`,
    noResultsTitle: 'No matching tools found.',
    noResultsBody: 'Try a broader keyword or clear one of your active filters.',
  },
  tiers: {
    federal: 'Federal',
    project: 'Federal Project',
    'cantonal-municipal': 'Cantonal / Municipal',
    academic: 'Academic / Lab',
  },
  card: {
    inferredBadge: 'Inferred category',
    sourceLangBadge: 'EN source',
    viewDetails: 'Inspect',
    archived: 'Archived',
    stars: 'stars',
    compare: 'Compare',
    comparing: 'Selected',
  },
  compare: {
    trayLabel: (count: number) => `${count} selected to compare`,
    openButton: 'Compare side-by-side',
    clearButton: 'Clear',
    modalTitle: 'Side-by-side comparison',
    closeButton: 'Close',
    maxReached: 'Select up to 3 tools',
    rows: {
      org: 'Organisation',
      tier: 'Publisher level',
      license: 'License',
      type: 'Software type',
      language: 'Code language',
      status: 'Status',
      stars: 'Stars',
      maintenance: 'Maintenance',
      platforms: 'Platforms',
      summary: 'Summary',
    },
  },
  ecosystem: {
    tierLabel: 'Publisher distribution',
    licenseLabel: 'License distribution',
  },
  detail: {
    back: 'Back to catalog',
    summaryLabel: 'Plain-language summary',
    useCasesLabel: 'Practical use cases',
    featuresLabel: 'Listed features',
    longDescriptionLabel: 'Full description',
    similarTitle: 'Semantically similar tools',
    similarSubtitle: 'Matched via build-time local embeddings (all-MiniLM-L6-v2).',
    yamlTab: 'publiccode.yml',
    overviewTab: 'Overview',
    openRepo: 'Open repository',
    openLanding: 'Visit website',
    openYaml: 'Raw file on GitHub',
    metadata: {
      title: 'Metadata',
      organisation: 'Organisation',
      tier: 'Publisher tier',
      license: 'License',
      type: 'Software type',
      status: 'Status',
      maintenance: 'Maintenance',
      language: 'Code language',
      platforms: 'Platforms',
      languages: 'UI languages',
      updated: 'Last pushed',
      standard: 'publiccode.yml',
      stars: 'GitHub stars',
    },
    issuesTitle: 'Data quality notes',
    issuesHint: 'Detected automatically during normalization. Great candidates for upstream PRs.',
    usedBy: 'Used by',
  },
  sources: {
    eyebrow: 'PIPELINE & QUALITY',
    title: 'Transparent index. Open validation.',
    subtitle:
      'Every entry comes directly from public repositories listed in swiss/index. Non-fatal schema gaps are logged here so contributors can open clean upstream fixes.',
    orgsScanned: 'Orgs scanned',
    orgsMatched: 'Orgs with publiccode.yml',
    totalIssues: 'Schema notes',
    enrichMode: 'Enrichment mode',
    issuesHeading: 'Detected publiccode.yml gaps',
    issueCodes: {
      'missing-categories': 'Missing categories',
      'missing-english-description': 'Missing EN description',
      'missing-license': 'Missing license',
      'missing-short-description': 'Missing short description',
      'invalid-yaml': 'Invalid YAML',
    },
    tableRepo: 'Repository',
    tableOrg: 'Org',
    tableIssue: 'Finding',
    tableAction: 'Source',
    noIssues: 'No validation gaps detected in the current snapshot.',
  },
  about: {
    eyebrow: 'ABOUT OSS INDEX',
    title: 'Built to make public code genuinely discoverable.',
    subtitle:
      'Switzerland publishes high-quality open-source software across federal offices, cantons, municipalities, and research labs. OSS Index turns raw publiccode.yml files into a fast, readable monograph.',
    sections: [
      {
        heading: 'Zero-key by design',
        body: 'Default enrichment runs deterministically at build time with zero paid API keys. Forks can optionally enable BYOK LLM summaries via GEMINI_API_KEY in the batch CLI — never in the live browser.',
      },
      {
        heading: 'Client-side instant search',
        body: 'All entries are normalized into a static JSON bundle and indexed in the browser with MiniSearch plus a bilingual EN/TR intent synonym map. Queries return in milliseconds with zero backend latency.',
      },
      {
        heading: 'Clean-room & MIT licensed',
        body: 'This project does not copy source code from swiss/oss-catalog (AGPL-3.0). It reads publicly published publiccode.yml metadata from swiss/index repositories.',
      },
      {
        heading: 'Upstream citizenship',
        body: 'Missing categories or English descriptions flagged on the Sources page make ideal, low-friction pull requests back to Swiss public repositories.',
      },
    ],
    linksTitle: 'References',
  },
  footer: {
    builtBy: 'Independent portfolio project by Buğra Görmüş',
    dataSource: 'Data: swiss/index & publiccode.yml v0.5.0',
    license: 'MIT License',
  },
};

type Widen<T> = T extends string
  ? string
  : T extends (...args: infer A) => infer R
    ? (...args: A) => R extends string ? string : R
    : T extends readonly (infer U)[]
      ? readonly Widen<U>[]
      : T extends object
        ? { [K in keyof T]: Widen<T[K]> }
        : T;

export type Dictionary = Widen<typeof en>;
