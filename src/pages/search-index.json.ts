import type { APIRoute } from 'astro';
import { getCollection, render } from 'astro:content';
import { pages } from '@/data/pages';
import type { SearchDoc } from '@/lib/search';

type ContentCollection = 'get-started' | 'modules' | 'subpages' | 'articles';

const collections: ContentCollection[] = ['get-started', 'modules', 'subpages', 'articles'];
const sectionOrder = ['Get started', 'Modules', 'Changelog', 'Home'];

function pathFor(collection: ContentCollection, id: string, data: { module?: string; sub?: string }) {
  if (collection === 'get-started') return `/get-started/${id}`;
  if (collection === 'modules') return `/modules/${id}`;
  if (!data.module || !data.sub) return null;
  if (collection === 'subpages') return `/modules/${data.module}/${data.sub}`;
  const prefix = `${data.module}-${data.sub}-`;
  if (!id.startsWith(prefix)) return null;
  return `/modules/${data.module}/${data.sub}/${id.slice(prefix.length)}`;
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
          docs.set(path, { ...base, headings: toc });
        }),
      );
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
