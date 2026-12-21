import type { ChapterQuiz } from './types';
import { systemDesignQuizzes } from './system-design';
import { lfsQuizzes } from './linux-from-scratch';
import { sysadminQuizzes } from './system-administration';
import { cloudQuizzes } from './containers-cloud';
import { k8sQuizzes } from './kubernetes-platform';
import { sreQuizzes } from './sre';

export type { QuizQuestion, ChapterQuiz } from './types';

export const quizzes: Record<string, ChapterQuiz> = {
  ...systemDesignQuizzes,
  ...lfsQuizzes,
  ...sysadminQuizzes,
  ...cloudQuizzes,
  ...k8sQuizzes,
  ...sreQuizzes,
};
