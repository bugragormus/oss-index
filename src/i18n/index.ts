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

const CATEGORY_LABELS_TR: Record<string, string> = {
  'application-development': 'Uygulama Geliştirme',
  'data-collection': 'Veri Toplama',
  'geographic-information-systems': 'CBS / Haritalama',
  'data-analytics': 'Veri Analitiği',
  'document-management': 'Belge Yönetimi',
  'data-visualization': 'Veri Görselleştirme',
  'identity-management': 'Kimlik Yönetimi',
  'design-system': 'Tasarım Sistemi',
  'digital-citizenship': 'Dijital Vatandaşlık',
  'website-builder': 'Web Arayüzü',
  security: 'Güvenlik',
  'cloud-infrastructure': 'Bulut ve Altyapı',
  collaboration: 'İşbirliği',
  finance: 'Finans ve Muhasebe',
  'machine-learning': 'Makine Öğrenimi',
  translation: 'Çeviri',
  other: 'Diğer',
};

export function formatCategory(slug: string, locale: Locale = 'en'): string {
  if (locale === 'tr' && CATEGORY_LABELS_TR[slug]) {
    return CATEGORY_LABELS_TR[slug];
  }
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
