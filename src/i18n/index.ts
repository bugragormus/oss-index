import { en, type Dictionary } from './en';
import { tr } from './tr';
import type { Locale } from '@/lib/types';

export function getDictionary(locale: Locale): Dictionary {
  return locale === 'tr' ? tr : en;
}

export function localePath(locale: Locale, subPath = '/'): string {
  const clean = subPath.startsWith('/') ? subPath : `/${subPath}`;
  if (locale === 'en') return clean;
  return clean === '/' ? '/tr/' : `/tr${clean}`;
}

export function formatCategory(slug: string): string {
  return slug
    .split('-')
    .map((part) => (part ? part[0].toUpperCase() + part.slice(1) : ''))
    .join(' ');
}

export function formatDate(iso: string | null, locale: Locale): string {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso.slice(0, 10);
  return date.toLocaleDateString(locale === 'tr' ? 'tr-TR' : 'en-GB', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}
