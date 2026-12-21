export type ChangelogTag = 'NEW' | 'IMPROVEMENT' | 'FIX';

export type ChangelogEntry = {
  version: string;
  tag: ChangelogTag;
  date: string;
  title: string;
  body: string;
};

export const changelog: ChangelogEntry[] = [
  {
    version: '1.1',
    tag: 'NEW',
    date: '2026-12-21',
    title: 'Platform Engineering Roadmap: six courses',
    body: 'Added a six-course roadmap from Linux to SRE: Linux untuk Engineer, Linux From Scratch, System Administration Essentials, Container, CI/CD, dan Cloud, Kubernetes dan Platform Engineering, and SRE Essentials. Each course has six lessons, three units, and three quizzes. My learning now tracks all courses together.',
  },
  {
    version: '1.0',
    tag: 'NEW',
    date: '2026-12-21',
    title: 'Learning workspace, progress, and unit quizzes',
    body: 'The site now works as a course: a syllabus, per-lesson completion, six unit quizzes, and a My learning page. Progress and quiz scores are stored in your browser.',
  },
  {
    version: '1.0',
    tag: 'NEW',
    date: '2026-12-20',
    title: 'System Design Interview translation complete',
    body: 'All 31 chapters, from the foreword to The Learning Continues, are translated into Indonesian and available as one course.',
  },
];
