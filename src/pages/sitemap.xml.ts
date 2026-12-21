import type { APIRoute } from 'astro';
import { getCourses } from '@/lib/course';

export const GET: APIRoute = async ({ site }) => {
  const origin = site ?? new URL('https://docs.fajjjar.my.id');
  const courses = await getCourses();
  const entries = [
    { path: '/', updated: '2026-12-21' },
    { path: '/courses', updated: '2026-12-21' },
    ...courses.map((course) => ({ path: course.path, updated: '2026-12-21' })),
    { path: '/learn', updated: '2026-12-21' },
    { path: '/changelog', updated: '2026-12-21' },
    ...courses.flatMap((course) =>
      course.lessons.map((lesson) => ({ path: lesson.path, updated: '2026-12-21' })),
    ),
    ...courses.flatMap((course) =>
      course.chapters.flatMap((chapter) =>
        chapter.quiz ? [{ path: chapter.quiz.path, updated: '2026-12-21' }] : [],
      ),
    ),
  ];
  const urls = entries.map((page) => {
    const path = page.path === '/' ? '/' : `${page.path.replace(/\/+$/, '')}/`;
    const loc = new URL(path, origin).href
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
    const lastmod = page.updated ? `\n    <lastmod>${page.updated}</lastmod>` : '';
    return `  <url>\n    <loc>${loc}</loc>${lastmod}\n  </url>`;
  });
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`;

  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
