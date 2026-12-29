import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import type { CatalogTool } from '../../src/lib/types';

const EMBED_CACHE_PATH = path.resolve(process.cwd(), 'data/cache/embeddings.json');
const MODEL_ID = 'Xenova/all-MiniLM-L6-v2';

function cosineSimilarity(a: number[], b: number[]): number {
  let dot = 0;
  let normA = 0;
  let normB = 0;
  const len = Math.min(a.length, b.length);
  for (let i = 0; i < len; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  const denom = Math.sqrt(normA) * Math.sqrt(normB);
  return denom === 0 ? 0 : dot / denom;
}

function buildEmbeddingInput(tool: CatalogTool): string {
  return [
    tool.name,
    tool.org.name,
    tool.categories.join(', '),
    tool.ai.tags.join(', '),
    tool.shortDescription,
    tool.features.slice(0, 6).join('. '),
    tool.longDescription.slice(0, 500),
  ]
    .filter(Boolean)
    .join('. ');
}

export async function attachSimilarTools(tools: CatalogTool[]): Promise<{
  tools: CatalogTool[];
  mode: 'transformers' | 'lexical-fallback';
}> {
  let cache: Record<string, number[]> = {};
  if (existsSync(EMBED_CACHE_PATH)) {
    try {
      cache = JSON.parse(await readFile(EMBED_CACHE_PATH, 'utf8'));
    } catch {
      cache = {};
    }
  }

  const missing = tools.filter((t) => !Array.isArray(cache[t.contentHash]) || cache[t.contentHash].length === 0);

  if (missing.length > 0) {
    try {
      console.log(`[embed] Computing local embeddings (${MODEL_ID}) for ${missing.length} tool(s)...`);
      const { pipeline } = await import('@huggingface/transformers');
      const extractor = await pipeline('feature-extraction', MODEL_ID, {
        dtype: 'q8',
      });

      for (const tool of missing) {
        const output = await extractor(buildEmbeddingInput(tool), {
          pooling: 'mean',
          normalize: true,
        });
        const vec = Array.from(output.data as Float32Array).map((v) => Math.round(v * 10000) / 10000);
        cache[tool.contentHash] = vec;
      }

      await mkdir(path.dirname(EMBED_CACHE_PATH), { recursive: true });
      await writeFile(EMBED_CACHE_PATH, JSON.stringify(cache), 'utf8');
      console.log(`[embed] Cached ${Object.keys(cache).length} vectors.`);
    } catch (err) {
      console.warn('[embed] Transformers embedding unavailable, falling back to category/tag similarity:', (err as Error).message);
      return {
        tools: attachLexicalSimilarTools(tools),
        mode: 'lexical-fallback',
      };
    }
  } else {
    console.log(`[embed] Reusing ${tools.length} cached local embeddings.`);
  }

  const withSimilar = tools.map((tool) => {
    const vecA = cache[tool.contentHash];
    if (!vecA) return tool;

    const scored = tools
      .filter((other) => other.id !== tool.id && cache[other.contentHash])
      .map((other) => ({
        id: other.id,
        score: cosineSimilarity(vecA, cache[other.contentHash]),
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 4);

    return {
      ...tool,
      similarIds: scored.map((s) => s.id),
    };
  });

  return { tools: withSimilar, mode: 'transformers' };
}

function attachLexicalSimilarTools(tools: CatalogTool[]): CatalogTool[] {
  return tools.map((tool) => {
    const tagSet = new Set([...tool.categories, ...tool.ai.tags]);
    const scored = tools
      .filter((other) => other.id !== tool.id)
      .map((other) => {
        let overlap = 0;
        for (const t of [...other.categories, ...other.ai.tags]) {
          if (tagSet.has(t)) overlap++;
        }
        if (other.org.handle === tool.org.handle) overlap += 0.5;
        return { id: other.id, score: overlap };
      })
      .filter((s) => s.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 4);

    return {
      ...tool,
      similarIds: scored.map((s) => s.id),
    };
  });
}
