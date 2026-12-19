export type SearchHeading = { text: string; slug: string };

export type SearchDoc = {
  path: string;
  title: string;
  section: string;
  description: string;
  headings: SearchHeading[];
  snippet?: string;
  codeHint?: string;
};

export type Range = [number, number];

export type SearchHit = {
  id: string;
  path: string;
  href: string;
  title: string;
  section: string;
  label: string;
  labelRanges: Range[];
  sublabel: string;
  sublabelRanges: Range[];
  score: number;
};

const WORD_BOUNDARY = /[\s/\-_.#]/;

export function findMatch(text: string, query: string): { score: number; ranges: Range[] } | null {
  if (!query) return { score: 0, ranges: [] };
  const lower = text.toLowerCase();
  const direct = lower.indexOf(query);
  if (direct !== -1) {
    const boundary = direct === 0 || WORD_BOUNDARY.test(lower[direct - 1] ?? '');
    const score = 120 - Math.min(direct, 24) + (boundary ? 30 : 0) + (direct === 0 ? 30 : 0) + query.length * 3;
    return { score, ranges: [[direct, direct + query.length]] };
  }
  const tokens = query.split(' ').filter(Boolean);
  if (tokens.length > 1) {
    const merged: Range[] = [];
    let score = 0;
    for (const token of tokens) {
      const match = findMatch(text, token);
      if (!match) return null;
      score += match.score;
      merged.push(...match.ranges);
    }
    merged.sort((a, b) => a[0] - b[0]);
    const ranges: Range[] = [];
    for (const range of merged) {
      const last = ranges[ranges.length - 1];
      if (last && range[0] <= last[1]) last[1] = Math.max(last[1], range[1]);
      else ranges.push([range[0], range[1]]);
    }
    return { score: (score / tokens.length) * 0.85, ranges };
  }
  let ti = 0;
  let prev = -2;
  let streak = 0;
  let score = 0;
  const ranges: Range[] = [];
  for (const ch of query) {
    if (ch === ' ') continue;
    let found = -1;
    for (let i = ti; i < lower.length; i++) {
      if (lower[i] === ch) {
        found = i;
        break;
      }
    }
    if (found === -1) return null;
    const boundary = found === 0 || WORD_BOUNDARY.test(lower[found - 1] ?? '');
    streak = found === prev + 1 ? streak + 1 : 1;
    score += 6 + (boundary ? 10 : 0) + streak * 3 - Math.min(found - prev - 1, 10);
    const last = ranges[ranges.length - 1];
    if (last && last[1] === found) last[1] = found + 1;
    else ranges.push([found, found + 1]);
    prev = found;
    ti = found + 1;
  }
  return { score: Math.max(1, score) * 0.6, ranges };
}

export function pageHit(doc: SearchDoc, tag = doc.section): SearchHit {
  return {
    id: doc.path,
    path: doc.path,
    href: doc.path,
    title: doc.title,
    section: tag,
    label: doc.title,
    labelRanges: [],
    sublabel: doc.description,
    sublabelRanges: [],
    score: 0,
  };
}

export function searchDocs(docs: SearchDoc[], rawQuery: string): SearchHit[] {
  const query = rawQuery.trim().toLowerCase().replace(/\s+/g, ' ');
  if (!query) return [];
  const hits: SearchHit[] = [];
  for (const doc of docs) {
    const titleMatch = findMatch(doc.title, query);
    const descriptionMatch = findMatch(doc.description, query);
    const sectionMatch = findMatch(doc.section, query);
    let best = 0;
    let contextRanges: Range[] = [];
    let bestIsTitle = false;
    for (const [match, weight, isTitle] of [
      [titleMatch, 3, true],
      [descriptionMatch, 1.1, false],
      [sectionMatch, 0.5, false],
    ] as const) {
      if (!match) continue;
      const score = match.score * weight;
      if (score > best) {
        best = score;
        bestIsTitle = isTitle;
        contextRanges = descriptionMatch?.ranges ?? [];
      }
    }
    if (best > 0) {
      hits.push({
        id: doc.path,
        path: doc.path,
        href: doc.path,
        title: doc.title,
        section: doc.section,
        label: doc.title,
        labelRanges: titleMatch?.ranges ?? [],
        sublabel: doc.description,
        sublabelRanges: contextRanges,
        score: best,
      });
    }
    for (const heading of doc.headings) {
      const match = findMatch(heading.text, query);
      if (!match) continue;
      hits.push({
        id: `${doc.path}#${heading.slug}`,
        path: doc.path,
        href: `${doc.path}#${heading.slug}`,
        title: doc.title,
        section: doc.section,
        label: heading.text,
        labelRanges: match.ranges,
        sublabel: doc.title,
        sublabelRanges: bestIsTitle ? [] : titleMatch?.ranges ?? [],
        score: match.score * 2,
      });
    }
  }
  hits.sort((a, b) => b.score - a.score || a.title.localeCompare(b.title));
  return hits.slice(0, 8);
}
