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

type DashboardUnit = {
  id: string;
  number: string;
  title: string;
  lessons: DashboardLesson[];
  quiz: {
    id: string;
    title: string;
    path: string;
    questionCount: number;
  };
};

interface Props {
  course: {
    path: string;
    title: string;
    units: DashboardUnit[];
    lessons: DashboardLesson[];
  };
}

type Status = 'loading' | 'ready' | 'error';

export default function LearnDashboard({ course }: Props) {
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
        Loading your saved progress…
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
          This happens when site storage is blocked. Lessons and quizzes still work, but
          completion and scores will not be saved.
        </p>
        <a href={course.path} className={clsx(buttonVariants({ variant: 'secondary' }), 'mt-4')}>
          Open the course
        </a>
      </div>
    );
  }

  const allPaths = course.lessons.map((lesson) => lesson.path);
  const { done, total, percent } = lessonCompletion(learning, allPaths);
  const completed = new Set(learning.completedLessons);
  const firstLesson = course.lessons[0];
  const quizAttempts = Object.keys(learning.quizResults).length;
  const started = done > 0 || Boolean(learning.lastLesson) || quizAttempts > 0;

  if (!started || !firstLesson) {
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
          Completed lessons and quiz scores are stored in this browser. Finish a lesson or
          check a quiz and your progress will appear on this page.
        </p>
        <p className="mt-4 text-sm text-foreground">
          First up: <span className="font-medium">{firstLesson.title}</span>
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <a href={firstLesson.path} className={buttonVariants()}>
            Start lesson {firstLesson.number}
          </a>
          <a href={course.path} className={buttonVariants({ variant: 'secondary' })}>
            View syllabus
          </a>
        </div>
      </div>
    );
  }

  const completedLessons = course.lessons.filter((lesson) => completed.has(lesson.path));
  const unitTitleFor = (path: string) => {
    for (const unit of course.units) {
      if (unit.lessons.some((lesson) => lesson.path === path)) {
        return `Unit ${unit.number} · ${unit.title}`;
      }
    }
    return '';
  };
  const lastLesson = learning.lastLesson
    ? course.lessons.find((lesson) => lesson.path === learning.lastLesson?.path)
    : undefined;
  const nextLesson =
    lastLesson && !completed.has(lastLesson.path)
      ? lastLesson
      : course.lessons.find((lesson) => !completed.has(lesson.path));
  const allDone = done === total && total > 0;
  const passedQuizzes = course.units.filter(
    (unit) => learning.quizResults[unit.quiz.id]?.passed,
  ).length;

  const confirmReset = () => {
    const ok = resetLearning();
    if (ok) {
      setConfirmingReset(false);
      setResetError('');
      setResetCompleted(true);
    } else {
      setResetError('Progress could not be cleared because browser storage is unavailable.');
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
            Course progress
          </h2>
          <p className="mt-2 text-2xl font-semibold tracking-tight text-foreground">
            {done} of {total}{' '}
            <span className="text-base font-normal text-muted-foreground">lessons complete</span>
          </p>
          <progress
            className="progress-signal mt-3"
            max={total}
            value={done}
            aria-label="Course progress"
          />
          <p className="mt-2 font-mono text-xs text-muted-foreground tabular-nums">
            {percent}% · {passedQuizzes} of {course.units.length} quizzes passed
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
            {allDone ? 'Course complete' : 'Up next'}
          </h2>
          {allDone ? (
            <>
              <p className="mt-2 text-lg font-semibold leading-snug text-foreground">
                All {total} lessons are complete.
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                Review any lesson or retake a unit quiz below.
              </p>
              <a href={course.path} className={clsx(buttonVariants(), 'mt-4')}>
                Review the course
              </a>
            </>
          ) : nextLesson ? (
            <>
              <p className="mt-2 text-lg font-semibold leading-snug text-foreground">
                {nextLesson.title}
              </p>
              <p className="mt-1 font-mono text-xs text-muted-foreground">
                Lesson {nextLesson.number} · {unitTitleFor(nextLesson.path)}
              </p>
              <a href={nextLesson.path} className={clsx(buttonVariants(), 'mt-4')}>
                Continue lesson {nextLesson.number}
              </a>
            </>
          ) : (
            <>
              <p className="mt-2 text-lg font-semibold leading-snug text-foreground">
                No lessons left to start.
              </p>
              <a href={course.path} className={clsx(buttonVariants(), 'mt-4')}>
                Review the course
              </a>
            </>
          )}
        </section>
      </div>

      <section aria-labelledby="units-heading">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <h2 id="units-heading" className="text-xl font-semibold tracking-tight text-foreground">
            Units
          </h2>
          <a
            href={course.path}
            className="inline-flex min-h-11 items-center text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            Open the course syllabus
          </a>
        </div>
        <ol className="mt-4 space-y-3">
          {course.units.map((unit) => {
            const stats = lessonCompletion(
              learning,
              unit.lessons.map((lesson) => lesson.path),
            );
            const quizResult = learning.quizResults[unit.quiz.id];
            const unitNext =
              unit.lessons.find((lesson) => !completed.has(lesson.path)) ?? unit.lessons[0];
            return (
              <li key={unit.id} className="border border-border bg-card p-4 sm:p-5">
                <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
                  <div className="min-w-0">
                    <p className="font-mono text-[11px] text-muted-foreground">Unit {unit.number}</p>
                    <h3 className="text-base font-semibold text-foreground">
                      <a
                        href={`${course.path}#unit-${unit.id}`}
                        className="inline-flex min-h-11 items-center underline-offset-4 hover:text-primary-text hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                      >
                        {unit.title}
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
                  aria-label={`${unit.title} progress`}
                />
                <div className="mt-1 flex flex-wrap items-center justify-between gap-x-4">
                  <a
                    href={unit.quiz.path}
                    className="inline-flex min-h-11 items-center text-sm font-medium text-primary-text underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  >
                    {quizResult
                      ? `Unit quiz · Best ${quizResult.bestScore}/${quizResult.total}${quizResult.passed ? ' · Passed' : ''}`
                      : 'Unit quiz · Not taken yet'}
                  </a>
                  {unitNext && (
                    <a
                      href={unitNext.path}
                      className="inline-flex min-h-11 items-center text-sm text-foreground underline-offset-4 hover:text-primary-text hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                    >
                      {stats.done >= stats.total
                        ? `Review lesson ${unitNext.number}`
                        : `Continue lesson ${unitNext.number}`}
                    </a>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      {completedLessons.length > 0 && (
        <details className="border border-border bg-card p-4 sm:p-5">
          <summary className="min-h-11 cursor-pointer py-2 text-sm font-semibold text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
            Completed lessons ({completedLessons.length})
          </summary>
          <ul className="mt-2 divide-y divide-border border-t border-border">
            {completedLessons.map((lesson) => (
              <li key={lesson.path}>
                <a
                  href={lesson.path}
                  className="flex min-h-11 items-center gap-3 py-2 text-sm text-foreground transition-colors hover:text-primary-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none"
                >
                  <span className="w-6 shrink-0 font-mono text-[11px] text-muted-foreground">
                    {lesson.number}
                  </span>
                  <span className="min-w-0 flex-1">{lesson.title}</span>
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
            <p className="text-sm text-foreground">Reset all saved progress in this browser?</p>
            <button
              ref={confirmButtonRef}
              type="button"
              onClick={confirmReset}
              className="inline-flex min-h-11 cursor-pointer items-center border border-destructive bg-card px-4 text-sm font-medium text-destructive transition-colors hover:bg-destructive/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none"
            >
              Reset progress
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
            Reset saved progress
          </button>
        )}
      </section>
    </div>
  );
}
