import { useEffect, useRef, useState, type SubmitEvent } from 'react';
import { clsx } from 'clsx';
import { buttonVariants } from '@/components/ui/button';
import type { QuizQuestion } from '@/data/quizzes';
import {
  LEARNING_EVENT,
  LEARNING_KEY,
  readLearning,
  recordQuizResult,
  type QuizResult,
} from '@/lib/progress';

type LessonLink = { title: string; path: string };
type NextChapter = { title: string; path: string };

interface Props {
  quizId: string;
  chapterNumber: string;
  chapterTitle: string;
  quizLabel?: string;
  questions: QuizQuestion[];
  lessonLinks: Record<string, LessonLink>;
  nextChapter?: NextChapter | null;
  coursePath: string;
}

type Result = { score: number; passed: boolean };
type BestStatus = 'loading' | 'ready' | 'error';

export default function Quiz({
  quizId,
  chapterNumber,
  chapterTitle,
  quizLabel,
  questions,
  lessonLinks,
  nextChapter = null,
  coursePath,
}: Props) {
  const [answers, setAnswers] = useState<Array<number | null>>(() => questions.map(() => null));
  const [result, setResult] = useState<Result | null>(null);
  const [missing, setMissing] = useState<number[]>([]);
  const [bestStatus, setBestStatus] = useState<BestStatus>('loading');
  const [best, setBest] = useState<QuizResult | null>(null);
  const [saveFailed, setSaveFailed] = useState(false);
  const [announcement, setAnnouncement] = useState('');
  const [retakeTick, setRetakeTick] = useState(0);
  const topRef = useRef<HTMLDivElement>(null);

  const passMark = Math.ceil(questions.length * 0.7);

  useEffect(() => {
    if (retakeTick === 0) return;
    topRef.current?.focus({ preventScroll: true });
    topRef.current?.scrollIntoView({ block: 'start' });
  }, [retakeTick]);

  useEffect(() => {
    const sync = () => {
      const stored = readLearning();
      setBestStatus(stored.ok ? 'ready' : 'error');
      setBest(stored.ok ? (stored.state.quizResults[quizId] ?? null) : null);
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
  }, [quizId]);

  const choose = (questionIndex: number, optionIndex: number) => {
    if (result) return;
    setAnswers((previous) =>
      previous.map((answer, index) => (index === questionIndex ? optionIndex : answer)),
    );
    setMissing((previous) =>
      previous.includes(questionIndex)
        ? previous.filter((index) => index !== questionIndex)
        : previous,
    );
  };

  const submit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (result) return;
    const unanswered = answers
      .map((answer, index) => (answer === null ? index : -1))
      .filter((index) => index >= 0);
    if (unanswered.length > 0) {
      setMissing(unanswered);
      setAnnouncement(
        `Select an answer for every question. Unanswered: ${unanswered
          .map((index) => index + 1)
          .join(', ')}.`,
      );
      document.getElementById(`${quizId}-q${unanswered[0]}-o0`)?.focus();
      return;
    }
    const score = answers.reduce<number>(
      (sum, answer, index) => sum + (answer === questions[index].answer ? 1 : 0),
      0,
    );
    const passed = score >= passMark;
    setMissing([]);
    const saved = recordQuizResult(quizId, score, questions.length, passed);
    setSaveFailed(!saved);
    setResult({ score, passed });
    setAnnouncement(
      passed
        ? `Quiz passed. You answered ${score} of ${questions.length} correctly.`
        : `Quiz not passed. You answered ${score} of ${questions.length} correctly. You need ${passMark} correct answers.`,
    );
  };

  const retake = () => {
    setAnswers(questions.map(() => null));
    setResult(null);
    setMissing([]);
    setSaveFailed(false);
    setAnnouncement('Quiz restarted. Answer all questions, then select Check answers.');
    setRetakeTick((tick) => tick + 1);
  };

  return (
    <div ref={topRef} tabIndex={-1} className="scroll-mt-36 outline-none">
      <p role="status" aria-live="polite" className="sr-only">
        {announcement}
      </p>

      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-border pb-3">
        <p className="text-sm text-muted-foreground">
          {questions.length} questions · need {passMark} correct to pass
        </p>
        <p className="font-mono text-xs text-muted-foreground">
          {bestStatus === 'loading'
            ? 'Loading your saved score…'
            : bestStatus === 'error'
              ? 'Saved score unavailable. Check site storage.'
              : best
                ? `Highest score ${best.bestScore}/${best.total}${best.passed ? ' · passed' : ''}`
                : 'Not taken yet'}
        </p>
      </div>

      <form
        onSubmit={submit}
        noValidate
        aria-label={quizLabel ?? `Quiz: Chapter ${chapterNumber} ${chapterTitle}`}
        className="mt-6"
      >
        {missing.length > 0 && !result && (
          <div role="alert" className="mb-5 border border-destructive bg-card p-4 text-sm">
            <p className="font-semibold text-foreground">Select an answer for every question.</p>
            <p className="mt-1 text-muted-foreground">
              Unanswered: {missing.map((index) => index + 1).join(', ')}.
            </p>
          </div>
        )}

        <ol className="space-y-4">
          {questions.map((question, questionIndex) => {
            const answered = answers[questionIndex];
            const showResult = result !== null;
            const isCorrect = result !== null && answered === question.answer;
            const isMissing = missing.includes(questionIndex);
            const lessonLink = lessonLinks[question.lesson];

            return (
              <li key={question.id}>
                <fieldset
                  className={clsx(
                    'min-w-0 border bg-card p-4 sm:p-5',
                    isMissing ? 'border-destructive' : 'border-border',
                  )}
                  aria-describedby={isMissing ? `${quizId}-q${questionIndex}-error` : undefined}
                >
                  <legend className="px-1.5 text-base font-semibold leading-snug text-foreground">
                    <span className="mr-2 font-mono text-xs text-muted-foreground">
                      {questionIndex + 1}.
                    </span>
                    {question.prompt}
                  </legend>
                  <div className="mt-3 space-y-2">
                    {question.options.map((option, optionIndex) => {
                      const chosen = answered === optionIndex;
                      const correct = question.answer === optionIndex;
                      return (
                        <label
                          key={optionIndex}
                          htmlFor={`${quizId}-q${questionIndex}-o${optionIndex}`}
                          className={clsx(
                            'flex min-h-11 items-start gap-3 border px-3 py-2.5 text-[15px] leading-relaxed transition-colors motion-reduce:transition-none',
                            showResult
                              ? correct
                                ? 'cursor-not-allowed border-primary bg-accent text-accent-foreground'
                                : chosen
                                  ? 'cursor-not-allowed border-destructive bg-background text-foreground'
                                  : 'cursor-not-allowed border-border bg-background text-muted-foreground'
                              : chosen
                                ? 'cursor-pointer border-primary bg-accent text-accent-foreground'
                                : 'cursor-pointer border-border bg-background text-foreground hover:bg-accent/50',
                          )}
                        >
                          <input
                            id={`${quizId}-q${questionIndex}-o${optionIndex}`}
                            type="radio"
                            name={`${quizId}-q${questionIndex}`}
                            value={optionIndex}
                            checked={chosen}
                            disabled={showResult}
                            onChange={() => choose(questionIndex, optionIndex)}
                            aria-invalid={isMissing || undefined}
                            className="mt-1 size-4 shrink-0 accent-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed"
                          />
                          <span className="min-w-0 flex-1">{option}</span>
                          {showResult && correct && (
                            <span className="shrink-0 font-mono text-[11px] font-semibold text-foreground">
                              Correct answer
                            </span>
                          )}
                          {showResult && chosen && !correct && (
                            <span className="shrink-0 font-mono text-[11px] font-semibold text-foreground">
                              Your answer
                            </span>
                          )}
                        </label>
                      );
                    })}
                  </div>

                  {isMissing && !showResult && (
                    <p
                      id={`${quizId}-q${questionIndex}-error`}
                      className="mt-2 text-sm font-medium text-destructive"
                    >
                      Select one answer for this question.
                    </p>
                  )}

                  {showResult && (
                    <div className="mt-3 border-t border-border pt-3">
                      <p className="text-sm font-semibold text-foreground">
                        {isCorrect ? 'Correct' : 'Incorrect'}
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                        {question.explanation}
                      </p>
                      {lessonLink && (
                        <a
                          href={lessonLink.path}
                          className="mt-2 inline-flex min-h-11 items-center text-sm font-medium text-primary-text underline underline-offset-4 hover:text-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                        >
                          Review lesson: {lessonLink.title}
                        </a>
                      )}
                    </div>
                  )}
                </fieldset>
              </li>
            );
          })}
        </ol>

        {!result ? (
          <div className="mt-6">
            <button type="submit" className={buttonVariants({ size: 'lg' })}>
              Check answers
            </button>
          </div>
        ) : (
          <section
            aria-labelledby={`${quizId}-result`}
            className="mt-6 border border-border bg-card p-5"
          >
            <h2 id={`${quizId}-result`} className="text-lg font-semibold text-foreground">
              {result.passed
                ? `Passed: ${result.score} of ${questions.length} correct.`
                : `Not passed: ${result.score} of ${questions.length} correct.`}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {result.passed
                ? `You met the requirement of ${passMark} correct answers.`
                : `You need ${passMark} correct answers. Review the explanations after each question, then try again.`}
            </p>
            {bestStatus === 'ready' && best && (
              <p className="mt-2 font-mono text-xs text-muted-foreground">
                Highest score ${best.bestScore}/${best.total}
                {best.passed ? ' · passed' : ''} · Attempts: {best.attempts}
              </p>
            )}
            {saveFailed && (
              <p className="mt-2 text-sm text-destructive">
                Your score was not saved in this browser. Check site settings, then retake the quiz.
              </p>
            )}
            {result.passed && nextChapter && (
              <p className="mt-3 text-sm text-foreground">Next chapter: {nextChapter.title}</p>
            )}
            <div className="mt-4 flex flex-wrap gap-3">
              {result.passed ? (
                <>
                  {nextChapter ? (
                    <a href={nextChapter.path} className={buttonVariants()}>
                      Go to next chapter
                    </a>
                  ) : (
                    <a href={coursePath} className={buttonVariants()}>
                      Back to course
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={retake}
                    className={buttonVariants({ variant: 'secondary' })}
                  >
                    Retake quiz
                  </button>
                </>
              ) : (
                <>
                  <button type="button" onClick={retake} className={buttonVariants()}>
                    Retake quiz
                  </button>
                  <a href={coursePath} className={buttonVariants({ variant: 'secondary' })}>
                    Back to course
                  </a>
                </>
              )}
            </div>
          </section>
        )}
      </form>
    </div>
  );
}
