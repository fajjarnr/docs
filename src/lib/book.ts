import { getCollection, type CollectionEntry } from 'astro:content';

export type Chapter = {
  id: string;
  path: string;
  number: string;
  title: string;
  entry: CollectionEntry<'book'>;
};

export async function getChapters(): Promise<Chapter[]> {
  const entries = await getCollection('book');
  return entries
    .map((entry) => {
      const id = entry.id.replace(/\.md$/, '');
      const title = entry.body?.match(/^#\s+(.+)$/m)?.[1]?.trim() ?? id;
      return { id, path: `/system-design/${id}`, number: id.slice(0, 2), title, entry };
    })
    .sort((a, b) => a.id.localeCompare(b.id));
}
