import type { ChapterQuiz } from './types';
import { systemDesignQuizzes } from './system-design';
import { advancedGitopsQuizzes } from './advanced-gitops';
import { lfsQuizzes } from './linux-from-scratch';
import { sysadminLessonQuizzes } from './system-administration/lessons';
import { cloudQuizzes } from './containers-cloud';
import { k8sQuizzes } from './kubernetes-platform';
import { sreQuizzes } from './sre';

export type { QuizQuestion, ChapterQuiz } from './types';

export const quizzes: Record<string, ChapterQuiz> = {
  ...systemDesignQuizzes,
  ...lfsQuizzes,
  ...cloudQuizzes,
  ...k8sQuizzes,
  ...advancedGitopsQuizzes,
  ...sreQuizzes,
};

export const lessonQuizzes: Record<string, Record<string, ChapterQuiz>> = {
  'system-administration': sysadminLessonQuizzes,
};
