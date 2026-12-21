import type { ChapterQuiz } from '../types';
import { sysadminQuizzesPart1 } from './part1';
import { sysadminQuizzesPart2 } from './part2';
import { sysadminQuizzesPart3 } from './part3';
import { sysadminQuizzesPart4 } from './part4';
import { sysadminQuizzesPart5 } from './part5';

export const sysadminQuizzes: Record<string, ChapterQuiz> = {
  ...sysadminQuizzesPart1,
  ...sysadminQuizzesPart2,
  ...sysadminQuizzesPart3,
  ...sysadminQuizzesPart4,
  ...sysadminQuizzesPart5,
};
