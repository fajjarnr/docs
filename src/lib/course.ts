import { getCollection, type CollectionEntry } from 'astro:content';
import { courseMetas, type CourseMeta, type ChapterMotif } from '@/data/course';
import { lessonQuizzes, quizzes, type ChapterQuiz, type QuizQuestion } from '@/data/quizzes';
import { readingTime } from '@/lib/reading-time';

export type CourseLessonQuiz = {
  id: string;
  title: string;
  questionCount: number;
};

export type CourseLesson = {
  slug: string;
  number: string;
  title: string;
  path: string;
  minutes: number;
  quiz?: CourseLessonQuiz;
};

export type CourseChapterQuiz = {
  id: string;
  title: string;
  path: string;
  questionCount: number;
};

export type CourseChapter = {
  id: string;
  number: string;
  title: string;
  description: string;
  motif: ChapterMotif;
  lessons: CourseLesson[];
  quiz?: CourseChapterQuiz;
  questions: QuizQuestion[];
};

export type Course = {
  slug: string;
  path: string;
  title: string;
  description: string;
  language: string;
  roadmap?: number;
  chapters: CourseChapter[];
  lessons: CourseLesson[];
  totalMinutes: number;
  quizCount: number;
};

type LessonEntry = CourseLesson & {
  entry: CollectionEntry<'book'>;
};

function splitEntryId(id: string): { folder: string; lessonSlug: string } {
  const clean = id.replace(/\.md$/, '');
  const slash = clean.indexOf('/');
  if (slash <= 0 || clean.indexOf('/', slash + 1) !== -1) {
    throw new Error(`Book entry ${id} must live at <course>/<lesson>.md`);
  }
  return { folder: clean.slice(0, slash), lessonSlug: clean.slice(slash + 1) };
}

function buildCourse(
  meta: CourseMeta,
  entries: CollectionEntry<'book'>[],
  seenQuizIds: Set<string>,
  courseLessonQuizzes: Record<string, ChapterQuiz> | undefined,
): Course {
  const prefix = `${meta.slug}/`;
  const courseEntries = entries.filter((entry) => entry.id.replace(/\.md$/, '').startsWith(prefix));
  if (courseEntries.length === 0) {
    throw new Error(`No book entries found for course ${meta.slug}`);
  }

  const lessonEntries: LessonEntry[] = courseEntries
    .map((entry) => {
      const { lessonSlug } = splitEntryId(entry.id);
      const title = entry.body?.match(/^#\s+(.+)$/m)?.[1]?.trim() ?? lessonSlug;
      return {
        slug: lessonSlug,
        number: lessonSlug.match(/^\d+/)?.[0] ?? lessonSlug.slice(0, 2),
        title,
        path: `${meta.path}/${lessonSlug}`,
        minutes: readingTime(entry.body ?? ''),
        entry,
      };
    })
    .sort((a, b) => a.slug.localeCompare(b.slug));

  const byNumber = new Map<string, LessonEntry>();
  for (const lesson of lessonEntries) {
    if (byNumber.has(lesson.number)) {
      throw new Error(`Duplicate lesson number ${lesson.number} in course ${meta.slug}`);
    }
    byNumber.set(lesson.number, lesson);
  }

  const assigned = new Set<string>();
  const chapters = meta.chapters.map((chapterMeta, chapterIndex): CourseChapter => {
    const quiz = quizzes[chapterMeta.id];
    if (quiz) {
      if (quiz.questions.length === 0) throw new Error(`Quiz ${chapterMeta.id} has no questions`);
      if (quiz.chapterId !== chapterMeta.id) {
        throw new Error(`Quiz ${chapterMeta.id} has mismatched chapterId ${quiz.chapterId}`);
      }
      if (seenQuizIds.has(chapterMeta.id)) {
        throw new Error(`Duplicate chapter id ${chapterMeta.id} across courses`);
      }
      seenQuizIds.add(chapterMeta.id);
    }

    const baseLessons: CourseLesson[] = chapterMeta.lessons.map((number) => {
      const lesson = byNumber.get(number);
      if (!lesson) throw new Error(`Chapter ${chapterMeta.id} references missing lesson ${number}`);
      if (assigned.has(number)) {
        throw new Error(`Lesson ${number} is assigned to more than one chapter in ${meta.slug}`);
      }
      assigned.add(number);
      return {
        slug: lesson.slug,
        number: lesson.number,
        title: lesson.title,
        path: lesson.path,
        minutes: lesson.minutes,
      };
    });

    const lessonSlugs = new Set(baseLessons.map((lesson) => lesson.slug));
    const lessons = baseLessons.map((lesson) => {
      const lessonQuiz = courseLessonQuizzes?.[lesson.slug];
      if (!lessonQuiz) {
        if (lesson.title.startsWith('Kuis:')) {
          throw new Error(`Missing lesson quiz for ${meta.slug}/${lesson.slug}`);
        }
        return lesson;
      }
      if (lessonQuiz.chapterId !== chapterMeta.id) {
        throw new Error(
          `Lesson quiz ${lesson.slug} has mismatched chapterId ${lessonQuiz.chapterId}`,
        );
      }
      if (lessonQuiz.questions.length === 0) {
        throw new Error(`Lesson quiz ${lesson.slug} has no questions`);
      }
      for (const question of lessonQuiz.questions) {
        if (!lessonSlugs.has(question.lesson)) {
          throw new Error(
            `Lesson quiz ${lesson.slug} question ${question.id} points outside its chapter: ${question.lesson}`,
          );
        }
        if (
          question.options.length < 2 ||
          question.answer < 0 ||
          question.answer >= question.options.length
        ) {
          throw new Error(`Lesson quiz ${lesson.slug} question ${question.id} has invalid options or answer index`);
        }
      }
      return {
        ...lesson,
        quiz: {
          id: lesson.slug,
          title: lessonQuiz.title,
          questionCount: lessonQuiz.questions.length,
        },
      };
    });

    if (quiz) {
      for (const question of quiz.questions) {
        if (!lessonSlugs.has(question.lesson)) {
          throw new Error(
            `Quiz ${chapterMeta.id} question ${question.id} points outside its chapter: ${question.lesson}`,
          );
        }
        if (
          question.options.length < 2 ||
          question.answer < 0 ||
          question.answer >= question.options.length
        ) {
          throw new Error(`Quiz ${chapterMeta.id} question ${question.id} has invalid options or answer index`);
        }
      }
    }

    return {
      id: chapterMeta.id,
      number: String(chapterIndex + 1).padStart(2, '0'),
      title: chapterMeta.title,
      description: chapterMeta.description,
      motif: chapterMeta.motif,
      lessons,
      ...(quiz
        ? {
            quiz: {
              id: chapterMeta.id,
              title: quiz.title,
              path: `${meta.path}/quiz/${chapterMeta.id}`,
              questionCount: quiz.questions.length,
            },
          }
        : {}),
      questions: quiz?.questions ?? [],
    };
  });

  const missing = lessonEntries.filter((lesson) => !assigned.has(lesson.number));
  if (missing.length > 0) {
    throw new Error(
      `Lessons not assigned to a chapter in ${meta.slug}: ${missing.map((lesson) => lesson.number).join(', ')}`,
    );
  }

  const lessons = chapters.flatMap((chapter) => chapter.lessons);
  const quizCount =
    chapters.filter((chapter) => chapter.quiz).length + lessons.filter((lesson) => lesson.quiz).length;
  return {
    slug: meta.slug,
    path: meta.path,
    title: meta.title,
    description: meta.description,
    language: meta.language,
    roadmap: meta.roadmap,
    chapters,
    lessons,
    totalMinutes: lessons.reduce((sum, lesson) => sum + lesson.minutes, 0),
    quizCount,
  };
}

export async function getCourses(): Promise<Course[]> {
  const entries = await getCollection('book');
  const knownSlugs = new Set(courseMetas.map((meta) => meta.slug));
  for (const entry of entries) {
    const { folder } = splitEntryId(entry.id);
    if (!knownSlugs.has(folder)) {
      throw new Error(`Book entry ${entry.id} belongs to unknown course folder ${folder}`);
    }
  }
  const seenQuizIds = new Set<string>();
  return courseMetas.map((meta) => buildCourse(meta, entries, seenQuizIds, lessonQuizzes[meta.slug]));
}

export function courseRoute(course: { path: string }): string {
  return course.path.replace(/^\/+/, '');
}

export async function getCourse(routeKey: string): Promise<Course> {
  const normalized = routeKey.replace(/^\/+|\/+$/g, '');
  const courses = await getCourses();
  const course = courses.find((item) => courseRoute(item) === normalized);
  if (!course) throw new Error(`Unknown course route ${routeKey}`);
  return course;
}

export function getRoadmapCourses(courses: Course[]): Course[] {
  return courses
    .filter((course) => course.roadmap !== undefined)
    .sort((a, b) => (a.roadmap ?? 0) - (b.roadmap ?? 0));
}

export function getOtherCourses(courses: Course[]): Course[] {
  return courses.filter((course) => course.roadmap === undefined);
}

export async function getLessonEntry(
  course: Course,
  lessonSlug: string,
): Promise<CollectionEntry<'book'> | null> {
  const id = `${course.slug}/${lessonSlug}`;
  const entries = await getCollection('book');
  return entries.find((entry) => entry.id.replace(/\.md$/, '') === id) ?? null;
}

export function getLessonContext(course: Course, path: string) {
  const index = course.lessons.findIndex((lesson) => lesson.path === path);
  if (index < 0) return null;
  const lesson = course.lessons[index];

  let chapterIndex = -1;
  let lessonIndexInChapter = -1;
  for (let chapterCursor = 0; chapterCursor < course.chapters.length; chapterCursor++) {
    const cursor = course.chapters[chapterCursor].lessons.findIndex((item) => item.path === path);
    if (cursor >= 0) {
      chapterIndex = chapterCursor;
      lessonIndexInChapter = cursor;
      break;
    }
  }
  if (chapterIndex < 0) return null;

  const chapter = course.chapters[chapterIndex];
  return {
    lesson,
    chapter,
    chapterIndex,
    lessonIndexInChapter,
    isLastInChapter: lessonIndexInChapter === chapter.lessons.length - 1,
    prev: index > 0 ? course.lessons[index - 1] : null,
    next: index < course.lessons.length - 1 ? course.lessons[index + 1] : null,
    nextChapter: chapterIndex < course.chapters.length - 1 ? course.chapters[chapterIndex + 1] : null,
  };
}

export function formatMinutes(total: number): string {
  if (total < 60) return `${total} min`;
  const hours = Math.floor(total / 60);
  const minutes = total % 60;
  return minutes === 0 ? `${hours} hr` : `${hours} hr ${minutes} min`;
}

export function buildCourseRoadmapSource(course: Course): string {
  if (course.chapters.length > 12) {
    const perRow = 5;
    const rows: CourseChapter[][] = [];
    for (let index = 0; index < course.chapters.length; index += perRow) {
      rows.push(course.chapters.slice(index, index + perRow));
    }
    const lines = ['flowchart TB'];
    rows.forEach((row, rowIndex) => {
      const first = row[0].number;
      const last = row[row.length - 1].number;
      lines.push(`  subgraph R${rowIndex + 1}["Chapters ${first}-${last}"]`);
      lines.push('    direction LR');
      for (const chapter of row) {
        const title = chapter.title.replace(/"/g, '#quot;');
        lines.push(
          `    C${chapter.number}["${chapter.number} · ${title}<br/>${chapter.lessons.length} lessons"]`,
        );
      }
      lines.push(`    ${row.map((chapter) => `C${chapter.number}`).join(' --> ')}`);
      lines.push('  end');
    });
    for (let index = 0; index < rows.length - 1; index++) {
      lines.push(`  R${index + 1} --> R${index + 2}`);
    }
    return lines.join('\n');
  }

  const lines = ['flowchart TD'];
  for (const chapter of course.chapters) {
    const title = chapter.title.replace(/"/g, '#quot;');
    const quizCount =
      (chapter.quiz ? 1 : 0) + chapter.lessons.filter((lesson) => lesson.quiz).length;
    const quizLabel = quizCount > 0 ? ` · ${quizCount} quiz` : '';
    lines.push(
      `  C${chapter.number}["Chapter ${chapter.number} · ${title}<br/>${chapter.lessons.length} lessons${quizLabel}"]`,
    );
  }
  lines.push(`  ${course.chapters.map((chapter) => `C${chapter.number}`).join(' --> ')}`);
  return lines.join('\n');
}
