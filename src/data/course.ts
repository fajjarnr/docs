export type ChapterMotif = 'arch' | 'hexagon' | 'grid' | 'wave' | 'diamond' | 'orbit';

export type CourseChapterMeta = {
  id: string;
  title: string;
  description: string;
  motif: ChapterMotif;
  lessons: string[];
};

export type CourseMeta = {
  slug: string;
  path: string;
  title: string;
  description: string;
  language: string;
  roadmap?: number;
  chapters: CourseChapterMeta[];
};

export const courseMetas: CourseMeta[] = [
  {
    slug: 'system-administration',
    path: '/system-administration',
    title: 'System Administration dengan RHEL',
    description:
      'Administrasi server RHEL 9: command line, user, permission, service, jaringan, paket, storage, SELinux, dan container.',
    language: 'Indonesian',
    roadmap: 1,
    chapters: [
      {
        id: 'rhel-intro',
        title: 'Pendahuluan',
        description: 'Latar belakang course, peran RHEL, dan cara menyiapkan lab belajar.',
        motif: 'arch',
        lessons: ['000', '001', '002', '003', '004'],
      },
      {
        id: 'rhel-get-started',
        title: 'Memulai Red Hat Enterprise Linux',
        description: 'Arsitektur RHEL, siklus rilis, subscription, dan repositori paket.',
        motif: 'hexagon',
        lessons: ['005', '006', '007', '008', '009'],
      },
      {
        id: 'rhel-command-line',
        title: 'Mengakses Command Line',
        description:
          'Login ke RHEL, dasar shell bash, navigasi, globbing, dan variabel lingkungan.',
        motif: 'grid',
        lessons: ['010', '011', '012', '013', '014'],
      },
      {
        id: 'rhel-files',
        title: 'Mengelola File dari Command Line',
        description: 'Operasi file, link, pencarian, dan metadata dari shell.',
        motif: 'wave',
        lessons: ['015', '016', '017', '018', '019'],
      },
      {
        id: 'rhel-help',
        title: 'Mendapatkan Bantuan di Red Hat Enterprise Linux',
        description: 'Man pages, dokumentasi lokal, dan alur dukungan Red Hat.',
        motif: 'diamond',
        lessons: ['020', '021', '022', '023', '024'],
      },
      {
        id: 'rhel-text-files',
        title: 'Membuat, Melihat, dan Mengedit File Teks',
        description: 'Melihat, membuat, mengedit file teks, dan memahami redirection.',
        motif: 'orbit',
        lessons: ['025', '026', '027', '028', '029'],
      },
      {
        id: 'rhel-users',
        title: 'Mengelola User dan Grup Lokal',
        description: 'Konsep akun lokal, grup, password, dan hak akses sudo.',
        motif: 'arch',
        lessons: ['030', '031', '032', '033', '034'],
      },
      {
        id: 'rhel-permissions',
        title: 'Mengontrol Akses File',
        description: 'Permission, umask, special bits, dan ACL pada file dan direktori.',
        motif: 'hexagon',
        lessons: ['035', '036', '037', '038', '039'],
      },
      {
        id: 'rhel-processes',
        title: 'Memantau dan Mengelola Proses Linux',
        description: 'Proses, job control, sinyal, dan prioritas CPU di RHEL.',
        motif: 'grid',
        lessons: ['040', '041', '042', '043', '044'],
      },
      {
        id: 'rhel-services',
        title: 'Mengontrol Service dan Daemon',
        description: 'systemd, systemctl, unit file, dan troubleshooting service.',
        motif: 'wave',
        lessons: ['045', '046', '047', '048', '049'],
      },
      {
        id: 'rhel-ssh',
        title: 'Mengonfigurasi dan Mengamankan SSH',
        description: 'SSH key, konfigurasi sshd, dan hardening akses jarak jauh.',
        motif: 'diamond',
        lessons: ['050', '051', '052', '053', '054'],
      },
      {
        id: 'rhel-networking',
        title: 'Mengelola Jaringan',
        description: 'NetworkManager, nmcli, IP, routing, DNS, dan pemeriksaan port.',
        motif: 'orbit',
        lessons: ['055', '056', '057', '058', '059'],
      },
      {
        id: 'rhel-packages',
        title: 'Memasang dan Memperbarui Paket Software',
        description: 'DNF, RPM, repositori, dan siklus pembaruan paket.',
        motif: 'arch',
        lessons: ['060', '061', '062', '063', '064'],
      },
      {
        id: 'rhel-filesystems',
        title: 'Mengakses Filesystem Linux',
        description: 'Partisi, filesystem, mount, fstab, dan ruang disk.',
        motif: 'hexagon',
        lessons: ['065', '066', '067', '068', '069'],
      },
      {
        id: 'rhel-support',
        title: 'Menganalisis Server dan Mendapatkan Dukungan',
        description:
          'Health check cepat, triage sistematis, dan pengumpulan bukti dukungan.',
        motif: 'grid',
        lessons: ['070', '071', '072', '073', '074'],
      },
      {
        id: 'rhel-review-1',
        title: 'Review Komprehensif 1',
        description:
          'Latihan terpadu untuk command line, sistem, layanan, jaringan, paket, dan storage.',
        motif: 'wave',
        lessons: ['075', '076', '077', '078', '079'],
      },
      {
        id: 'rhel-productivity',
        title: 'Meningkatkan Produktivitas Command Line',
        description: 'Scripting bash, regex, alat teks, dan kebiasaan kerja efisien.',
        motif: 'diamond',
        lessons: ['080', '081', '082', '083', '084'],
      },
      {
        id: 'rhel-scheduling',
        title: 'Menjadwalkan Tugas Mendatang',
        description: 'Cron, at, dan systemd timer untuk tugas terjadwal.',
        motif: 'orbit',
        lessons: ['085', '086', '087', '088', '089'],
      },
      {
        id: 'rhel-logs',
        title: 'Menganalisis dan Menyimpan Log',
        description:
          'journald, rsyslog, dan rotasi log untuk audit serta troubleshooting.',
        motif: 'arch',
        lessons: ['090', '091', '092', '093', '094'],
      },
      {
        id: 'rhel-archives',
        title: 'Mengarsipkan dan Mentransfer File',
        description: 'Arsip tar, kompresi, dan transfer file aman antar server.',
        motif: 'hexagon',
        lessons: ['095', '096', '097', '098', '099'],
      },
      {
        id: 'rhel-performance',
        title: 'Menyetel Performa Sistem',
        description: 'Load, prioritas proses, tuned, batas resource, dan sysctl.',
        motif: 'grid',
        lessons: ['100', '101', '102', '103', '104'],
      },
      {
        id: 'rhel-selinux',
        title: 'Mengelola Keamanan SELinux',
        description: 'Mode, context, policy, boolean, dan troubleshooting SELinux.',
        motif: 'wave',
        lessons: ['105', '106', '107', '108', '109'],
      },
      {
        id: 'rhel-storage-basic',
        title: 'Mengelola Storage Dasar',
        description: 'Partisi, swap, LVM, XFS, dan ekspansi storage.',
        motif: 'diamond',
        lessons: ['110', '111', '112', '113', '114'],
      },
      {
        id: 'rhel-storage-stack',
        title: 'Mengelola Storage Stack',
        description: 'Enkripsi LUKS, Stratis, VDO, dan operasi storage berlapis.',
        motif: 'orbit',
        lessons: ['115', '116', '117', '118', '119'],
      },
      {
        id: 'rhel-nas',
        title: 'Mengakses Network-Attached Storage',
        description: 'NFS server dan client, Samba, dan troubleshooting storage jaringan.',
        motif: 'arch',
        lessons: ['120', '121', '122', '123', '124'],
      },
      {
        id: 'rhel-boot',
        title: 'Mengontrol Proses Boot',
        description: 'GRUB2, target systemd, alur boot, dan pemulihan akses root.',
        motif: 'hexagon',
        lessons: ['125', '126', '127', '128', '129'],
      },
      {
        id: 'rhel-network-security',
        title: 'Mengelola Keamanan Jaringan',
        description: 'firewalld, zone, rich rule, dan hardening permukaan jaringan.',
        motif: 'grid',
        lessons: ['130', '131', '132', '133', '134'],
      },
      {
        id: 'rhel-install',
        title: 'Menginstal Red Hat Enterprise Linux',
        description: 'Perencanaan instalasi, Anaconda, registrasi, dan Kickstart.',
        motif: 'wave',
        lessons: ['135', '136', '137', '138', '139'],
      },
      {
        id: 'rhel-containers',
        title: 'Menjalankan Container',
        description:
          'Podman, image, volume, jaringan, dan integrasi container dengan systemd.',
        motif: 'diamond',
        lessons: ['140', '141', '142', '143', '144'],
      },
      {
        id: 'rhel-review-2',
        title: 'Review Komprehensif 2',
        description:
          'Review akhir SELinux, storage, NFS, boot, keamanan jaringan, instalasi, dan container.',
        motif: 'orbit',
        lessons: ['145', '146', '147', '148', '149'],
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
    chapters: [
      {
        id: 'lfs-build',
        title: 'Persiapan dan toolchain',
        description:
          'Menyiapkan host, partisi, user build, dan membangun toolchain sementara di chroot.',
        motif: 'arch',
        lessons: ['00', '01'],
      },
      {
        id: 'lfs-system',
        title: 'Userland dan boot',
        description: 'Paket inti, filesystem hierarchy, kompilasi kernel, init, dan boot pertama.',
        motif: 'hexagon',
        lessons: ['02', '03'],
      },
      {
        id: 'lfs-maintenance',
        title: 'Perawatan dan keamanan',
        description: 'Package tracking, shared library, hardening dasar, dan langkah setelah boot.',
        motif: 'orbit',
        lessons: ['04', '05'],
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
    roadmap: 3,
    chapters: [
      {
        id: 'cloud-containers',
        title: 'Container dan jaringan',
        description: 'Docker, image, Compose, volume, dan jaringan container.',
        motif: 'hexagon',
        lessons: ['00', '01'],
      },
      {
        id: 'cloud-delivery',
        title: 'Pipeline dan cloud',
        description:
          'Pipeline CI/CD, artifact, lalu fundamental compute, storage, network, dan IAM.',
        motif: 'grid',
        lessons: ['02', '03'],
      },
      {
        id: 'cloud-iac',
        title: 'Infrastructure as Code',
        description: 'Terraform, state, modul, deploy aplikasi, dan operasi biaya.',
        motif: 'orbit',
        lessons: ['04', '05'],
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
    roadmap: 4,
    chapters: [
      {
        id: 'k8s-runtime',
        title: 'Kubernetes sebagai runtime',
        description: 'Objek inti, workload, ingress, storage, dan RBAC.',
        motif: 'arch',
        lessons: ['00', '01'],
      },
      {
        id: 'k8s-delivery',
        title: 'Delivery dan observability',
        description: 'Helm, Kustomize, GitOps, metrics, logs, traces, dan alert.',
        motif: 'wave',
        lessons: ['02', '03'],
      },
      {
        id: 'platform-product',
        title: 'Platform sebagai produk',
        description: 'Golden path, service catalog, IDP, abstraksi workload, dan guardrail.',
        motif: 'orbit',
        lessons: ['04', '05'],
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
    roadmap: 5,
    chapters: [
      {
        id: 'sre-reliability',
        title: 'Reliability dan observability',
        description: 'SLI, SLO, error budget, dan sinyal observability yang berguna.',
        motif: 'wave',
        lessons: ['00', '01'],
      },
      {
        id: 'sre-incidents',
        title: 'Insiden dan perubahan',
        description:
          'Incident response, on-call, postmortem, change management, dan progressive delivery.',
        motif: 'diamond',
        lessons: ['02', '03'],
      },
      {
        id: 'sre-scale',
        title: 'Kapasitas dan perbaikan',
        description: 'Capacity planning, load testing, toil, automasi, dan review berkelanjutan.',
        motif: 'orbit',
        lessons: ['04', '05'],
      },
    ],
  },
  {
    slug: 'system-design-interview',
    path: '/system-design',
    title: 'System Design Interview',
    description:
      'An Indonesian translation of System Design Interview: 31 lessons in six chapters, each closing with a short quiz.',
    language: 'Indonesian',
    chapters: [
      {
        id: 'foundations',
        title: 'Foundations',
        description:
          'Scaling from a single server to millions of users, back-of-the-envelope estimation, and the four-step interview framework.',
        motif: 'arch',
        lessons: ['00', '01', '02', '03', '04'],
      },
      {
        id: 'building-blocks',
        title: 'Building blocks',
        description:
          'Rate limiting, consistent hashing, key-value stores, distributed unique IDs, and URL shorteners.',
        motif: 'hexagon',
        lessons: ['05', '06', '07', '08', '09'],
      },
      {
        id: 'content-and-communication',
        title: 'Content and communication',
        description:
          'Web crawlers, notifications, news feeds, chat, search autocomplete, YouTube, and Google Drive.',
        motif: 'wave',
        lessons: ['10', '11', '12', '13', '14', '15', '16'],
      },
      {
        id: 'location-services',
        title: 'Location services',
        description: 'Proximity search, nearby friends, and Google Maps.',
        motif: 'diamond',
        lessons: ['17', '18', '19'],
      },
      {
        id: 'data-infrastructure',
        title: 'Data infrastructure',
        description:
          'Distributed message queues, metrics monitoring and alerting, and ad click aggregation.',
        motif: 'grid',
        lessons: ['20', '21', '22'],
      },
      {
        id: 'transactions-and-storage',
        title: 'Transactions and storage',
        description:
          'Hotel reservations, email, object storage, gaming leaderboards, payments, digital wallets, stock exchanges, and where to go next.',
        motif: 'orbit',
        lessons: ['23', '24', '25', '26', '27', '28', '29', '30'],
      },
    ],
  },
];
