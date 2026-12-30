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
    version: '1.4',
    tag: 'NEW',
    date: '2026-12-30',
    title: 'LFS course aligned to Linux From Scratch 12.4',
    body: 'Rebuilt Linux From Scratch into 12 chapters and 37 lessons following the LFS 12.4 stable book: host and partition setup, packages and environment, cross-toolchain, temporary tools, chroot, basic system build, system configuration, kernel and GRUB boot, package tracking, and hardening. Every chapter has a 4-question quiz, for 12 chapter quizzes and 48 questions.',
  },
  {
    version: '1.3',
    tag: 'NEW',
    date: '2026-12-21',
    title: 'RHEL course aligned to RH124/RH134 outline',
    body: 'Rebuilt System Administration dengan RHEL into 30 chapters and 234 lessons following the RH124 and RH134 outline: concept lessons, guided exercises, labs, chapter summaries, and 18 interactive topic quizzes hosted directly on quiz lesson pages. My learning and course syllabi now track topic quizzes alongside lessons. Updated RHEL 9 content for subscription SCA, firewalld, SELinux, NetworkManager keyfiles, autofs, chrony, Podman secrets and registries, and Cockpit.',
  },
  {
    version: '1.2',
    tag: 'NEW',
    date: '2026-12-21',
    title: 'RHEL system administration course and Chapter terminology',
    body: 'Replaced Linux untuk Engineer and System Administration Essentials with a 30-chapter RHEL 9 course: 150 lessons (three concept lessons, one guided exercise, and one lab per chapter) and 30 chapter quizzes covering command line, users, permissions, processes, services, SSH, networking, packages, filesystems, logs, scheduling, performance, SELinux, storage, boot, firewalls, installation, and containers. Renamed Unit to Chapter across the course catalog, sidebar, quizzes, and My learning. The roadmap now has five courses.',
  },
  {
    version: '1.1',
    tag: 'NEW',
    date: '2026-12-21',
    title: 'Platform Engineering Roadmap: six courses',
    body: 'Added a six-course roadmap from Linux to SRE: Linux untuk Engineer, Linux From Scratch, System Administration Essentials, Container, CI/CD, dan Cloud, Kubernetes dan Platform Engineering, and SRE Essentials. Each course has six lessons, three chapters, and three quizzes. My learning now tracks all courses together.',
  },
  {
    version: '1.0',
    tag: 'NEW',
    date: '2026-12-21',
    title: 'Learning workspace, progress, and chapter quizzes',
    body: 'The site now works as a course: a syllabus, per-lesson completion, six chapter quizzes, and a My learning page. Progress and quiz scores are stored in your browser.',
  },
  {
    version: '1.0',
    tag: 'NEW',
    date: '2026-12-20',
    title: 'System Design Interview translation complete',
    body: 'All 31 chapters, from the foreword to The Learning Continues, are translated into Indonesian and available as one course.',
  },
];
