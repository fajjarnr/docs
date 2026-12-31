# Docs Fajar

A static learning site for platform engineering and system design, built with Astro. The main
path is a six-course Platform Engineering Roadmap: System Administration dengan RHEL, Linux
From Scratch, Container, CI/CD, dan Cloud, Kubernetes dan Platform Engineering, Advanced
GitOps, and SRE Essentials. The RHEL course follows the
RH124/RH134 outline: 30 chapters and 234 lessons (concept lessons, guided exercises, labs,
summaries, and 18 interactive topic quizzes). The Linux From Scratch course follows the LFS
12.4 book with 37 lessons across 12 chapters and 12 chapter quizzes. Advanced GitOps consolidates
the Red Hat GitOps Fundamentals, Role of Git in GitOps, ArgoCD & Alternatives, Helm & Kustomize,
Tekton & Alternatives, and HashiCorp Vault & Alternatives material into one course with 79 lessons
across 25 chapters and 22 chapter quizzes (69 questions). The other three roadmap courses have 6 lessons across 3 chapters with 3 chapter quizzes each. The site also
keeps the Indonesian translation of *System Design Interview* (31 lessons, 6 chapters) as a
standalone course. Progress is saved in the browser. Design system is specified in `DESIGN.md`;
product facts live in `PRODUCT.md`.

## Stack

- Astro 7, static output
- React islands for course progress, quizzes, and the dashboard
- Bun 1.4 as runtime and package manager
- Cloudflare Pages via Direct Upload (Wrangler)

## Routes

- `/` home: six-course roadmap, start or continue across courses, other courses
- `/system-administration`, `/linux-from-scratch`, `/containers-cloud`,
  `/kubernetes-platform`, `/advanced-gitops`, `/sre` roadmap course overviews and syllabi
- `/system-design` standalone System Design Interview course overview
- `/[course]/[lesson]` lesson reader (`book/<course-slug>/*.md`)
- `/[course]/quiz/[chapter]` chapter quiz (courses that have chapter quizzes)
- `/learn` My learning: aggregate progress, quiz scores, resume, reset
- `/changelog` release notes

Content lives in `book/<course-slug>/<NN>-<lesson>.md` or `<NNN>-<lesson>.md` (the RHEL course
uses three-digit lesson numbers). Course structure is defined in `src/data/course.ts`; chapter
quizzes live in `src/data/quizzes/<course-slug>.ts`, and RHEL topic quizzes live in
`src/data/quizzes/system-administration/lessons.ts`, keyed by lesson slug. Both are merged in
`src/data/quizzes/index.ts`.

Progress, quiz scores, and reading positions are stored in `localStorage`
(`docs-fajar:learning-v1` and `docs-fajar:read-progress`). There is no backend or account.

## Diagrams

The learning path on each course overview page and Mermaid code fences in lesson Markdown are
rendered client-side with the bundled Mermaid.js at `public/vendor/mermaid/mermaid.min.js`. Diagrams load
only on pages that contain one, follow the light/dark theme tokens, and open in an Expand viewer
with pan, zoom, copy source, and SVG download.

## Sharing

Every page emits Open Graph and Twitter card tags with the canonical URL and a generic 1200x630
Docs Fajar card at `public/og-image.png` (`og:image`, `twitter:image` with
`summary_large_image`, including a `Start reading` CTA). `og:title` and `og:description` follow
each page; lesson pages use `og:type=article` and `og:locale=id_ID`, other pages use `website`
and `en_US`.

## Commands

```sh
bun install          # install dependencies
bun run dev          # local dev server
bun run build        # static build to dist/
bun run preview      # preview the built output
bun run deploy       # wrangler pages deploy dist (needs login first)
```

## Deploy to Cloudflare Pages (pending owner go-ahead)

1. `bunx wrangler login` (one time, opens browser OAuth)
2. `bun run deploy`

Or connect the repository in the Cloudflare dashboard with build command `bun run build` and
output directory `dist`. Project name is `docs-fajar`, so the preview URL will be
`docs-fajar.pages.dev`.

`compatibility_date` in `wrangler.toml` is pinned to `2026-10-01`: newer dates fail with
"Compatibility date ... is in the future and unsupported" until Wrangler ships support.
