import { useEffect, useState } from 'react';
import { clsx } from 'clsx';
import { buttonVariants } from '@/components/ui/button';
import {
  LEARNING_EVENT,
  LEARNING_KEY,
  readLearning,
  recordLessonVisit,
  setLessonComplete,
  type LearningState,
} from '@/lib/progress';

type LessonInfo = {
  path: string;
  title: string;
  number: string;
  chapterId: string;
};

type QuizInfo = {
  id: string;
  title: string;
  path: string;
  questionCount: number;
};

interface Props {
  lesson: LessonInfo;
  quiz?: QuizInfo | null;
}

type Status = 'loading' | 'ready' | 'error';

export default function LessonComplete({ lesson, quiz = null }: Props) {
  const [status, setStatus] = useState<Status>('loading');
  const [learning, setLearning] = useState<LearningState | null>(null);
  const [announcement, setAnnouncement] = useState('');

  useEffect(() => {
    recordLessonVisit({
      path: lesson.path,
      title: lesson.title,
      number: lesson.number,
      chapterId: lesson.chapterId,
    });

    const sync = () => {
      const result = readLearning();
      setStatus(result.ok ? 'ready' : 'error');
      setLearning(result.state);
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
  }, [lesson.path, lesson.title, lesson.number, lesson.chapterId]);

  const completed = Boolean(learning?.completedLessons.includes(lesson.path));
  const quizResult = quiz ? learning?.quizResults[quiz.id] : undefined;

  const toggle = () => {
    if (status !== 'ready') return;
    const next = !completed;
    const ok = setLessonComplete(lesson.path, next);
    if (!ok) {
      setStatus('error');
      return;
    }
    setAnnouncement(next ? 'Lesson marked complete.' : 'Lesson unmarked.');
  };

  return (
    <section aria-label="Lesson progress" className="mt-10 border-t border-border pt-6">
      {quiz && (
        <div className="mb-6 flex flex-col gap-3 border border-border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
              Chapter quiz
            </p>
            <p className="mt-1 text-base font-semibold text-foreground">{quiz.title}</p>
            <p className="mt-0.5 text-sm text-muted-foreground">
              {quiz.questionCount} questions ·{' '}
              <span data-quiz-score>
                {status === 'ready'
                  ? quizResult
                    ? `Highest score ${quizResult.bestScore}/${quizResult.total}${quizResult.passed ? ' · passed' : ''}`
                    : 'Not taken yet'
                  : 'Loading saved score…'}
              </span>
            </p>
          </div>
          <a
            href={quiz.path}
            className={clsx(buttonVariants({ variant: 'secondary' }), 'shrink-0')}
          >
            Take the quiz
          </a>
        </div>
      )}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-foreground">
            {completed ? 'Lesson complete' : 'Done reading this lesson?'}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            {completed
              ? 'Marked complete on this device. You can unmark it any time and still reopen the lesson.'
              : 'Mark it complete to track your progress. You can change this at any time.'}
          </p>
        </div>
        <button
          type="button"
          aria-pressed={completed}
          disabled={status !== 'ready'}
          onClick={toggle}
          className={clsx(
            buttonVariants({ variant: completed ? 'secondary' : 'default' }),
            'shrink-0 disabled:cursor-not-allowed disabled:opacity-60',
            completed && 'border-primary text-primary-text',
          )}
        >
          {completed && (
            <svg
              width="15"
              height="15"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M3 8.5l3 3 7-7" />
            </svg>
          )}
          {status === 'loading'
            ? 'Loading progress…'
            : status === 'error'
              ? 'Progress unavailable'
              : completed
                ? 'Completed'
                : 'Mark lesson complete'}
        </button>
      </div>

      {status === 'error' && (
        <p role="status" className="mt-3 text-sm text-destructive">
          Completion cannot be saved because site storage is blocked. Allow storage, then reload the page.
        </p>
      )}
      <p role="status" aria-live="polite" className="sr-only">
        {announcement}
      </p>
    </section>
  );
}
