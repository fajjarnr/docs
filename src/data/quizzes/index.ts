import type { UnitQuiz } from './types';
import { systemDesignQuizzes } from './system-design';
import { linuxQuizzes } from './linux';
import { lfsQuizzes } from './linux-from-scratch';
import { sysadminQuizzes } from './system-administration';
import { cloudQuizzes } from './containers-cloud';
import { k8sQuizzes } from './kubernetes-platform';
import { sreQuizzes } from './sre';

export type { QuizQuestion, UnitQuiz } from './types';

export const quizzes: Record<string, UnitQuiz> = {
  ...systemDesignQuizzes,
  ...linuxQuizzes,
  ...lfsQuizzes,
  ...sysadminQuizzes,
  ...cloudQuizzes,
  ...k8sQuizzes,
  ...sreQuizzes,
};
