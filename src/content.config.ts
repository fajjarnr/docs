import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const updatedDate = z.unknown().transform((value) => {
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  if (typeof value === 'string' && value.trim()) return value.trim();
  return '2026-10-11';
});

const looseSchema = z.object({
  description: z.string().optional(),
  updated: updatedDate,
  heroImage: z.string().optional(),
  section: z.string().optional(),
  module: z.string().optional(),
  subpage: z.string().optional(),
  tags: z.array(z.string()).optional(),
});

const getStarted = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/get-started' }),
  schema: looseSchema,
});

const modules = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/modules' }),
  schema: looseSchema,
});

const subpages = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/subpages' }),
  schema: looseSchema,
});

const articles = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/articles' }),
  schema: looseSchema,
});
const book = defineCollection({
  loader: glob({ pattern: '[0-9][0-9]-*.md', base: './book/system-design-interview' }),
  schema: z.object({}),
});


export const collections = { 'get-started': getStarted, modules, subpages, articles, book };
