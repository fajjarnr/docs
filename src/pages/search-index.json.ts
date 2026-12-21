import type { APIRoute } from 'astro';
import { getCollection, render } from 'astro:content';
import { getCourses, getRoadmapCourses } from '@/lib/course';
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
  const courses = await getCourses();
  const roadmap = getRoadmapCourses(courses);
  const docs = new Map<string, SearchDoc>();

  const staticPages: SearchDoc[] = [
    {
      path: '/',
      title: 'Docs Fajar',
      section: 'Home',
      description:
        'A platform engineering roadmap from RHEL system administration to SRE, plus System Design Interview, with progress saved in your browser.',
      headings: [],
    },
    {
      path: '/courses',
      title: 'Courses',
      section: 'Courses',
      description: `${roadmap.length}-course platform engineering roadmap and other courses on Docs Fajar.`,
      headings: [],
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

  for (const course of courses) {
    docs.set(course.path, {
      path: course.path,
      title: course.title,
      section: 'Course',
      description: course.description,
      headings: course.chapters.map((chapter) => ({
        text: `Chapter ${chapter.number}: ${chapter.title}`,
        slug: `chapter-${chapter.id}`,
      })),
    });
  }

  const entries = await getCollection('book');
  const entriesById = new Map(
    entries.map((entry) => [entry.id.replace(/\.md$/, ''), entry]),
  );

  await Promise.all(
    courses.flatMap((course) =>
      course.lessons.map(async (lesson) => {
        const chapter = course.chapters.find((item) =>
          item.lessons.some((entry) => entry.path === lesson.path),
        );
        const entry = entriesById.get(`${course.slug}/${lesson.slug}`);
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
          description: `${course.title} · Lesson ${lesson.number}${chapter ? ` · Chapter ${chapter.number} · ${chapter.title}` : ''}`,
          headings: toc,
          ...(snippet ? { snippet } : {}),
          ...(codeHint ? { codeHint } : {}),
        });
      }),
    ),
  );

  for (const course of courses) {
    for (const chapter of course.chapters) {
      if (!chapter.quiz) continue;
      docs.set(chapter.quiz.path, {
        path: chapter.quiz.path,
        title: `Chapter ${chapter.number} quiz: ${chapter.title}`,
        section: 'Quizzes',
        description: `${course.title} · ${chapter.quiz.questionCount} questions · ${chapter.title}`,
        headings: [],
      });
    }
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
