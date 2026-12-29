import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import type { CatalogMeta, CatalogTool, ValidationIssue } from './types';

export async function loadCatalogData(): Promise<{ tools: CatalogTool[]; meta: CatalogMeta }> {
  const catalogPath = path.resolve(process.cwd(), 'public/data/catalog.json');
  const metaPath = path.resolve(process.cwd(), 'public/data/meta.json');
  const tools = JSON.parse(await readFile(catalogPath, 'utf8')) as CatalogTool[];
  const meta = JSON.parse(await readFile(metaPath, 'utf8')) as CatalogMeta;
  return { tools, meta };
}

export async function loadValidationReport(): Promise<ValidationIssue[]> {
  const reportPath = path.resolve(process.cwd(), 'data/reports/validation.json');
  if (!existsSync(reportPath)) return [];
  const data = JSON.parse(await readFile(reportPath, 'utf8')) as { issues?: ValidationIssue[] };
  return data.issues ?? [];
}
