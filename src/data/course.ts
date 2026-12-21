export type UnitMotif = 'arch' | 'hexagon' | 'grid' | 'wave' | 'diamond' | 'orbit';

export type CourseUnitMeta = {
  id: string;
  title: string;
  description: string;
  motif: UnitMotif;
  chapters: string[];
};

export type CourseMeta = {
  slug: string;
  path: string;
  title: string;
  description: string;
  language: string;
  roadmap?: number;
  units: CourseUnitMeta[];
};

export const courseMetas: CourseMeta[] = [
  {
    slug: 'linux',
    path: '/linux',
    title: 'Linux untuk Engineer',
    description:
      'Fondasi Linux praktis untuk engineer: shell, filesystem, permission, proses, systemd, jaringan, dan troubleshooting server.',
    language: 'Indonesian',
    roadmap: 1,
    units: [
      {
        id: 'linux-filesystem',
        title: 'Shell dan filesystem',
        description:
          'Navigasi filesystem, permission, pipeline teks, dan manipulasi file dari shell Linux.',
        motif: 'arch',
        chapters: ['00', '01'],
      },
      {
        id: 'linux-service',
        title: 'Layanan dan jaringan',
        description: 'systemd, manajemen paket, jaringan dasar, dan akses SSH ke server.',
        motif: 'hexagon',
        chapters: ['02', '03'],
      },
      {
        id: 'linux-operations',
        title: 'Operasi server',
        description:
          'Disk, backup, cron, script, dan cara menelusuri masalah server secara sistematis.',
        motif: 'grid',
        chapters: ['04', '05'],
      },
    ],
  },
  {
    slug: 'linux-from-scratch',
    path: '/linux-from-scratch',
    title: 'Linux From Scratch',
    description:
      'Bangun sistem Linux dari source untuk memahami boot, toolchain, kernel, init, dan cara kerja distro.',
    language: 'Indonesian',
    roadmap: 2,
    units: [
      {
        id: 'lfs-build',
        title: 'Persiapan dan toolchain',
        description:
          'Menyiapkan host, partisi, user build, dan membangun toolchain sementara di chroot.',
        motif: 'arch',
        chapters: ['00', '01'],
      },
      {
        id: 'lfs-system',
        title: 'Userland dan boot',
        description: 'Paket inti, filesystem hierarchy, kompilasi kernel, init, dan boot pertama.',
        motif: 'hexagon',
        chapters: ['02', '03'],
      },
      {
        id: 'lfs-maintenance',
        title: 'Perawatan dan keamanan',
        description: 'Package tracking, shared library, hardening dasar, dan langkah setelah boot.',
        motif: 'orbit',
        chapters: ['04', '05'],
      },
    ],
  },
  {
    slug: 'system-administration',
    path: '/system-administration',
    title: 'System Administration Essentials',
    description:
      'Operasi server sehari-hari: provisioning, web server, backup, monitoring, TLS, DNS, dan runbook insiden.',
    language: 'Indonesian',
    roadmap: 3,
    units: [
      {
        id: 'sysadmin-server',
        title: 'Operasi server',
        description: 'Provisioning server, hardening awal, web server, dan reverse proxy.',
        motif: 'arch',
        chapters: ['00', '01'],
      },
      {
        id: 'sysadmin-reliability',
        title: 'Data dan keandalan',
        description: 'Database, backup yang teruji, log, metrik, dan alert.',
        motif: 'wave',
        chapters: ['02', '03'],
      },
      {
        id: 'sysadmin-security',
        title: 'Keamanan dan operasi',
        description: 'Sertifikat TLS, DNS, patching, runbook, dan penanganan insiden.',
        motif: 'diamond',
        chapters: ['04', '05'],
      },
    ],
  },
  {
    slug: 'containers-cloud',
    path: '/containers-cloud',
    title: 'Container, CI/CD, dan Cloud',
    description:
      'Container, pipeline CI/CD, dasar cloud, dan infrastructure as code untuk mengirim aplikasi dengan andal.',
    language: 'Indonesian',
    roadmap: 4,
    units: [
      {
        id: 'cloud-containers',
        title: 'Container dan jaringan',
        description: 'Docker, image, Compose, volume, dan jaringan container.',
        motif: 'hexagon',
        chapters: ['00', '01'],
      },
      {
        id: 'cloud-delivery',
        title: 'Pipeline dan cloud',
        description:
          'Pipeline CI/CD, artifact, lalu fundamental compute, storage, network, dan IAM.',
        motif: 'grid',
        chapters: ['02', '03'],
      },
      {
        id: 'cloud-iac',
        title: 'Infrastructure as Code',
        description: 'Terraform, state, modul, deploy aplikasi, dan operasi biaya.',
        motif: 'orbit',
        chapters: ['04', '05'],
      },
    ],
  },
  {
    slug: 'kubernetes-platform',
    path: '/kubernetes-platform',
    title: 'Kubernetes dan Platform Engineering',
    description:
      'Kubernetes sebagai runtime platform, GitOps, observability, golden path, dan internal developer platform.',
    language: 'Indonesian',
    roadmap: 5,
    units: [
      {
        id: 'k8s-runtime',
        title: 'Kubernetes sebagai runtime',
        description: 'Objek inti, workload, ingress, storage, dan RBAC.',
        motif: 'arch',
        chapters: ['00', '01'],
      },
      {
        id: 'k8s-delivery',
        title: 'Delivery dan observability',
        description: 'Helm, Kustomize, GitOps, metrics, logs, traces, dan alert.',
        motif: 'wave',
        chapters: ['02', '03'],
      },
      {
        id: 'platform-product',
        title: 'Platform sebagai produk',
        description: 'Golden path, service catalog, IDP, abstraksi workload, dan guardrail.',
        motif: 'orbit',
        chapters: ['04', '05'],
      },
    ],
  },
  {
    slug: 'sre',
    path: '/sre',
    title: 'SRE Essentials',
    description:
      'SLI, SLO, error budget, observability, insiden, kapasitas, dan automasi untuk layanan yang andal.',
    language: 'Indonesian',
    roadmap: 6,
    units: [
      {
        id: 'sre-reliability',
        title: 'Reliability dan observability',
        description: 'SLI, SLO, error budget, dan sinyal observability yang berguna.',
        motif: 'wave',
        chapters: ['00', '01'],
      },
      {
        id: 'sre-incidents',
        title: 'Insiden dan perubahan',
        description:
          'Incident response, on-call, postmortem, change management, dan progressive delivery.',
        motif: 'diamond',
        chapters: ['02', '03'],
      },
      {
        id: 'sre-scale',
        title: 'Kapasitas dan perbaikan',
        description: 'Capacity planning, load testing, toil, automasi, dan review berkelanjutan.',
        motif: 'orbit',
        chapters: ['04', '05'],
      },
    ],
  },
  {
    slug: 'system-design-interview',
    path: '/system-design',
    title: 'System Design Interview',
    description:
      'An Indonesian translation of System Design Interview: 31 chapters in six units, each closing with a short quiz.',
    language: 'Indonesian',
    units: [
      {
        id: 'foundations',
        title: 'Foundations',
        description:
          'Scaling from a single server to millions of users, back-of-the-envelope estimation, and the four-step interview framework.',
        motif: 'arch',
        chapters: ['00', '01', '02', '03', '04'],
      },
      {
        id: 'building-blocks',
        title: 'Building blocks',
        description:
          'Rate limiting, consistent hashing, key-value stores, distributed unique IDs, and URL shorteners.',
        motif: 'hexagon',
        chapters: ['05', '06', '07', '08', '09'],
      },
      {
        id: 'content-and-communication',
        title: 'Content and communication',
        description:
          'Web crawlers, notifications, news feeds, chat, search autocomplete, YouTube, and Google Drive.',
        motif: 'wave',
        chapters: ['10', '11', '12', '13', '14', '15', '16'],
      },
      {
        id: 'location-services',
        title: 'Location services',
        description: 'Proximity search, nearby friends, and Google Maps.',
        motif: 'diamond',
        chapters: ['17', '18', '19'],
      },
      {
        id: 'data-infrastructure',
        title: 'Data infrastructure',
        description:
          'Distributed message queues, metrics monitoring and alerting, and ad click aggregation.',
        motif: 'grid',
        chapters: ['20', '21', '22'],
      },
      {
        id: 'transactions-and-storage',
        title: 'Transactions and storage',
        description:
          'Hotel reservations, email, object storage, gaming leaderboards, payments, digital wallets, stock exchanges, and where to go next.',
        motif: 'orbit',
        chapters: ['23', '24', '25', '26', '27', '28', '29', '30'],
      },
    ],
  },
];
