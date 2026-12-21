import { z } from 'zod';

const quizResultSchema = z.object({
  bestScore: z.number(),
  total: z.number(),
  passed: z.boolean(),
  attempts: z.number(),
  lastAt: z.string(),
});

const lastLessonSchema = z.object({
  path: z.string(),
  title: z.string(),
  number: z.string(),
  chapterId: z.string(),
  at: z.string(),
});

const learningSchema = z.object({
  completedLessons: z.array(z.string()),
  lastLesson: lastLessonSchema.nullable(),
  quizResults: z.record(z.string(), quizResultSchema),
});

export type QuizResult = z.infer<typeof quizResultSchema>;
export type LastLesson = z.infer<typeof lastLessonSchema>;
export type LearningState = z.infer<typeof learningSchema>;

export type ReadLearning = {
  ok: boolean;
  state: LearningState;
};

export const LEARNING_KEY = 'docs-fajar:learning-v1';
export const LEARNING_EVENT = 'learning:change';
const READ_PROGRESS_KEY = 'docs-fajar:read-progress';

function emptyLearning(): LearningState {
  return { completedLessons: [], lastLesson: null, quizResults: {} };
}

export function sanitizeLearning(raw: unknown): LearningState {
  const parsed = learningSchema.safeParse(raw);
  if (!parsed.success) return emptyLearning();
  return {
    completedLessons: [...new Set(parsed.data.completedLessons)],
    lastLesson: parsed.data.lastLesson,
    quizResults: parsed.data.quizResults,
  };
}

export function readLearning(): ReadLearning {
  if (typeof window === 'undefined') return { ok: true, state: emptyLearning() };
  try {
    const raw = window.localStorage.getItem(LEARNING_KEY);
    if (!raw) return { ok: true, state: emptyLearning() };
    return { ok: true, state: sanitizeLearning(JSON.parse(raw) as unknown) };
  } catch {
    return { ok: false, state: emptyLearning() };
  }
}

function emitLearningChange() {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(LEARNING_EVENT));
}

export function writeLearning(state: LearningState): boolean {
  if (typeof window === 'undefined') return false;
  try {
    window.localStorage.setItem(LEARNING_KEY, JSON.stringify(state));
    emitLearningChange();
    return true;
  } catch {
    return false;
  }
}

export function setLessonComplete(path: string, complete: boolean): boolean {
  const { ok, state } = readLearning();
  if (!ok) return false;
  const completed = new Set(state.completedLessons);
  if (complete) completed.add(path);
  else completed.delete(path);
  return writeLearning({ ...state, completedLessons: [...completed] });
}

export function recordLessonVisit(lesson: {
  path: string;
  title: string;
  number: string;
  chapterId: string;
}): boolean {
  const { ok, state } = readLearning();
  if (!ok) return false;
  if (state.lastLesson?.path === lesson.path) return true;
  const lastLesson: LastLesson = { ...lesson, at: new Date().toISOString() };
  return writeLearning({ ...state, lastLesson });
}

export function recordQuizResult(
  quizId: string,
  score: number,
  total: number,
  passed: boolean,
): boolean {
  const { ok, state } = readLearning();
  if (!ok) return false;
  const previous = state.quizResults[quizId];
  const bestScore = previous ? Math.max(previous.bestScore, score) : score;
  const next: QuizResult = {
    bestScore,
    total: previous && previous.bestScore > score ? previous.total : total,
    passed: (previous?.passed ?? false) || passed,
    attempts: (previous?.attempts ?? 0) + 1,
    lastAt: new Date().toISOString(),
  };
  return writeLearning({
    ...state,
    quizResults: { ...state.quizResults, [quizId]: next },
  });
}

export function resetLearning(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    window.localStorage.removeItem(LEARNING_KEY);
    window.localStorage.removeItem(READ_PROGRESS_KEY);
    emitLearningChange();
    return true;
  } catch {
    return false;
  }
}

export function lessonCompletion(state: LearningState, lessonPaths: string[]) {
  const completed = new Set(state.completedLessons);
  const done = lessonPaths.filter((path) => completed.has(path)).length;
  const total = lessonPaths.length;
  return { done, total, percent: total > 0 ? Math.round((done / total) * 100) : 0 };
}
