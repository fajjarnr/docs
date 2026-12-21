import { getCollection, type CollectionEntry } from 'astro:content';
import { courseMeta, type UnitMotif } from '@/data/course';
import { quizzes, type QuizQuestion } from '@/data/quizzes';
import { readingTime } from '@/lib/reading-time';

export type CourseLesson = {
  slug: string;
  number: string;
  title: string;
  path: string;
  minutes: number;
};

export type CourseUnit = {
  id: string;
  number: string;
  title: string;
  description: string;
  motif: UnitMotif;
  lessons: CourseLesson[];
  quiz: {
    id: string;
    title: string;
    path: string;
    questionCount: number;
  };
  questions: QuizQuestion[];
};

export type Course = {
  slug: string;
  path: string;
  title: string;
  description: string;
  language: string;
  units: CourseUnit[];
  lessons: CourseLesson[];
  totalMinutes: number;
  quizCount: number;
};

type Chapter = CourseLesson & {
  entry: CollectionEntry<'book'>;
};

async function getChapters(): Promise<Chapter[]> {
  const entries = await getCollection('book');
  return entries
    .map((entry) => {
      const slug = entry.id.replace(/\.md$/, '');
      const title = entry.body?.match(/^#\s+(.+)$/m)?.[1]?.trim() ?? slug;
      return {
        slug,
        number: slug.slice(0, 2),
        title,
        path: `/system-design/${slug}`,
        minutes: readingTime(entry.body ?? ''),
        entry,
      };
    })
    .sort((a, b) => a.slug.localeCompare(b.slug));
}

export async function getCourse(): Promise<Course> {
  const chapters = await getChapters();
  const byNumber = new Map<string, Chapter>();
  for (const chapter of chapters) {
    if (byNumber.has(chapter.number)) {
      throw new Error(`Duplicate chapter number ${chapter.number} in book collection`);
    }
    byNumber.set(chapter.number, chapter);
  }

  const assigned = new Set<string>();
  const units = courseMeta.units.map((meta, unitIndex): CourseUnit => {
    const quiz = quizzes[meta.id];
    if (!quiz) throw new Error(`Missing quiz for unit ${meta.id}`);
    if (quiz.questions.length === 0) throw new Error(`Quiz ${meta.id} has no questions`);

    const lessons = meta.chapters.map((number) => {
      const chapter = byNumber.get(number);
      if (!chapter) throw new Error(`Unit ${meta.id} references missing chapter ${number}`);
      if (assigned.has(number)) throw new Error(`Chapter ${number} is assigned to more than one unit`);
      assigned.add(number);
      return {
        slug: chapter.slug,
        number: chapter.number,
        title: chapter.title,
        path: chapter.path,
        minutes: chapter.minutes,
      };
    });

    const lessonSlugs = new Set(lessons.map((lesson) => lesson.slug));
    for (const question of quiz.questions) {
      if (!lessonSlugs.has(question.lesson)) {
        throw new Error(`Quiz ${meta.id} question ${question.id} points outside its unit: ${question.lesson}`);
      }
      if (question.options.length < 2 || question.answer < 0 || question.answer >= question.options.length) {
        throw new Error(`Quiz ${meta.id} question ${question.id} has invalid options or answer index`);
      }
    }

    return {
      id: meta.id,
      number: String(unitIndex + 1).padStart(2, '0'),
      title: meta.title,
      description: meta.description,
      motif: meta.motif,
      lessons,
      quiz: {
        id: meta.id,
        title: quiz.title,
        path: `/system-design/quiz/${meta.id}`,
        questionCount: quiz.questions.length,
      },
      questions: quiz.questions,
    };
  });

  const missing = chapters.filter((chapter) => !assigned.has(chapter.number));
  if (missing.length > 0) {
    throw new Error(`Chapters not assigned to a unit: ${missing.map((chapter) => chapter.number).join(', ')}`);
  }

  const lessons = units.flatMap((unit) => unit.lessons);
  return {
    slug: courseMeta.slug,
    path: courseMeta.path,
    title: courseMeta.title,
    description: courseMeta.description,
    language: courseMeta.language,
    units,
    lessons,
    totalMinutes: lessons.reduce((sum, lesson) => sum + lesson.minutes, 0),
    quizCount: units.length,
  };
}

export function getLessonContext(course: Course, path: string) {
  const index = course.lessons.findIndex((lesson) => lesson.path === path);
  if (index < 0) return null;
  const lesson = course.lessons[index];

  let unitIndex = -1;
  let lessonIndexInUnit = -1;
  for (let unitCursor = 0; unitCursor < course.units.length; unitCursor++) {
    const cursor = course.units[unitCursor].lessons.findIndex((item) => item.path === path);
    if (cursor >= 0) {
      unitIndex = unitCursor;
      lessonIndexInUnit = cursor;
      break;
    }
  }
  if (unitIndex < 0) return null;

  const unit = course.units[unitIndex];
  return {
    lesson,
    unit,
    unitIndex,
    lessonIndexInUnit,
    isLastInUnit: lessonIndexInUnit === unit.lessons.length - 1,
    prev: index > 0 ? course.lessons[index - 1] : null,
    next: index < course.lessons.length - 1 ? course.lessons[index + 1] : null,
    nextUnit: unitIndex < course.units.length - 1 ? course.units[unitIndex + 1] : null,
  };
}

export function formatMinutes(total: number): string {
  if (total < 60) return `${total} min`;
  const hours = Math.floor(total / 60);
  const minutes = total % 60;
  return minutes === 0 ? `${hours} hr` : `${hours} hr ${minutes} min`;
}

export function buildCourseRoadmapSource(course: Course): string {
  const lines = ['flowchart TD'];
  for (const unit of course.units) {
    const title = unit.title.replace(/"/g, '#quot;');
    lines.push(
      `  U${unit.number}["Unit ${unit.number} · ${title}<br/>${unit.lessons.length} lessons · ${unit.quiz.questionCount}-question quiz"]`,
    );
  }
  lines.push(`  ${course.units.map((unit) => `U${unit.number}`).join(' --> ')}`);
  return lines.join('\n');
}
