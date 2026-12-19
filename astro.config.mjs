import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import remarkGithubBlockquoteAlert from 'remark-github-blockquote-alert';
import rehypeTableWrapper from './src/lib/rehype-table-wrapper.mjs';

export default defineConfig({
  site: 'https://docs.fajjjar.my.id',
  integrations: [mdx(), react()],
  markdown: {
    remarkPlugins: [remarkMath, remarkGithubBlockquoteAlert],
    rehypePlugins: [rehypeKatex, rehypeTableWrapper],
    shikiConfig: {
      themes: { light: 'github-light-high-contrast', dark: 'github-dark-high-contrast' },
      defaultColor: false,
    },
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
