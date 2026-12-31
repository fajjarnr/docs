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
    version: '1.8',
    tag: 'NEW',
    date: '2026-12-31',
    title: 'HashiCorp Vault & Alternatives added to Advanced GitOps',
    body: 'Extended the Advanced GitOps module with the Red Hat Advanced GitOps: HashiCorp Vault & Alternatives course as chapters 22 to 25: 10 Indonesian lessons (069 to 078) and three chapter quizzes with 6 questions. Coverage includes the GitOps Secret Paradox, Base64 vs encryption, dynamic secrets, operator-backed Vault on OpenShift with Raft Integrated Storage, JWT ServiceAccount handshake, Vault Secrets Operator and VaultStaticSecret flow, Mozilla SOPS, Bitnami Sealed Secrets, External Secrets Operator, and the final decision matrix.',
  },
  {
    version: '1.7',
    tag: 'NEW',
    date: '2026-12-31',
    title: 'Tekton & Alternatives added to Advanced GitOps',
    body: 'Extended the Advanced GitOps module with the Red Hat Advanced GitOps: Tekton & Alternatives course as chapters 17 to 21: 15 Indonesian lessons (054 to 068) and four chapter quizzes with 11 questions. Coverage includes serverless cloud-native CI/CD, Plugin Hell, Kubernetes-native resources, Step/Task/Pipeline hierarchy, Workspaces and PVCs, domain-based credential matching, RBAC, Pipeline-as-Code, ClusterTask libraries, and the Big Four decision matrix. One source knowledge-check answer key about declarative state was corrected to the reconciliatory answer.',
  },
  {
    version: '1.6',
    tag: 'NEW',
    date: '2026-12-31',
    title: 'Helm and Kustomize added to Advanced GitOps',
    body: 'Extended the Advanced GitOps module with the Red Hat Advanced GitOps: Helm & Kustomize course as chapters 13 to 16: 12 Indonesian lessons (042 to 053) and four chapter quizzes with 8 questions. Coverage includes packaging strategy, Golden Templates, Helm Chart anatomy and release lifecycle, dependencies, CRDs, lifecycle hooks, Kustomize base-and-overlay, ConfigMap/Secret generators, comparative analysis, and the hybrid Helm-plus-Kustomize pattern.',
  },
  {
    version: '1.5',
    tag: 'NEW',
    date: '2026-12-31',
    title: 'Advanced GitOps module added to the roadmap',
    body: 'Added one Advanced GitOps module as roadmap step 5 with 42 Indonesian lessons across 12 chapters and 11 chapter quizzes (44 questions), consolidating GitOps Fundamentals, Role of Git in GitOps, and ArgoCD & Alternatives into a single course at /advanced-gitops. Coverage runs from GitOps principles and Git foundations through environment isolation strategies, Kustomize promotion, signed commits and webhooks, ArgoCD Application and ApplicationSet, TCO, and Zero Trust compliance. SRE Essentials moved to step 6.',
  },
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
