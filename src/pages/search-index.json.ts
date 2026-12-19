import type { APIRoute } from 'astro';
import { getCollection, render } from 'astro:content';
import { pages } from '@/data/pages';
import type { SearchDoc } from '@/lib/search';
import { getChapters } from '@/lib/book';

type ContentCollection = 'get-started' | 'modules' | 'subpages' | 'articles';

const collections: ContentCollection[] = ['get-started', 'modules', 'subpages', 'articles'];
const sectionOrder = ['Get started', 'Modules', 'System Design', 'Changelog', 'Home'];

function pathFor(collection: ContentCollection, id: string, data: { module?: string; sub?: string }) {
  if (collection === 'get-started') return `/get-started/${id}`;
  if (collection === 'modules') return `/modules/${id}`;
  if (!data.module || !data.sub) return null;
  if (collection === 'subpages') return `/modules/${data.module}/${data.sub}`;
  const prefix = `${data.module}-${data.sub}-`;
  if (!id.startsWith(prefix)) return null;
  return `/modules/${data.module}/${data.sub}/${id.slice(prefix.length)}`;
}

function extractSnippet(body: string | undefined): string | undefined {
  if (!body) return undefined;
  const cleaned = body
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/^import\s+.*$/gm, ' ')
    .replace(/^export\s+.*$/gm, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/^#{1,6}\s+.*$/gm, ' ')
    .replace(/!\[[^\]]*]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[`*_>~|]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) return undefined;
  return cleaned.length > 220 ? `${cleaned.slice(0, 217).trimEnd()}...` : cleaned;
}

function extractCodeHint(body: string | undefined): string | undefined {
  if (!body) return undefined;
  const match = body.match(/```[^\n]*\n([\s\S]*?)```/);
  if (!match?.[1]) return undefined;
  const lines = match[1]
    .split('\n')
    .map((line) => line.trimEnd())
    .filter(Boolean)
    .slice(0, 4);
  if (lines.length === 0) return undefined;
  const text = lines.join('\n');
  return text.length > 160 ? `${text.slice(0, 157).trimEnd()}...` : text;
}

export const GET: APIRoute = async () => {
  const docs = new Map<string, SearchDoc>();
  for (const page of pages) {
    docs.set(page.path, {
      path: page.path,
      title: page.title,
      section: page.section,
      description: page.description,
      headings: [],
    });
  }

  await Promise.all(
    collections.map(async (collection) => {
      const entries = await getCollection(collection);
      await Promise.all(
        entries.map(async (entry) => {
          const id = entry.id.replace(/\.mdx$/, '');
          const data = entry.data as { module?: string; sub?: string };
          const path = pathFor(collection, id, data);
          if (!path) return;
          const base = docs.get(path);
          if (!base) return;
          const { headings } = await render(entry);
          const seen = new Set<string>();
          const toc = headings
            .filter((heading) => heading.depth === 2 || heading.depth === 3)
            .filter((heading) => {
              if (seen.has(heading.slug)) return false;
              seen.add(heading.slug);
              return true;
            })
            .map((heading) => ({ text: heading.text, slug: heading.slug }));
          const snippet = extractSnippet(entry.body);
          const codeHint = extractCodeHint(entry.body);
          docs.set(path, {
            ...base,
            headings: toc,
            ...(snippet ? { snippet } : {}),
            ...(codeHint ? { codeHint } : {}),
          });
        }),
      );
    }),
  );
  const chapters = await getChapters();
  await Promise.all(
    chapters.map(async (chapter) => {
      const { headings } = await render(chapter.entry);
      const seen = new Set<string>();
      const toc = headings
        .filter((heading) => heading.depth === 2 || heading.depth === 3)
        .filter((heading) => {
          if (seen.has(heading.slug)) return false;
          seen.add(heading.slug);
          return true;
        })
        .map((heading) => ({ text: heading.text, slug: heading.slug }));
      const snippet = extractSnippet(chapter.entry.body);
      const codeHint = extractCodeHint(chapter.entry.body);
      docs.set(chapter.path, {
        path: chapter.path,
        title: chapter.title,
        section: 'System Design',
        description: `Bab ${chapter.number} · System Design Interview`,
        headings: toc,
        ...(snippet ? { snippet } : {}),
        ...(codeHint ? { codeHint } : {}),
      });
    }),
  );

  const list = [...docs.values()].sort(
    (a, b) =>
      sectionOrder.indexOf(a.section) - sectionOrder.indexOf(b.section) ||
      a.title.localeCompare(b.title),
  );
  return new Response(JSON.stringify(list), {
    headers: { 'Content-Type': 'application/json' },
  });
};
