import type { APIRoute } from 'astro';
import { pages } from '@/data/pages';

export const GET: APIRoute = ({ site }) => {
  const origin = site ?? new URL('https://docs.fajjjar.my.id');
  const urls = pages.map((page) => {
    const path = page.path === '/' ? '/' : `${page.path.replace(/\/+$/, '')}/`;
    const loc = new URL(path, origin).href.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const lastmod = page.updated ? `\n    <lastmod>${page.updated}</lastmod>` : '';
    return `  <url>\n    <loc>${loc}</loc>${lastmod}\n  </url>`;
  });
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`;

  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
