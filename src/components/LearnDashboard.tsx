import { useEffect, useRef, useState } from 'react';
import { clsx } from 'clsx';
import { buttonVariants } from '@/components/ui/button';
import {
  LEARNING_EVENT,
  LEARNING_KEY,
  lessonCompletion,
  readLearning,
  resetLearning,
  type LearningState,
} from '@/lib/progress';

type DashboardLesson = {
  path: string;
  number: string;
  title: string;
};

type DashboardQuiz = {
  id: string;
  title: string;
  path: string;
  questionCount: number;
};

type DashboardChapter = {
  id: string;
  number: string;
  title: string;
  lessons: DashboardLesson[];
  quizzes: DashboardQuiz[];
};

type DashboardCourse = {
  slug: string;
  path: string;
  title: string;
  roadmap?: number;
  chapters: DashboardChapter[];
  lessons: DashboardLesson[];
};

interface Props {
  courses: DashboardCourse[];
}

type Status = 'loading' | 'ready' | 'error';

export default function LearnDashboard({ courses }: Props) {
  const [status, setStatus] = useState<Status>('loading');
  const [learning, setLearning] = useState<LearningState | null>(null);
  const [confirmingReset, setConfirmingReset] = useState(false);
  const [resetError, setResetError] = useState('');
  const [resetCompleted, setResetCompleted] = useState(false);
  const confirmButtonRef = useRef<HTMLButtonElement>(null);
  const resetButtonRef = useRef<HTMLButtonElement>(null);
  const emptyStateRef = useRef<HTMLDivElement>(null);
  const wasConfirming = useRef(false);

  useEffect(() => {
    if (confirmingReset) {
      wasConfirming.current = true;
      confirmButtonRef.current?.focus();
    } else if (wasConfirming.current) {
      wasConfirming.current = false;
      resetButtonRef.current?.focus();
    }
  }, [confirmingReset]);

  useEffect(() => {
    if (!resetCompleted) return;
    setResetCompleted(false);
    emptyStateRef.current?.focus();
  }, [resetCompleted]);

  useEffect(() => {
    const sync = () => {
      const stored = readLearning();
      setStatus(stored.ok ? 'ready' : 'error');
      setLearning(stored.state);
    };
    sync();
    const onStorage = (event: StorageEvent) => {
      if (event.key === LEARNING_KEY || event.key === null) sync();
    };
    window.addEventListener(LEARNING_EVENT, sync);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener(LEARNING_EVENT, sync);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  if (status === 'loading') {
    return (
      <div
        role="status"
        className="border border-border bg-card p-6 text-sm text-muted-foreground"
      >
        Loading progress saved in this browser…
      </div>
    );
  }

  if (status === 'error' || !learning) {
    return (
      <div className="border border-border bg-card p-6">
        <p className="font-semibold text-foreground">
          Saved progress could not be read in this browser.
        </p>
        <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
          Allow site storage to save completion and quiz scores. You can still read lessons
          without it.
        </p>
        <a href="/courses" className={clsx(buttonVariants({ variant: 'secondary' }), 'mt-4')}>
          Browse courses
        </a>
      </div>
    );
  }

  const allLessons = courses.flatMap((course) =>
    course.lessons.map((lesson) => ({ lesson, course })),
  );
  const allPaths = allLessons.map((entry) => entry.lesson.path);
  const { done, total, percent } = lessonCompletion(learning, allPaths);
  const completed = new Set(learning.completedLessons);
  const firstCourse = courses.find((course) => course.lessons.length > 0);
  const firstLesson = firstCourse?.lessons[0];
  const quizAttempts = Object.keys(learning.quizResults).length;
  const started = done > 0 || Boolean(learning.lastLesson) || quizAttempts > 0;

  if (!started || !firstCourse || !firstLesson) {
    return (
      <div
        ref={emptyStateRef}
        tabIndex={-1}
        className="border border-border bg-card p-6 outline-none sm:p-8"
      >
        <p className="font-mono text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          No progress yet
        </p>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight text-foreground">
          Start with the first lesson.
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Read a lesson or take a quiz, and your progress will appear here. It is saved only
          in this browser.
        </p>
        {firstCourse && firstLesson ? (
          <>
            <p className="mt-4 text-sm text-foreground">
              Suggested start: <span className="font-medium">{firstCourse.title}</span> ·{' '}
              <span className="font-medium">{firstLesson.title}</span>
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <a href={firstLesson.path} className={buttonVariants()}>
                Start the first lesson
              </a>
              <a href={firstCourse.path} className={buttonVariants({ variant: 'secondary' })}>
                View syllabus
              </a>
            </div>
          </>
        ) : (
          <p className="mt-4 text-sm text-muted-foreground">
            No courses are published yet. Check the catalog again later.
          </p>
        )}
      </div>
    );
  }

  const allCourseQuizzes = courses.flatMap((course) =>
    course.chapters.flatMap((chapter) => chapter.quizzes),
  );
  const passedQuizzes = allCourseQuizzes.filter(
    (quiz) => learning.quizResults[quiz.id]?.passed,
  ).length;
  const totalQuizzes = allCourseQuizzes.length;

  const lastEntry = learning.lastLesson
    ? allLessons.find((entry) => entry.lesson.path === learning.lastLesson?.path)
    : undefined;
  const nextEntry =
    lastEntry && !completed.has(lastEntry.lesson.path)
      ? lastEntry
      : allLessons.find((entry) => !completed.has(entry.lesson.path));
  const activeCoursePath = nextEntry?.course.path ?? courses[0]?.path ?? '';
  const completedEntries = allLessons.filter((entry) => completed.has(entry.lesson.path));
  const allDone = done === total && total > 0;

  const chapterForLesson = (course: DashboardCourse, path: string) =>
    course.chapters.find((chapter) => chapter.lessons.some((lesson) => lesson.path === path));

  const confirmReset = () => {
    const ok = resetLearning();
    if (ok) {
      setConfirmingReset(false);
      setResetError('');
      setResetCompleted(true);
    } else {
      setResetError('Could not clear progress. Site storage is blocked, so allow it and try again.');
    }
  };

  return (
    <div className="space-y-8">
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]">
        <section
          aria-labelledby="overall-progress-heading"
          className="border border-border bg-card p-5 sm:p-6"
        >
          <h2
            id="overall-progress-heading"
            className="font-mono text-xs font-semibold uppercase tracking-wide text-muted-foreground"
          >
            Overall progress
          </h2>
          <p className="mt-2 text-2xl font-semibold tracking-tight text-foreground">
            {done} of {total}{' '}
            <span className="text-base font-normal text-muted-foreground">lessons complete</span>
          </p>
          <progress
            className="progress-signal mt-3"
            max={total}
            value={done}
            aria-label="Overall lesson progress"
          />
          <p className="mt-2 font-mono text-xs text-muted-foreground tabular-nums">
            {percent}% of lessons complete · {passedQuizzes}/{totalQuizzes} quizzes passed ·{' '}
            {courses.length} courses
          </p>
        </section>

        <section
          aria-labelledby="next-up-heading"
          className="border border-border bg-card p-5 sm:p-6"
        >
          <h2
            id="next-up-heading"
            className="font-mono text-xs font-semibold uppercase tracking-wide text-muted-foreground"
          >
            {allDone ? 'All lessons complete' : 'Up next'}
          </h2>
          {allDone ? (
            <>
              <p className="mt-2 text-lg font-semibold leading-snug text-foreground">
                All {total} lessons are complete.
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                Review any lesson or retake a chapter quiz below.
              </p>
              <a href="/courses" className={clsx(buttonVariants(), 'mt-4')}>
                Review the courses
              </a>
            </>
          ) : nextEntry ? (
            <>
              <p className="mt-2 text-lg font-semibold leading-snug text-foreground">
                {nextEntry.lesson.title}
              </p>
              <p className="mt-1 font-mono text-xs text-muted-foreground">
                {nextEntry.course.title} · Lesson {nextEntry.lesson.number}
              </p>
              <a href={nextEntry.lesson.path} className={clsx(buttonVariants(), 'mt-4')}>
                Continue lesson {nextEntry.lesson.number}
              </a>
            </>
          ) : (
            <>
              <p className="mt-2 text-lg font-semibold leading-snug text-foreground">
                No lessons are available yet.
              </p>
              <a href="/courses" className={clsx(buttonVariants(), 'mt-4')}>
                Review the courses
              </a>
            </>
          )}
        </section>
      </div>

      <section aria-labelledby="courses-heading">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <h2 id="courses-heading" className="text-xl font-semibold tracking-tight text-foreground">
            Courses
          </h2>
          <a
            href="/courses"
            className="inline-flex min-h-11 items-center text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            Browse courses
          </a>
        </div>

        <div className="mt-4 space-y-3">
          {courses.map((course) => {
            const coursePaths = course.lessons.map((lesson) => lesson.path);
            const courseStats = lessonCompletion(learning, coursePaths);
            const courseOpen = course.path === activeCoursePath || courseStats.done > 0;
            const courseQuizzes = course.chapters.flatMap((chapter) => chapter.quizzes);
            const coursePassed = courseQuizzes.filter(
              (quiz) => learning.quizResults[quiz.id]?.passed,
            ).length;
            return (
              <details
                key={course.slug}
                open={courseOpen || undefined}
                className="border border-border bg-card"
              >
                <summary className="flex min-h-12 cursor-pointer list-none flex-wrap items-center justify-between gap-x-4 gap-y-1 p-4 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring [&::-webkit-details-marker]:hidden">
                  <span className="min-w-0">
                    <span className="block font-mono text-[11px] text-muted-foreground">
                      {course.roadmap ? `Roadmap step ${course.roadmap}` : 'Outside the roadmap'}
                    </span>
                    <span className="mt-0.5 block text-base font-semibold text-foreground">
                      {course.title}
                    </span>
                  </span>
                  <span className="shrink-0 font-mono text-xs text-muted-foreground tabular-nums">
                    {courseStats.done} of {courseStats.total} lessons
                    {courseQuizzes.length > 0
                      ? ` · ${coursePassed}/${courseQuizzes.length} quizzes`
                      : ''}
                  </span>
                </summary>
                <div className="border-t border-border p-4 sm:p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <a
                      href={course.path}
                      className="inline-flex min-h-11 items-center text-sm font-medium text-primary-text underline underline-offset-4 hover:text-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                    >
                      View course syllabus
                    </a>
                    {courseStats.done > 0 && (
                      <p className="font-mono text-xs text-muted-foreground tabular-nums">
                        {courseStats.total > 0
                          ? Math.round((courseStats.done / courseStats.total) * 100)
                          : 0}
                        %
                      </p>
                    )}
                  </div>
                  <progress
                    className="progress-signal mt-3"
                    max={courseStats.total}
                    value={courseStats.done}
                    aria-label={`${course.title} progress`}
                  />
                  <ol className="mt-4 space-y-3">
                    {course.chapters.map((chapter) => {
                      const stats = lessonCompletion(
                        learning,
                        chapter.lessons.map((lesson) => lesson.path),
                      );
                      const unitNext =
                        chapter.lessons.find((lesson) => !completed.has(lesson.path)) ??
                        chapter.lessons[0];
                      return (
                        <li key={chapter.id} className="border border-border bg-background p-4">
                          <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
                            <div className="min-w-0">
                              <p className="font-mono text-[11px] text-muted-foreground">
                                Chapter {chapter.number}
                              </p>
                              <h3 className="text-base font-semibold text-foreground">
                                <a
                                  href={`${course.path}#chapter-${chapter.id}`}
                                  className="inline-flex min-h-11 items-center underline-offset-4 hover:text-primary-text hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                                >
                                  {chapter.title}
                                </a>
                              </h3>
                            </div>
                            <p className="font-mono text-xs text-muted-foreground tabular-nums">
                              {stats.done} of {stats.total} lessons
                            </p>
                          </div>
                          <progress
                            className="progress-signal mt-3"
                            max={stats.total}
                            value={stats.done}
                            aria-label={`${chapter.title} progress`}
                          />
                          <div className="mt-1 flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
                            <div className="flex flex-wrap gap-x-4">
                              {chapter.quizzes.map((quiz) => {
                                const quizResult = learning.quizResults[quiz.id];
                                return (
                                  <a
                                    key={quiz.id}
                                    href={quiz.path}
                                    className="inline-flex min-h-11 items-center text-sm font-medium text-primary-text underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                                  >
                                    {quiz.title} ·{' '}
                                    {quizResult
                                      ? `Highest score ${quizResult.bestScore}/${quizResult.total}${quizResult.passed ? ' · passed' : ''}`
                                      : 'Not taken yet'}
                                  </a>
                                );
                              })}
                            </div>
                            {unitNext && (
                              <a
                                href={unitNext.path}
                                className="inline-flex min-h-11 items-center text-sm text-foreground underline-offset-4 hover:text-primary-text hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                              >
                                {stats.done >= stats.total
                                  ? `Revisit lesson ${unitNext.number}`
                                  : `Continue lesson ${unitNext.number}`}
                              </a>
                            )}
                          </div>
                        </li>
                      );
                    })}
                  </ol>
                  {nextEntry &&
                    nextEntry.course.path === course.path &&
                    chapterForLesson(course, nextEntry.lesson.path) && (
                      <p className="mt-4 text-sm text-muted-foreground">
                        Next lesson in this course:{' '}
                        <span className="font-medium text-foreground">
                          {nextEntry.lesson.title}
                        </span>
                      </p>
                    )}
                </div>
              </details>
            );
          })}
        </div>
      </section>

      {completedEntries.length > 0 && (
        <details className="border border-border bg-card p-4 sm:p-5">
          <summary className="min-h-11 cursor-pointer py-2 text-sm font-semibold text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
            Completed lessons ({completedEntries.length})
          </summary>
          <ul className="mt-2 divide-y divide-border border-t border-border">
            {completedEntries.map((entry) => (
              <li key={entry.lesson.path}>
                <a
                  href={entry.lesson.path}
                  className="flex min-h-11 items-center gap-3 py-2 text-sm text-foreground transition-colors hover:text-primary-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none"
                >
                  <span className="w-7 shrink-0 font-mono text-[11px] text-muted-foreground">
                    {entry.lesson.number}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block">{entry.lesson.title}</span>
                    <span className="block font-mono text-[11px] text-muted-foreground">
                      {entry.course.title}
                    </span>
                  </span>
                  <span className="shrink-0 font-mono text-[11px] text-muted-foreground">
                    Completed
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </details>
      )}

      <section aria-labelledby="saved-progress-heading" className="border-t border-border pt-6">
        <h2 id="saved-progress-heading" className="text-sm font-semibold text-foreground">
          Saved progress
        </h2>
        <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
          Completed lessons, quiz scores, and reading positions are stored only in this browser.
        </p>
        {resetError && (
          <p role="status" className="mt-2 text-sm text-destructive">
            {resetError}
          </p>
        )}
        {confirmingReset ? (
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <p className="text-sm text-foreground">Erase all lesson completion, quiz scores, and reading positions saved in this browser? This cannot be undone.</p>
            <button
              ref={confirmButtonRef}
              type="button"
              onClick={confirmReset}
              className="inline-flex min-h-11 cursor-pointer items-center border border-destructive bg-card px-4 text-sm font-medium text-destructive transition-colors hover:bg-destructive/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none"
            >
              Erase all progress
            </button>
            <button
              type="button"
              onClick={() => setConfirmingReset(false)}
              className={buttonVariants({ variant: 'secondary' })}
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            ref={resetButtonRef}
            type="button"
            onClick={() => {
              setResetError('');
              setConfirmingReset(true);
            }}
            className="mt-3 inline-flex min-h-11 cursor-pointer items-center border border-border bg-card px-4 text-sm font-medium text-destructive transition-colors hover:border-destructive focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none"
          >
            Erase saved progress…
          </button>
        )}
      </section>
    </div>
  );
}
