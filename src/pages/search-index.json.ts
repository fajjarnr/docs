import type { APIRoute } from 'astro';
import { getCollection, render } from 'astro:content';
import { getCourse } from '@/lib/course';
import type { SearchDoc } from '@/lib/search';

const SECTION_ORDER = ['Course', 'Lessons', 'Quizzes', 'My learning', 'Courses', 'Home', 'Changelog'];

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
  const course = await getCourse();
  const docs = new Map<string, SearchDoc>();

  const staticPages: SearchDoc[] = [
    {
      path: '/',
      title: 'Docs Fajar',
      section: 'Home',
      description:
        'Study system design with 31 Indonesian chapters, unit quizzes, and progress saved in your browser.',
      headings: [],
    },
    {
      path: '/courses',
      title: 'Courses',
      section: 'Courses',
      description: 'Every course published on Docs Fajar.',
      headings: [],
    },
    {
      path: course.path,
      title: course.title,
      section: 'Course',
      description: course.description,
      headings: course.units.map((unit) => ({
        text: `Unit ${unit.number}: ${unit.title}`,
        slug: `unit-${unit.id}`,
      })),
    },
    {
      path: '/learn',
      title: 'My learning',
      section: 'My learning',
      description: 'Lesson completion, quiz scores, and saved progress in this browser.',
      headings: [],
    },
    {
      path: '/changelog',
      title: 'Changelog',
      section: 'Changelog',
      description: 'Course releases and site updates.',
      headings: [],
    },
  ];
  for (const page of staticPages) docs.set(page.path, page);

  const entries = await getCollection('book');
  const entriesBySlug = new Map(entries.map((entry) => [entry.id.replace(/\.md$/, ''), entry]));

  await Promise.all(
    course.lessons.map(async (lesson) => {
      const unit = course.units.find((item) =>
        item.lessons.some((entry) => entry.path === lesson.path),
      );
      const entry = entriesBySlug.get(lesson.slug);
      if (!entry) return;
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
      docs.set(lesson.path, {
        path: lesson.path,
        title: lesson.title,
        section: 'Lessons',
        description: unit
          ? `Lesson ${lesson.number} · Unit ${unit.number} · ${unit.title}`
          : `Lesson ${lesson.number}`,
        headings: toc,
        ...(snippet ? { snippet } : {}),
        ...(codeHint ? { codeHint } : {}),
      });
    }),
  );

  for (const unit of course.units) {
    docs.set(unit.quiz.path, {
      path: unit.quiz.path,
      title: `Unit ${unit.number} quiz: ${unit.title}`,
      section: 'Quizzes',
      description: `${unit.quiz.questionCount} questions · ${unit.title}`,
      headings: [],
    });
  }

  const list = [...docs.values()].sort(
    (a, b) =>
      SECTION_ORDER.indexOf(a.section) - SECTION_ORDER.indexOf(b.section) ||
      a.title.localeCompare(b.title),
  );
  return new Response(JSON.stringify(list), {
    headers: { 'Content-Type': 'application/json' },
  });
};
