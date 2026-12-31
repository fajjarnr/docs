# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Astro 7.3.8 on Bun 1.4.0 (runtime and package manager, owner's choice; Bun-managed lockfile).
Static output with no Cloudflare adapter. Deploy target decided by the owner: Cloudflare Pages
via Direct Upload (Wrangler). The deploy itself is on hold at the owner's instruction;
`bun run deploy` runs `wrangler pages deploy dist` against the project name `docs-fajar`, which
needs `bunx wrangler login` first.

## Users

Indonesian-speaking software engineers and interview candidates studying system design. They
read long lessons on desktop and review or continue lessons on mobile. They return across
sessions on the same browser, so progress needs to survive page loads without an account.

## Product Purpose

A static learning site (LMS) with a six-course Platform Engineering Roadmap built from
original Indonesian material in `book/system-administration/`, `book/linux-from-scratch/`,
`book/containers-cloud/`, `book/kubernetes-platform/`, `book/advanced-gitops/`, and `book/sre/`. The RHEL system administration course follows
the RH124/RH134 outline with 234 lessons across 30 chapters: concept lessons, guided exercises,
labs, chapter summaries, and 18 interactive topic quizzes. The Linux From Scratch course follows
the LFS 12.4 book with 37 lessons across 12 chapters and 12 chapter quizzes. Advanced GitOps
consolidates the Red Hat GitOps Fundamentals, Role of Git in GitOps, ArgoCD & Alternatives,
Helm & Kustomize, Tekton & Alternatives, and HashiCorp Vault & Alternatives material into one
course with 79 lessons across 25 chapters and 22 chapter quizzes (69 questions). The three roadmap
courses have 6 lessons across 3 chapters each, so the roadmap totals 368 lessons across 76 chapters. The Indonesian translation of *System Design Interview* in
`book/system-design-interview/` remains a standalone course with 31 lessons across six chapters
and six chapter quizzes. Learners track completion, see best quiz scores and where to continue
across all seven courses, and review everything on My learning. Progress lives in the browser
(`localStorage`); there is no login, server, or analytics.

## Positioning

The core content is real, complete Indonesian reference material: a practical platform
engineering roadmap from RHEL system administration to SRE, alongside the translated System
Design Interview reference. The LMS layer adds course structure, quizzes, completion tracking,
and a resume flow while staying a fully static site that costs nothing to host. The previous
documentation scaffold (module placeholders, get-started pages) was removed when the site
pivoted to courses.

## Operating Context

Learners arrive at the home page, see the six-course roadmap in order, start at System
Administration dengan RHEL or resume the last visited lesson, read lessons with the course
sidebar and table of contents, work through guided exercises and labs, take topic quizzes
inline in quiz lessons, mark lessons complete, and review scores in My learning. Return visits
surface the next lesson in the home hero and My learning panel. All progress state is local to
one browser; clearing site data resets it.

## Capabilities and Constraints

- Courses: `/courses` catalog lists the six-course Platform Engineering Roadmap in order and
  System Design Interview as a standalone course. Each course overview at `/[course]` shows the
  syllabus, per-chapter curriculum, live completion marks, lesson duration, and quiz links.
- Lessons: `/[course]/[lesson]` renders all 399 lessons (368 roadmap plus 31 System Design)
  with the course sidebar, reading compass, reader controls, mark-complete toggle, prev/next
  lesson links, copyable code blocks, image zoom, and feedback widget. RHEL quiz lessons render
  their interactive quiz below the lesson intro.
- Quizzes: 67 total. The RHEL course has 18 inline topic quizzes (4 questions each, pass mark
  3 of 4) hosted on quiz lesson pages; Linux From Scratch has 12 chapter quizzes, Advanced
  GitOps has 22 (69 questions total), the other three roadmap courses have 9, and System Design
  has 6 chapter quizzes at `/[course]/quiz/[chapter]` (4 questions each, 70% pass mark). All
  provide instant grading, explanations, links back to the source lesson, retakes, and
  best-score persistence.
- Progress: `docs-fajar:learning-v1` stores completed lessons, last visited lesson, and quiz
  results; `docs-fajar:read-progress` stores reading positions. My learning (`/learn`) shows
  aggregate progress across all 7 courses, per-course and per-chapter progress, all quiz
  results, completed lessons, and a two-step reset.
- Diagrams: each course overview renders a Mermaid.js learning path built from its chapters;
  Mermaid code fences in lessons render with the same bundled Mermaid.js
  (`public/vendor/mermaid/mermaid.min.js`) and both follow the light/dark tokens with an Expand
  viewer (pan, zoom, copy source, SVG download).
- Sharing: every page emits Open Graph and Twitter card tags with absolute canonical URLs and
  one generic 1200x630 Docs Fajar card (`public/og-image.png`, `summary_large_image`, with a
  `Start reading` CTA) shared by all docs; page titles and descriptions stay per page, and
  lessons use `og:type=article` and `og:locale=id_ID`.
- Discovery: command palette search (`/search-index.json`) covers pages, lessons with headings
  and snippets, and quizzes; keyboard shortcuts cover navigation and lesson paging.
- Constraints: static hosting only, no accounts, no server-side progress; no invented
  statistics or testimonials. Course counts and durations come from the actual lesson files.
- Accessibility: native radio inputs in fieldsets, native `<progress>` elements, visible focus
  states, minimum 44px controls, light and dark themes both verified.

## Brand Commitments

authority: light-first, Signal Orange #FF8A00 as the single accent, warm red-tinted neutrals,
Manrope for prose, IBM Plex Mono for technical strings, flat surfaces, complete dark scale.
The brand is Docs Fajar: an Ink pixel stair ascending inside a Signal Orange square (the
learning path) beside the `Docs.Fajar` wordmark. The same mark is the favicon and Apple touch
icon. The logo was created at the owner's explicit request on 2026-12-21; the owner can still
supply a replacement name or mark later.

## Evidence on Hand

- `DESIGN.md`: tokens, ramps, components, and page-type recipes from the reference documentation
  site (measured 2026-10-11), applied to the LMS UI.
- `book/system-design-interview/`: 31 Indonesian chapters (00-foreword through
  30-the-learning-continues) with figures under `public/system-design/assets/`.
- `book/system-administration/`: 234 RHEL 9 lessons in 30 chapters following the RH124/RH134
  outline (concepts, guided exercises, labs, summaries, and 18 quiz lessons).
- `book/linux-from-scratch/`: 37 Indonesian lessons across 12 chapters following the LFS 12.4
  book (host preparation, cross-toolchain, chroot, system build, configuration, boot,
  maintenance, and hardening).
- `book/containers-cloud/`, `book/kubernetes-platform/`, `book/sre/`: 18 original Indonesian
  roadmap lessons, 6 per course across 3 chapters.
- `public/system-design/assets/`: chapter diagrams referenced by the Markdown files.

## Product Principles

1. Reading first: every surface serves comprehension or course navigation; decoration that does
   not help either is removed.
2. One accent: Signal Orange marks the primary action, the active tab, the active sidebar item,
   and progress; it is not spread across decorative surfaces.
3. Copyable precision: code, commands, and technical strings use IBM Plex Mono.
4. Honest, local state: progress numbers are computed from the learner's saved state in this
   browser and labeled as such; no fabricated statistics, accounts, or claims.
5. Depth without drowning: the curriculum sidebar, course syllabus, roadmap, search, and
   inline topic quizzes keep 352 lessons across 8 courses navigable.

Target WCAG 2.1 AA. Measured contrast facts the build handles:
- Body text #9B5950 on #FFFFFF measures 5.33:1; on card #FFF2F0, 4.88:1.
- On-signal Ink #1D1D1D on Signal Orange #FF8A00 measures 7.13:1; never white on orange.
- Accessible orange text #A84300 on white measures 6.06:1; dark orange text #FF8A00 on #1D1D1D
  measures 7.13:1.
- Dark danger text #F29CC4 on #1D1D1D measures 8.29:1 and on card #252121, 7.84:1.
- Keyboard: navigation, curriculum, quiz radios, progress actions, and search are reachable with
  visible focus; dialogs close with Escape; reduced motion is honored.
