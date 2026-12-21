import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const book = defineCollection({
  loader: glob({ pattern: '[0-9][0-9]-*.md', base: './book/system-design-interview' }),
  schema: z.object({}),
});

export const collections = { book };
