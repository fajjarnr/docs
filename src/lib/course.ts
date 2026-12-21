import { getCollection, type CollectionEntry } from 'astro:content';
import { courseMetas, type CourseMeta, type UnitMotif } from '@/data/course';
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
  roadmap?: number;
  units: CourseUnit[];
  lessons: CourseLesson[];
  totalMinutes: number;
  quizCount: number;
};

type Chapter = CourseLesson & {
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
): Course {
  const prefix = `${meta.slug}/`;
  const courseEntries = entries.filter((entry) => entry.id.replace(/\.md$/, '').startsWith(prefix));
  if (courseEntries.length === 0) {
    throw new Error(`No book entries found for course ${meta.slug}`);
  }

  const chapters: Chapter[] = courseEntries
    .map((entry) => {
      const { lessonSlug } = splitEntryId(entry.id);
      const title = entry.body?.match(/^#\s+(.+)$/m)?.[1]?.trim() ?? lessonSlug;
      return {
        slug: lessonSlug,
        number: lessonSlug.slice(0, 2),
        title,
        path: `${meta.path}/${lessonSlug}`,
        minutes: readingTime(entry.body ?? ''),
        entry,
      };
    })
    .sort((a, b) => a.slug.localeCompare(b.slug));

  const byNumber = new Map<string, Chapter>();
  for (const chapter of chapters) {
    if (byNumber.has(chapter.number)) {
      throw new Error(`Duplicate chapter number ${chapter.number} in course ${meta.slug}`);
    }
    byNumber.set(chapter.number, chapter);
  }

  const assigned = new Set<string>();
  const units = meta.units.map((unitMeta, unitIndex): CourseUnit => {
    const quiz = quizzes[unitMeta.id];
    if (!quiz) throw new Error(`Missing quiz for unit ${unitMeta.id}`);
    if (quiz.questions.length === 0) throw new Error(`Quiz ${unitMeta.id} has no questions`);
    if (quiz.unitId !== unitMeta.id) {
      throw new Error(`Quiz ${unitMeta.id} has mismatched unitId ${quiz.unitId}`);
    }
    if (seenQuizIds.has(unitMeta.id)) {
      throw new Error(`Duplicate unit id ${unitMeta.id} across courses`);
    }
    seenQuizIds.add(unitMeta.id);

    const lessons = unitMeta.chapters.map((number) => {
      const chapter = byNumber.get(number);
      if (!chapter) throw new Error(`Unit ${unitMeta.id} references missing chapter ${number}`);
      if (assigned.has(number)) {
        throw new Error(`Chapter ${number} is assigned to more than one unit in ${meta.slug}`);
      }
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
        throw new Error(
          `Quiz ${unitMeta.id} question ${question.id} points outside its unit: ${question.lesson}`,
        );
      }
      if (question.options.length < 2 || question.answer < 0 || question.answer >= question.options.length) {
        throw new Error(`Quiz ${unitMeta.id} question ${question.id} has invalid options or answer index`);
      }
    }

    return {
      id: unitMeta.id,
      number: String(unitIndex + 1).padStart(2, '0'),
      title: unitMeta.title,
      description: unitMeta.description,
      motif: unitMeta.motif,
      lessons,
      quiz: {
        id: unitMeta.id,
        title: quiz.title,
        path: `${meta.path}/quiz/${unitMeta.id}`,
        questionCount: quiz.questions.length,
      },
      questions: quiz.questions,
    };
  });

  const missing = chapters.filter((chapter) => !assigned.has(chapter.number));
  if (missing.length > 0) {
    throw new Error(
      `Chapters not assigned to a unit in ${meta.slug}: ${missing.map((chapter) => chapter.number).join(', ')}`,
    );
  }

  const lessons = units.flatMap((unit) => unit.lessons);
  return {
    slug: meta.slug,
    path: meta.path,
    title: meta.title,
    description: meta.description,
    language: meta.language,
    roadmap: meta.roadmap,
    units,
    lessons,
    totalMinutes: lessons.reduce((sum, lesson) => sum + lesson.minutes, 0),
    quizCount: units.length,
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
  return courseMetas.map((meta) => buildCourse(meta, entries, seenQuizIds));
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
