import { useEffect, useState, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { buttonVariants } from '@/components/ui/button';
import {
  LEARNING_EVENT,
  LEARNING_KEY,
  lessonCompletion,
  readLearning,
  type LearningState,
} from '@/lib/progress';

export type CourseActionLesson = {
  path: string;
  title: string;
  number: string;
  chapter: string;
  course?: string;
};

type ActionState =
  | { status: 'loading' }
  | { status: 'error'; learning: LearningState }
  | { status: 'ready'; learning: LearningState };

interface Props {
  lessons: CourseActionLesson[];
  coursePath: string;
  quizIds?: string[];
  variant?: 'hero' | 'panel';
  startLabel?: string;
  showCourse?: boolean;
}

function ProgressBar({ value, total }: { value: number; total: number }) {
  return (
    <progress
      className="progress-signal w-full"
      max={total}
      value={value}
      aria-label="Course progress"
    />
  );
}

export default function CourseAction({
  lessons,
  coursePath,
  quizIds = [],
  variant = 'panel',
  startLabel = 'Start the course',
  showCourse = false,
}: Props) {
  const [state, setState] = useState<ActionState>({ status: 'loading' });

  useEffect(() => {
    const sync = () => {
      const result = readLearning();
      setState(
        result.ok
          ? { status: 'ready', learning: result.state }
          : { status: 'error', learning: result.state },
      );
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

  const isHero = variant === 'hero';
  const buttonSize = isHero ? 'lg' : 'default';
  const firstLesson = lessons[0];

  if (state.status === 'loading') {
    return (
      <div className={clsx(isHero && 'mt-6 flex flex-col items-center')}>
        <span className="inline-flex min-h-12 items-center border border-border bg-card px-5 text-sm text-muted-foreground">
          Loading saved progress…
        </span>
      </div>
    );
  }

  if (state.status === 'error') {
    return (
      <div
        className={clsx(
          isHero ? 'mt-6 flex flex-col items-center gap-3' : 'border border-border bg-card p-5',
        )}
      >
        <a
          href={firstLesson?.path ?? coursePath}
          className={buttonVariants({ size: buttonSize })}
        >
          {startLabel}
        </a>
        <p
          className={clsx(
            'text-sm text-muted-foreground',
            isHero ? 'max-w-md' : 'mt-3',
          )}
        >
          We could not read saved progress. Allow site storage to keep completion and quiz
          scores. You can still read lessons.
        </p>
      </div>
    );
  }

  const { learning } = state;
  const paths = lessons.map((lesson) => lesson.path);
  const { done, total, percent } = lessonCompletion(learning, paths);
  const completed = new Set(learning.completedLessons);
  const lastPath = learning.lastLesson?.path;
  const last = lastPath ? lessons.find((lesson) => lesson.path === lastPath) : undefined;
  const resume = last && !completed.has(last.path) ? last : lessons.find((lesson) => !completed.has(lesson.path));
  const allDone = total > 0 && done === total;
  const started =
    done > 0 ||
    Boolean(last) ||
    quizIds.some((quizId) => Boolean(learning.quizResults[quizId]));

  let body: ReactNode;
  if (allDone) {
    body = (
      <>
        <a
          href="/learn"
          className={buttonVariants({ size: buttonSize })}
        >
          Open My learning
        </a>
        <p className="text-sm text-muted-foreground">
          All {total} lessons complete. Review any lesson or retake a chapter quiz.
        </p>
      </>
    );
  } else if (started && resume) {
    const continueLabel =
      showCourse && resume.course ? `Continue ${resume.course}, lesson ${resume.number}` : `Continue lesson ${resume.number}`;
    body = (
      <>
        <a
          href={resume.path}
          className={buttonVariants({ size: buttonSize })}
        >
          {continueLabel}
        </a>
        {isHero ? (
          <>
            <div className="w-64 max-w-full">
              <ProgressBar value={done} total={total} />
            </div>
            <p className="font-mono text-xs text-muted-foreground tabular-nums">
              {done} of {total} lessons complete · {percent}%
            </p>
            <p className="max-w-md text-sm text-muted-foreground">
              {showCourse && resume.course
                ? `${resume.course} · Lesson ${resume.number}: ${resume.title}`
                : `Next lesson: ${resume.title}`}
            </p>
          </>
        ) : (
          <>
            <p className="mt-3 text-sm leading-relaxed text-foreground">
              Next lesson: {resume.title}
            </p>
            <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">
              {showCourse && resume.course
                ? `${resume.course} · Lesson ${resume.number}`
                : `Lesson ${resume.number} · ${resume.chapter}`}
            </p>
          </>
        )}
      </>
    );
  } else {
    body = (
      <>
        <a
          href={firstLesson?.path ?? coursePath}
          className={buttonVariants({ size: buttonSize })}
        >
          {startLabel}
        </a>
        <p className="text-sm text-muted-foreground">
          Progress and quiz scores are saved in this browser.
        </p>
      </>
    );
  }

  if (isHero) {
    return (
      <div className="mt-6 flex flex-col items-center gap-3">
        {body}
      </div>
    );
  }

  return (
    <div className="border border-border bg-card p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
          Your progress
        </p>
        <p className="font-mono text-xs text-foreground tabular-nums">
          {started ? `${done} of ${total} lessons` : 'Not started yet'}
        </p>
      </div>
      {(started || allDone) && (
        <div className="mt-3">
          <ProgressBar value={done} total={total} />
        </div>
      )}
      <div className="mt-4 flex flex-col gap-3">{body}</div>
    </div>
  );
}
