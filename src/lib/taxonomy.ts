import {
  modules,
  moduleArticles,
  moduleSubpages,
  getStarted,
  type PageMeta,
} from '@/data/pages';

export type DocPage = PageMeta & {
  readingMinutes: number;
  tags: string[];
};

export type SeriesGroup = {
  name: string;
  slug: string;
  description: string;
  items: DocPage[];
};

export type RelatedTag = {
  slug: string;
  label: string;
  weight: number;
};

export type TagInfo = {
  slug: string;
  label: string;
  pages: DocPage[];
  count: number;
  related: RelatedTag[];
};

export type TagIndex = {
  tags: TagInfo[];
  bySlug: Map<string, TagInfo>;
  edges: [string, string, number][];
};

export type SeriesPosition = {
  series: SeriesGroup;
  index: number;
  part: number;
  total: number;
};

const TITLE_STOPWORDS: Record<string, true> = {
  the: true,
  and: true,
  for: true,
  with: true,
  from: true,
  that: true,
  this: true,
  your: true,
  you: true,
  are: true,
  was: true,
  not: true,
  but: true,
  can: true,
  into: true,
  over: true,
  under: true,
  about: true,
};

export function slugifyTag(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function isDocPath(path: string): boolean {
  return path.startsWith('/get-started/') || path.startsWith('/modules/');
}

export function deriveTags(page: Pick<PageMeta, 'path' | 'title' | 'section'>): string[] {
  const tags = new Set<string>();
  if (page.section) tags.add(page.section);

  if (page.section === 'Get started') {
    tags.add(page.title);
  } else if (page.section === 'Modules') {
    const parts = page.path.split('/').filter(Boolean);
    const moduleSlug = parts[1];
    const subSlug = parts[2];
    if (moduleSlug) {
      const module = modules.find((item) => item.path === `/modules/${moduleSlug}`);
      if (module) tags.add(module.title);
      if (subSlug) {
        const sub = (moduleSubpages[moduleSlug] ?? []).find(
          (item) => item.path === `/modules/${moduleSlug}/${subSlug}`,
        );
        if (sub) tags.add(sub.title);
      }
    }
  } else if (page.section === 'Changelog') {
    tags.add('Changelog');
  }

  return [...tags];
}

export function buildSeries(docs: DocPage[]): SeriesGroup[] {
  const byPath = new Map(docs.map((doc) => [doc.path, doc]));
  const groups: SeriesGroup[] = [];

  const getStartedItems = getStarted
    .map((page: PageMeta) => byPath.get(page.path))
    .filter((page): page is DocPage => Boolean(page));
  if (getStartedItems.length > 0) {
    groups.push({
      name: 'Get started',
      slug: 'get-started',
      description: 'The ordered onboarding path from quickstart through troubleshooting.',
      items: getStartedItems,
    });
  }

  for (const module of modules) {
    const moduleSlug = module.path.split('/').pop() ?? '';
    const items: DocPage[] = [];
    const modulePage = byPath.get(module.path);
    if (modulePage) items.push(modulePage);
    for (const sub of (moduleSubpages[moduleSlug] ?? []) as { path: string; title: string; description: string }[]) {
      const subPage = byPath.get(sub.path);
      if (subPage) items.push(subPage);
      const subSlug = sub.path.split('/').pop() ?? '';
      for (const article of (moduleArticles[moduleSlug]?.[subSlug] ?? []) as { path: string; title: string; description: string }[]) {
        const articlePage = byPath.get(article.path);
        if (articlePage) items.push(articlePage);
      }
    }
    if (items.length > 0) {
      groups.push({
        name: module.title,
        slug: moduleSlug,
        description: module.description,
        items,
      });
    }
  }

  return groups;
}

export function seriesForPath(groups: SeriesGroup[], path: string): SeriesPosition | null {
  for (const series of groups) {
    const index = series.items.findIndex((item) => item.path === path);
    if (index === -1) continue;
    return { series, index, part: index + 1, total: series.items.length };
  }
  return null;
}

export function buildTagIndex(docs: DocPage[]): TagIndex {
  const tagMap = new Map<string, TagInfo>();
  const edges = new Map<string, number>();

  for (const doc of docs) {
    const unique = [...new Set(doc.tags)];
    for (const label of unique) {
      const slug = slugifyTag(label);
      if (!slug) continue;
      const entry = (tagMap.get(slug) ?? { slug, label: label as string, pages: [], count: 0, related: [] }) as TagInfo;
      entry.pages.push(doc as DocPage);
      entry.count = entry.pages.length;
      tagMap.set(slug, entry);
    }

    const slugs = [...new Set(unique.map((tag) => slugifyTag(tag as string)).filter(Boolean))].sort();
    for (let i = 0; i < slugs.length; i++) {
      for (let j = i + 1; j < slugs.length; j++) {
        const key = `${slugs[i]}|${slugs[j]}`;
        edges.set(key, (edges.get(key) ?? 0) + 1);
      }
    }
  }

  const edgeList: [string, string, number][] = [...edges.entries()].map(([key, weight]) => {
    const [a, b] = key.split('|');
    return [a, b, weight];
  });

  for (const [a, b, weight] of edgeList) {
    const tagA = tagMap.get(a);
    const tagB = tagMap.get(b);
    if (!tagA || !tagB) continue;
    tagA.related.push({ slug: tagB.slug, label: tagB.label, weight });
    tagB.related.push({ slug: tagA.slug, label: tagA.label, weight });
  }

  for (const tag of tagMap.values()) {
    tag.related.sort((a, b) => b.weight - a.weight || a.label.localeCompare(b.label));
  }

  const tags = [...tagMap.values()].sort(
    (a, b) => b.count - a.count || a.label.localeCompare(b.label),
  );

  return { tags, bySlug: tagMap, edges: edgeList };
}

export function titleWords(title: string): Set<string> {
  const words = new Set<string>();
  for (const word of title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)) {
    if (word.length > 2 && !TITLE_STOPWORDS[word]) words.add(word);
  }
  return words;
}

export function relatedDocs(currentPath: string, docs: DocPage[], limit = 3): DocPage[] {
  const current = docs.find((doc) => doc.path === currentPath);
  if (!current) return [];
  const currentTags = new Set(current.tags);
  const currentWords = titleWords(current.title);

  return docs
    .filter((doc) => doc.path !== current.path)
    .map((doc) => {
      const sharedTags = doc.tags.filter((tag) => currentTags.has(tag)).length;
      const sharedWords = [...titleWords(doc.title)].filter((word) => currentWords.has(word)).length;
      return { doc, score: sharedTags * 3 + sharedWords };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || a.doc.title.localeCompare(b.doc.title))
    .slice(0, limit)
    .map((entry) => entry.doc);
}
