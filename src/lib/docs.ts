import { getCollection } from 'astro:content';
import { pages } from '@/data/pages';
import { readingTime } from '@/lib/reading-time';
import { deriveTags, isDocPath, type DocPage } from '@/lib/taxonomy';

type ContentCollection = 'get-started' | 'modules' | 'subpages' | 'articles';

const collections: ContentCollection[] = ['get-started', 'modules', 'subpages', 'articles'];

type EntryData = {
  title?: string;
  description?: string;
  updated?: string;
  heroImage?: string;
  module?: string;
  sub?: string;
  tags?: string[];
};

type EntryLike = {
  id: string;
  body?: string;
  data: EntryData;
};

function pathFor(collection: ContentCollection, id: string, data: EntryData): string | null {
  if (collection === 'get-started') return `/get-started/${id}`;
  if (collection === 'modules') return `/modules/${id}`;
  if (!data.module || !data.sub) return null;
  if (collection === 'subpages') return `/modules/${data.module}/${data.sub}`;
  const prefix = `${data.module}-${data.sub}-`;
  if (!id.startsWith(prefix)) return null;
  return `/modules/${data.module}/${data.sub}/${id.slice(prefix.length)}`;
}

async function entriesByPath(): Promise<Map<string, EntryLike>> {
  const byPath = new Map<string, EntryLike>();
  await Promise.all(
    collections.map(async (collection) => {
      const entries = await getCollection(collection);
      for (const entry of entries) {
        const id = entry.id.replace(/\.mdx$/, '');
        const path = pathFor(collection, id, entry.data as EntryData);
        if (path) byPath.set(path, entry as unknown as EntryLike);
      }
    }),
  );
  return byPath;
}

export async function getDocs(): Promise<DocPage[]> {
  const byPath = await entriesByPath();
  const docs: DocPage[] = [];

  for (const page of pages) {
    if (!isDocPath(page.path)) continue;
    const entry = byPath.get(page.path);
    const data = entry?.data;
    const title = data?.title ?? page.title;
    const description = data?.description ?? page.description;
    const updated = data?.updated ?? page.updated ?? '2026-10-11';
    const heroImage = data?.heroImage ?? page.heroImage;
    const merged: DocPage = {
      ...page,
      title,
      description,
      updated,
      heroImage,
      readingMinutes: readingTime(entry?.body ?? description),
      tags: [],
    };
    const extra = (data?.tags ?? []).filter((tag) => tag.trim());
    merged.tags = [...new Set([...deriveTags(merged), ...extra])];
    docs.push(merged);
  }

  return docs;
}

export async function getEntryMeta() {
  return entriesByPath();
}
