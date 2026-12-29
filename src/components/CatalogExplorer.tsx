import { useMemo, useState } from 'react';
import { ArrowUpRight, Search, Star, X } from 'lucide-react';
import type { CatalogMeta, CatalogTool, Locale, OrgTier } from '@/lib/types';
import { createCatalogSearch } from '@/lib/search';
import { formatCategory, formatDate, getDictionary, localePath } from '@/i18n';

interface Props {
  tools: CatalogTool[];
  meta: CatalogMeta;
  locale: Locale;
}

type SortKey = 'stars' | 'recent' | 'name';

export default function CatalogExplorer({ tools, meta, locale }: Props) {
  const t = getDictionary(locale);
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedLicense, setSelectedLicense] = useState<string>('all');
  const [selectedTier, setSelectedTier] = useState<OrgTier | 'all'>('all');
  const [selectedLang, setSelectedLang] = useState<string>('all');
  const [sortBy, setSortBy] = useState<SortKey>('stars');

  const searchFn = useMemo(() => createCatalogSearch(tools, locale), [tools, locale]);

  const topCategories = useMemo(() => meta.facets.categories.slice(0, 10), [meta.facets.categories]);
  const topLicenses = useMemo(() => meta.facets.licenseFamilies.slice(0, 8), [meta.facets.licenseFamilies]);
  const topLanguages = useMemo(() => meta.facets.repoLanguages.slice(0, 12), [meta.facets.repoLanguages]);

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
      // Preserve search relevance order when user actively searches.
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

  return (
    <div className="mx-auto max-w-6xl px-4 pb-12 sm:px-6">
      {/* Editorial Hero */}
      <section className="pt-14 pb-10 sm:pt-20 sm:pb-12">
        <div className="eyebrow mb-4 flex items-center gap-2">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
          <span>{t.hero.eyebrow}</span>
        </div>

        <h1 className="max-w-3xl text-3xl leading-[1.12] font-semibold tracking-[-0.03em] text-[var(--text-primary)] sm:text-5xl">
          {t.hero.title}{' '}
          <span className="text-[var(--text-muted)] font-normal">{t.hero.titleMuted}</span>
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
            <span className="font-mono-tech text-[11px] text-[var(--text-muted)] uppercase tracking-wider">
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

        {/* Hairline Metrics Strip */}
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
                  ? 'border-[var(--text-primary)] bg-[var(--text-primary)] text-[var(--bg-canvas)] font-medium'
                  : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
              }`}
            >
              <span>{t.tiers[tier.value] ?? tier.value}</span>
              <span className={`font-mono-tech text-[10.5px] ${selectedTier === tier.value ? 'opacity-75' : 'text-[var(--text-muted)]'}`}>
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
            return (
              <a
                key={tool.id}
                href={href}
                className="card-flat group flex flex-col justify-between p-5"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="font-mono-tech truncate text-[10.5px] uppercase tracking-wider text-[var(--text-muted)]">
                        {tool.org.handle} · {t.tiers[tool.org.tier]}
                      </div>
                      <h2 className="mt-1.5 text-[16.5px] font-semibold tracking-[-0.015em] text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
                        {tool.name}
                      </h2>
                    </div>
                    <ArrowUpRight className="mt-1 h-4 w-4 shrink-0 text-[var(--text-muted)] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--accent)]" />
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
                    {tool.inferredCategories && (
                      <span
                        className="font-mono-tech rounded-md border border-[var(--border-hairline)] px-1.5 py-0.5 text-[10px] text-[var(--text-muted)]"
                        title={t.card.inferredBadge}
                      >
                        auto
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
                  <div className="font-mono-tech flex items-center gap-2.5 truncate">
                    <span className="text-[var(--text-secondary)]">{tool.licenseFamily}</span>
                    {tool.repo.language && (
                      <>
                        <span className="text-[var(--border-strong)]">·</span>
                        <span>{tool.repo.language}</span>
                      </>
                    )}
                  </div>
                  <div className="font-mono-tech inline-flex shrink-0 items-center gap-1 text-[var(--text-secondary)]">
                    <Star className="h-3 w-3" strokeWidth={1.75} />
                    <span>{tool.repo.stars}</span>
                  </div>
                </div>
              </a>
            );
          })}
        </section>
      )}
    </div>
  );
}
