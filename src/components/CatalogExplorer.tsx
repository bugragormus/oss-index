import { useMemo, useState } from 'react';
import { ArrowUpRight, Check, Plus, Search, Star, X } from 'lucide-react';
import type { CatalogMeta, CatalogTool, Locale, OrgTier } from '@/lib/types';
import { createCatalogSearch } from '@/lib/search';
import { formatCategory, formatDate, getDictionary, localePath } from '@/i18n';

interface Props {
  tools: CatalogTool[];
  meta: CatalogMeta;
  locale: Locale;
}

type SortKey = 'stars' | 'recent' | 'name';

const MAX_COMPARE = 3;

export default function CatalogExplorer({ tools, meta, locale }: Props) {
  const t = getDictionary(locale);
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedLicense, setSelectedLicense] = useState<string>('all');
  const [selectedTier, setSelectedTier] = useState<OrgTier | 'all'>('all');
  const [selectedLang, setSelectedLang] = useState<string>('all');
  const [sortBy, setSortBy] = useState<SortKey>('stars');
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);

  const searchFn = useMemo(() => createCatalogSearch(tools, locale), [tools, locale]);
  const byId = useMemo(() => new Map(tools.map((tool) => [tool.id, tool])), [tools]);

  const topCategories = useMemo(() => meta.facets.categories.slice(0, 12), [meta.facets.categories]);
  const topLicenses = useMemo(() => meta.facets.licenseFamilies.slice(0, 8), [meta.facets.licenseFamilies]);
  const topLanguages = useMemo(() => meta.facets.repoLanguages.slice(0, 12), [meta.facets.repoLanguages]);

  const compareTools = useMemo(
    () => compareIds.map((id) => byId.get(id)).filter(Boolean) as CatalogTool[],
    [compareIds, byId]
  );

  const hasActiveFilters =
    query.trim().length > 0 ||
    selectedCategory !== 'all' ||
    selectedLicense !== 'all' ||
    selectedTier !== 'all' ||
    selectedLang !== 'all';

  const filteredTools = useMemo(() => {
    const searched = query.trim() ? searchFn(query) : tools;
    const filtered = searched.filter((tool) => {
      if (selectedCategory !== 'all' && !tool.categories.includes(selectedCategory)) return false;
      if (selectedLicense !== 'all' && tool.licenseFamily !== selectedLicense) return false;
      if (selectedTier !== 'all' && tool.org.tier !== selectedTier) return false;
      if (selectedLang !== 'all' && (tool.repo.language ?? '') !== selectedLang) return false;
      return true;
    });

    if (query.trim() && sortBy === 'stars') {
      return filtered;
    }

    return [...filtered].sort((a, b) => {
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      if (sortBy === 'recent') {
        return (b.repo.pushedAt ?? '').localeCompare(a.repo.pushedAt ?? '');
      }
      return b.repo.stars - a.repo.stars || a.name.localeCompare(b.name);
    });
  }, [query, searchFn, tools, selectedCategory, selectedLicense, selectedTier, selectedLang, sortBy]);

  function resetAll() {
    setQuery('');
    setSelectedCategory('all');
    setSelectedLicense('all');
    setSelectedTier('all');
    setSelectedLang('all');
    setSortBy('stars');
  }

  function toggleCompare(id: string) {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id);
      if (prev.length >= MAX_COMPARE) return prev;
      return [...prev, id];
    });
  }

  const tierShades = ['#111113', '#595960', '#D64526', '#9A9890'];

  return (
    <div className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
      {/* Editorial Hero */}
      <section className="pt-14 pb-10 sm:pt-20 sm:pb-12">
        <div className="eyebrow mb-4 flex items-center gap-2">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
          <span>{t.hero.eyebrow}</span>
        </div>

        <h1 className="max-w-3xl text-3xl leading-[1.12] font-semibold tracking-[-0.03em] text-[var(--text-primary)] sm:text-5xl">
          {t.hero.title}{' '}
          <span className="font-normal text-[var(--text-muted)]">{t.hero.titleMuted}</span>
        </h1>

        <p className="mt-4 max-w-2xl text-[15.5px] leading-relaxed text-[var(--text-secondary)]">
          {t.hero.subtitle}
        </p>

        {/* Command-Style Search Bar */}
        <div className="mt-8 max-w-3xl">
          <div className="relative flex items-center rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] transition-colors focus-within:border-[var(--text-primary)]">
            <Search className="ml-3.5 h-4 w-4 shrink-0 text-[var(--text-muted)]" strokeWidth={1.75} />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.hero.searchPlaceholder}
              aria-label={t.hero.searchPlaceholder}
              className="w-full bg-transparent px-3 py-3.5 text-[15px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label={t.hero.clearSearch}
                className="mr-2 inline-flex h-7 w-7 items-center justify-center rounded-md text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="font-mono-tech text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
              {t.hero.quickQueriesLabel}
            </span>
            {t.hero.quickQueries.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => setQuery(chip)}
                className="font-mono-tech rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1 text-[11.5px] text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
              >
                {chip}
              </button>
            ))}
          </div>
        </div>

        {/* Hairline Metrics & Ecosystem Distribution Strip */}
        <div className="mt-10 grid grid-cols-2 gap-6 border-t border-[var(--border-hairline)] pt-6 sm:grid-cols-4">
          <div>
            <div className="font-mono-tech text-2xl font-medium text-[var(--text-primary)]">
              {meta.totalTools}
            </div>
            <div className="mt-0.5 text-[12.5px] text-[var(--text-muted)]">{t.stats.tools}</div>
          </div>
          <div>
            <div className="font-mono-tech text-2xl font-medium text-[var(--text-primary)]">
              {meta.totalOrgsWithPubliccode}
            </div>
            <div className="mt-0.5 text-[12.5px] text-[var(--text-muted)]">{t.stats.orgs}</div>
          </div>
          <div>
            <div className="font-mono-tech text-2xl font-medium text-[var(--text-primary)]">
              {meta.facets.licenseFamilies.length}
            </div>
            <div className="mt-0.5 text-[12.5px] text-[var(--text-muted)]">{t.stats.licenses}</div>
          </div>
          <div>
            <div className="font-mono-tech text-lg font-medium text-[var(--text-primary)] sm:text-xl">
              {formatDate(meta.generatedAt, locale)}
            </div>
            <div className="mt-0.5 text-[12.5px] text-[var(--text-muted)]">{t.stats.updated}</div>
          </div>
        </div>

        {/* Swiss-style proportional distribution bar */}
        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="eyebrow">{t.ecosystem.tierLabel}</span>
            </div>
            <div className="flex h-2 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
              {meta.facets.orgTiers.map((tier, idx) => (
                <button
                  key={tier.value}
                  type="button"
                  onClick={() => setSelectedTier(selectedTier === tier.value ? 'all' : tier.value)}
                  style={{
                    width: `${(tier.count / meta.totalTools) * 100}%`,
                    backgroundColor: tierShades[idx % tierShades.length],
                  }}
                  title={`${t.tiers[tier.value]}: ${tier.count}`}
                  className="h-full transition-opacity hover:opacity-80"
                />
              ))}
            </div>
            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
              {meta.facets.orgTiers.map((tier, idx) => (
                <button
                  key={tier.value}
                  type="button"
                  onClick={() => setSelectedTier(selectedTier === tier.value ? 'all' : tier.value)}
                  className="font-mono-tech inline-flex items-center gap-1.5 text-[10.5px] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                >
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: tierShades[idx % tierShades.length] }}
                  />
                  <span>{t.tiers[tier.value]}</span>
                  <span className="text-[var(--text-muted)]">{tier.count}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="eyebrow">{t.ecosystem.licenseLabel}</span>
            </div>
            <div className="flex h-2 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
              {meta.facets.licenseFamilies.slice(0, 4).map((lic, idx) => (
                <button
                  key={lic.value}
                  type="button"
                  onClick={() => setSelectedLicense(selectedLicense === lic.value ? 'all' : lic.value)}
                  style={{
                    width: `${(lic.count / meta.totalTools) * 100}%`,
                    backgroundColor: tierShades[idx % tierShades.length],
                  }}
                  title={`${lic.value}: ${lic.count}`}
                  className="h-full transition-opacity hover:opacity-80"
                />
              ))}
            </div>
            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
              {meta.facets.licenseFamilies.slice(0, 4).map((lic, idx) => (
                <button
                  key={lic.value}
                  type="button"
                  onClick={() => setSelectedLicense(selectedLicense === lic.value ? 'all' : lic.value)}
                  className="font-mono-tech inline-flex items-center gap-1.5 text-[10.5px] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                >
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: tierShades[idx % tierShades.length] }}
                  />
                  <span>{lic.value}</span>
                  <span className="text-[var(--text-muted)]">{lic.count}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Filter Bar */}
      <section className="border-t border-[var(--border-hairline)] py-6">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedTier('all')}
            className={`rounded-md border px-3 py-1.5 text-[12.5px] font-medium transition-colors ${
              selectedTier === 'all'
                ? 'border-[var(--text-primary)] bg-[var(--text-primary)] text-[var(--bg-canvas)]'
                : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
            }`}
          >
            {t.filters.all}
          </button>
          {meta.facets.orgTiers.map((tier) => (
            <button
              key={tier.value}
              type="button"
              onClick={() => setSelectedTier(selectedTier === tier.value ? 'all' : tier.value)}
              className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-[12.5px] transition-colors ${
                selectedTier === tier.value
                  ? 'border-[var(--text-primary)] bg-[var(--text-primary)] font-medium text-[var(--bg-canvas)]'
                  : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
              }`}
            >
              <span>{t.tiers[tier.value] ?? tier.value}</span>
              <span
                className={`font-mono-tech text-[10.5px] ${
                  selectedTier === tier.value ? 'opacity-75' : 'text-[var(--text-muted)]'
                }`}
              >
                {tier.count}
              </span>
            </button>
          ))}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 text-[12px] text-[var(--text-muted)]">
            <span className="font-mono-tech uppercase tracking-wider">{t.filters.category}</span>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-[12.5px] text-[var(--text-primary)] focus:border-[var(--text-primary)] focus:outline-none"
            >
              <option value="all">{t.filters.all}</option>
              {topCategories.map((c) => (
                <option key={c.value} value={c.value}>
                  {formatCategory(c.value, locale)} ({c.count})
                </option>
              ))}
            </select>
          </label>

          <label className="flex items-center gap-2 text-[12px] text-[var(--text-muted)]">
            <span className="font-mono-tech uppercase tracking-wider">{t.filters.license}</span>
            <select
              value={selectedLicense}
              onChange={(e) => setSelectedLicense(e.target.value)}
              className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-[12.5px] text-[var(--text-primary)] focus:border-[var(--text-primary)] focus:outline-none"
            >
              <option value="all">{t.filters.all}</option>
              {topLicenses.map((l) => (
                <option key={l.value} value={l.value}>
                  {l.value} ({l.count})
                </option>
              ))}
            </select>
          </label>

          <label className="flex items-center gap-2 text-[12px] text-[var(--text-muted)]">
            <span className="font-mono-tech uppercase tracking-wider">{t.filters.language}</span>
            <select
              value={selectedLang}
              onChange={(e) => setSelectedLang(e.target.value)}
              className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-[12.5px] text-[var(--text-primary)] focus:border-[var(--text-primary)] focus:outline-none"
            >
              <option value="all">{t.filters.all}</option>
              {topLanguages.map((l) => (
                <option key={l.value} value={l.value}>
                  {l.value} ({l.count})
                </option>
              ))}
            </select>
          </label>

          <label className="ml-auto flex items-center gap-2 text-[12px] text-[var(--text-muted)]">
            <span className="font-mono-tech uppercase tracking-wider">{t.filters.sortLabel}</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortKey)}
              className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-[12.5px] text-[var(--text-primary)] focus:border-[var(--text-primary)] focus:outline-none"
            >
              <option value="stars">{t.filters.sortStars}</option>
              <option value="recent">{t.filters.sortRecent}</option>
              <option value="name">{t.filters.sortName}</option>
            </select>
          </label>
        </div>

        <div className="mt-4 flex items-center justify-between text-[12.5px] text-[var(--text-muted)]">
          <span className="font-mono-tech">{t.filters.showing(filteredTools.length, tools.length)}</span>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetAll}
              className="font-mono-tech text-[11.5px] text-[var(--accent)] hover:underline"
            >
              {t.filters.reset}
            </button>
          )}
        </div>
      </section>

      {/* Catalog Grid */}
      {filteredTools.length === 0 ? (
        <div className="card-flat flex flex-col items-center justify-center px-6 py-16 text-center">
          <p className="text-[16px] font-medium text-[var(--text-primary)]">{t.filters.noResultsTitle}</p>
          <p className="mt-1 text-[14px] text-[var(--text-secondary)]">{t.filters.noResultsBody}</p>
          <button
            type="button"
            onClick={resetAll}
            className="mt-5 rounded-md border border-[var(--text-primary)] bg-[var(--text-primary)] px-4 py-2 text-[13px] font-medium text-[var(--bg-canvas)] hover:opacity-90"
          >
            {t.filters.reset}
          </button>
        </div>
      ) : (
        <section className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredTools.map((tool) => {
            const href = localePath(locale, `/tools/${tool.slug}/`);
            const summary = tool.ai.summary[locale] || tool.shortDescription;
            const isSelected = compareIds.includes(tool.id);
            const canSelect = isSelected || compareIds.length < MAX_COMPARE;

            return (
              <article
                key={tool.id}
                className={`card-flat group flex flex-col justify-between p-5 ${
                  isSelected ? 'border-[var(--accent)]' : ''
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="font-mono-tech truncate text-[10.5px] uppercase tracking-wider text-[var(--text-muted)]">
                        {tool.org.handle} · {t.tiers[tool.org.tier]}
                      </div>
                      <h2 className="mt-1.5 text-[16.5px] font-semibold tracking-[-0.015em] text-[var(--text-primary)]">
                        <a
                          href={href}
                          className="transition-colors group-hover:text-[var(--accent)]"
                        >
                          {tool.name}
                        </a>
                      </h2>
                    </div>
                    <a
                      href={href}
                      aria-label={`${t.card.viewDetails} ${tool.name}`}
                      className="mt-1 shrink-0 text-[var(--text-muted)] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--accent)]"
                    >
                      <ArrowUpRight className="h-4 w-4" />
                    </a>
                  </div>

                  <p className="mt-3 line-clamp-3 text-[13.5px] leading-relaxed text-[var(--text-secondary)]">
                    {summary}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {tool.categories.slice(0, 2).map((cat) => (
                      <span
                        key={cat}
                        className="font-mono-tech rounded-md bg-[var(--bg-subtle)] px-2 py-0.5 text-[10.5px] text-[var(--text-secondary)]"
                      >
                        {formatCategory(cat, locale)}
                      </span>
                    ))}
                    {locale === 'tr' && tool.ai.summaryFallbackTr && (
                      <span
                        className="font-mono-tech rounded-md border border-[var(--border-hairline)] px-1.5 py-0.5 text-[10px] text-[var(--text-muted)]"
                        title={t.card.sourceLangBadge}
                      >
                        EN
                      </span>
                    )}
                    {tool.repo.archived && (
                      <span className="font-mono-tech rounded-md bg-[var(--accent-soft)] px-2 py-0.5 text-[10.5px] text-[var(--accent)]">
                        {t.card.archived}
                      </span>
                    )}
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-[var(--border-hairline)] pt-3.5 text-[11.5px] text-[var(--text-muted)]">
                  <div className="font-mono-tech flex min-w-0 items-center gap-2 truncate">
                    <span className="text-[var(--text-secondary)]">{tool.licenseFamily}</span>
                    {tool.repo.language && (
                      <>
                        <span className="text-[var(--border-strong)]">·</span>
                        <span className="truncate">{tool.repo.language}</span>
                      </>
                    )}
                    <span className="text-[var(--border-strong)]">·</span>
                    <span className="inline-flex shrink-0 items-center gap-1 text-[var(--text-secondary)]">
                      <Star className="h-3 w-3" strokeWidth={1.75} />
                      <span>{tool.repo.stars}</span>
                    </span>
                  </div>

                  <button
                    type="button"
                    disabled={!canSelect}
                    onClick={() => toggleCompare(tool.id)}
                    title={!canSelect ? t.compare.maxReached : undefined}
                    className={`font-mono-tech inline-flex shrink-0 items-center gap-1 rounded-md border px-2 py-0.5 text-[10.5px] transition-colors ${
                      isSelected
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                        : canSelect
                          ? 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-muted)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                          : 'cursor-not-allowed border-[var(--border-hairline)] text-[var(--border-strong)] opacity-50'
                    }`}
                  >
                    {isSelected ? <Check className="h-3 w-3" /> : <Plus className="h-3 w-3" />}
                    <span>{isSelected ? t.card.comparing : t.card.compare}</span>
                  </button>
                </div>
              </article>
            );
          })}
        </section>
      )}

      {/* Floating Compare Tray */}
      {compareTools.length > 0 && (
        <div className="fixed bottom-4 left-1/2 z-50 flex w-[calc(100%-2rem)] max-w-2xl -translate-x-1/2 items-center justify-between gap-3 rounded-lg border border-[#2A2A2E] bg-[#111113] px-4 py-3 text-[#FAF9F6]">
          <div className="flex min-w-0 items-center gap-3">
            <span className="font-mono-tech shrink-0 text-[11.5px] text-[#A8A6A0]">
              {t.compare.trayLabel(compareTools.length)}
            </span>
            <div className="hidden truncate text-[12px] text-[#E5E2DA] sm:block">
              {compareTools.map((item) => item.name).join(' · ')}
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setCompareIds([])}
              className="font-mono-tech rounded-md px-2.5 py-1.5 text-[11px] text-[#A8A6A0] hover:text-white"
            >
              {t.compare.clearButton}
            </button>
            <button
              type="button"
              disabled={compareTools.length < 2}
              onClick={() => setCompareOpen(true)}
              className="rounded-md bg-[var(--accent)] px-3 py-1.5 text-[12.5px] font-medium text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-45"
            >
              {t.compare.openButton}
            </button>
          </div>
        </div>
      )}

      {/* Comparison Matrix Modal */}
      {compareOpen && compareTools.length >= 2 && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#111113]/55 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label={t.compare.modalTitle}
        >
          <div className="max-h-[88vh] w-full max-w-5xl overflow-auto rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)]">
            <div className="sticky top-0 flex items-center justify-between border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-5 py-4">
              <div className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
                <h2 className="text-[16px] font-semibold tracking-[-0.015em] text-[var(--text-primary)]">
                  {t.compare.modalTitle}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setCompareOpen(false)}
                className="font-mono-tech inline-flex items-center gap-1 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
              >
                <X className="h-3.5 w-3.5" />
                <span>{t.compare.closeButton}</span>
              </button>
            </div>

            <div className="overflow-x-auto p-5">
              <table className="w-full border-collapse text-left text-[13px]">
                <thead>
                  <tr className="border-b border-[var(--border-hairline)]">
                    <th className="w-36 pb-3 pr-4 font-mono-tech text-[11px] uppercase tracking-wider text-[var(--text-muted)]" />
                    {compareTools.map((tool) => (
                      <th key={tool.id} className="min-w-[200px] pb-3 pr-4 align-top">
                        <a
                          href={localePath(locale, `/tools/${tool.slug}/`)}
                          className="text-[15.5px] font-semibold text-[var(--text-primary)] hover:text-[var(--accent)]"
                        >
                          {tool.name}
                        </a>
                        <div className="font-mono-tech mt-0.5 text-[10.5px] font-normal text-[var(--text-muted)]">
                          {tool.org.handle}
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-hairline)]">
                  {[
                    { label: t.compare.rows.org, render: (item: CatalogTool) => item.org.name },
                    { label: t.compare.rows.tier, render: (item: CatalogTool) => t.tiers[item.org.tier] },
                    { label: t.compare.rows.license, render: (item: CatalogTool) => item.license, mono: true },
                    { label: t.compare.rows.type, render: (item: CatalogTool) => item.softwareType ?? '—', mono: true },
                    { label: t.compare.rows.language, render: (item: CatalogTool) => item.repo.language ?? '—', mono: true },
                    { label: t.compare.rows.status, render: (item: CatalogTool) => item.developmentStatus ?? '—', mono: true },
                    { label: t.compare.rows.stars, render: (item: CatalogTool) => String(item.repo.stars), mono: true },
                    { label: t.compare.rows.maintenance, render: (item: CatalogTool) => item.maintenanceType ?? '—', mono: true },
                    {
                      label: t.compare.rows.platforms,
                      render: (item: CatalogTool) => (item.platforms.length ? item.platforms.join(', ') : '—'),
                      mono: true,
                    },
                    {
                      label: t.compare.rows.summary,
                      render: (item: CatalogTool) => item.ai.summary[locale] || item.shortDescription,
                    },
                  ].map((row) => (
                    <tr key={row.label}>
                      <td className="py-3 pr-4 align-top font-mono-tech text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                        {row.label}
                      </td>
                      {compareTools.map((tool) => (
                        <td
                          key={tool.id}
                          className={`py-3 pr-4 align-top text-[var(--text-primary)] ${
                            row.mono ? 'font-mono-tech text-[12px]' : 'leading-relaxed text-[var(--text-secondary)]'
                          }`}
                        >
                          {row.render(tool)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
