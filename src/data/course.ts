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
        id: 'rhel-preface',
        title: 'Pendahuluan',
        description:
          'Pengantar seri Red Hat System Administration, orientasi lingkungan kelas, dan cara mengerjakan latihan lab.',
        motif: 'arch',
        lessons: ['000', '001', '002'],
      },
      {
        id: 'rhel-get-started',
        title: 'Memulai Red Hat Enterprise Linux',
        description:
          'Konsep dasar Linux dan RHEL 9 sebagai fondasi administrasi sistem.',
        motif: 'hexagon',
        lessons: ['003', '004', '005'],
      },
      {
        id: 'rhel-command-line',
        title: 'Mengakses Command Line',
        description:
          'Login ke command line, shell Bash, desktop terminal, dan lab akses awal.',
        motif: 'grid',
        lessons: ['006', '007', '008', '009', '010', '011', '012', '013'],
      },
      {
        id: 'rhel-files',
        title: 'Mengelola File dari Command Line',
        description:
          'Hierarki filesystem, penamaan file, operasi file, link, ekspansi shell, dan lab pengelolaan file.',
        motif: 'wave',
        lessons: ['014', '015', '016', '017', '018', '019', '020', '021', '022', '023', '024', '025'],
      },
      {
        id: 'rhel-help',
        title: 'Mendapatkan Bantuan di Red Hat Enterprise Linux',
        description:
          'Halaman manual, dokumentasi lokal, dan alur mencari bantuan pada RHEL.',
        motif: 'diamond',
        lessons: ['026', '027', '028', '029'],
      },
      {
        id: 'rhel-text-files',
        title: 'Membuat, Melihat, dan Mengedit File Teks',
        description:
          'Redirection, editor teks, variabel lingkungan, dan pengelolaan file konfigurasi teks.',
        motif: 'orbit',
        lessons: ['030', '031', '032', '033', '034', '035', '036', '037'],
      },
      {
        id: 'rhel-users',
        title: 'Mengelola User dan Grup Lokal',
        description:
          'Konsep user dan grup, akses superuser, pengelolaan akun, grup, dan password lokal.',
        motif: 'arch',
        lessons: ['038', '039', '040', '041', '042', '043', '044', '045', '046', '047', '048', '049'],
      },
      {
        id: 'rhel-permissions',
        title: 'Mengontrol Akses File',
        description:
          'Interpretasi permission, pengelolaan permission dari CLI, umask, special bits, dan ACL.',
        motif: 'hexagon',
        lessons: ['050', '051', '052', '053', '054', '055', '056', '057'],
      },
      {
        id: 'rhel-processes',
        title: 'Memantau dan Mengelola Proses Linux',
        description:
          'Siklus hidup proses, job control, sinyal, pemantauan aktivitas, dan penanganan proses bermasalah.',
        motif: 'grid',
        lessons: ['058', '059', '060', '061', '062', '063', '064', '065', '066', '067'],
      },
      {
        id: 'rhel-services',
        title: 'Mengontrol Service dan Daemon',
        description:
          'systemd, unit service, status layanan, serta start, stop, enable, dan disable service.',
        motif: 'wave',
        lessons: ['068', '069', '070', '071', '072', '073'],
      },
      {
        id: 'rhel-ssh',
        title: 'Mengonfigurasi dan Mengamankan SSH',
        description:
          'Akses jarak jauh dengan SSH, autentikasi berbasis key, konfigurasi sshd, dan hardening.',
        motif: 'diamond',
        lessons: ['074', '075', '076', '077', '078', '079', '080', '081'],
      },
      {
        id: 'rhel-networking',
        title: 'Mengelola Jaringan',
        description:
          'Konsep jaringan, validasi konfigurasi, nmcli, file keyfile NetworkManager, hostname, dan DNS.',
        motif: 'orbit',
        lessons: ['082', '083', '084', '085', '086', '087', '088', '089', '090', '091', '092', '093'],
      },
      {
        id: 'rhel-packages',
        title: 'Memasang dan Memperbarui Paket Software',
        description:
          'Registrasi sistem, investigasi paket RPM, DNF, dan pengelolaan repositori software.',
        motif: 'arch',
        lessons: ['094', '095', '096', '097', '098', '099', '100', '101', '102', '103'],
      },
      {
        id: 'rhel-filesystems',
        title: 'Mengakses Filesystem Linux',
        description:
          'Identifikasi filesystem dan perangkat, mount, fstab, serta pencarian file di sistem.',
        motif: 'hexagon',
        lessons: ['104', '105', '106', '107', '108', '109', '110', '111'],
      },
      {
        id: 'rhel-support',
        title: 'Menganalisis Server dan Mendapatkan Dukungan',
        description:
          'Analisis server jarak jauh, laporan diagnostik, dan Red Hat Insights.',
        motif: 'grid',
        lessons: ['112', '113', '114', '115', '116', '117', '118'],
      },
      {
        id: 'rhel-review-1',
        title: 'Review Komprehensif',
        description:
          'Lima lab review untuk menguji command line, file, user, permission, proses, server, jaringan, dan storage.',
        motif: 'wave',
        lessons: ['119', '120', '121', '122', '123', '124'],
      },
      {
        id: 'rhel-productivity',
        title: 'Meningkatkan Produktivitas Command Line',
        description:
          'Skrip Bash, loop dan kondisi, regular expression, serta lab produktivitas.',
        motif: 'diamond',
        lessons: ['125', '126', '127', '128', '129', '130', '131', '132'],
      },
      {
        id: 'rhel-scheduling',
        title: 'Menjadwalkan Tugas Mendatang',
        description:
          'at, cron pengguna, cron sistem, file sementara, dan kuis penjadwalan.',
        motif: 'orbit',
        lessons: ['133', '134', '135', '136', '137', '138', '139', '140', '141', '142'],
      },
      {
        id: 'rhel-logs',
        title: 'Menganalisis dan Menyimpan Log',
        description:
          'Arsitektur log, syslog, systemd journal, penyimpanan journal, dan sinkronisasi waktu.',
        motif: 'arch',
        lessons: ['143', '144', '145', '146', '147', '148', '149', '150', '151', '152', '153', '154'],
      },
      {
        id: 'rhel-archives',
        title: 'Mengarsipkan dan Mentransfer File',
        description:
          'Arsip tar, transfer file aman dengan scp dan sftp, serta sinkronisasi dengan rsync.',
        motif: 'hexagon',
        lessons: ['155', '156', '157', '158', '159', '160', '161', '162'],
      },
      {
        id: 'rhel-performance',
        title: 'Menyetel Performa Sistem',
        description:
          'Profil tuned dan penjadwalan proses untuk performa yang terukur.',
        motif: 'grid',
        lessons: ['163', '164', '165', '166', '167', '168'],
      },
      {
        id: 'rhel-selinux',
        title: 'Mengelola Keamanan SELinux',
        description:
          'Mode enforcement, context file, boolean, investigasi masalah, dan lab layanan SELinux.',
        motif: 'wave',
        lessons: ['169', '170', '171', '172', '173', '174', '175', '176', '177', '178'],
      },
      {
        id: 'rhel-storage-basic',
        title: 'Mengelola Storage Dasar',
        description:
          'Partisi, filesystem, mount persisten, dan swap space.',
        motif: 'diamond',
        lessons: ['179', '180', '181', '182', '183', '184'],
      },
      {
        id: 'rhel-storage-stack',
        title: 'Mengelola Storage Stack',
        description:
          'Logical volume, enkripsi LUKS, Stratis, VDO, dan operasi storage berlapis.',
        motif: 'orbit',
        lessons: ['185', '186', '187', '188', '189', '190'],
      },
      {
        id: 'rhel-nas',
        title: 'Mengakses Network-Attached Storage',
        description:
          'NFS server dan client, autofs, serta lab berbagi direktori jaringan.',
        motif: 'arch',
        lessons: ['191', '192', '193', '194', '195', '196'],
      },
      {
        id: 'rhel-boot',
        title: 'Mengontrol Proses Boot',
        description:
          'Target boot, reset password root, perbaikan filesystem saat boot, dan lab pemulihan.',
        motif: 'hexagon',
        lessons: ['197', '198', '199', '200', '201', '202', '203', '204'],
      },
      {
        id: 'rhel-network-security',
        title: 'Mengelola Keamanan Jaringan',
        description:
          'Firewall server dengan firewalld dan pelabelan port SELinux.',
        motif: 'grid',
        lessons: ['205', '206', '207', '208', '209', '210'],
      },
      {
        id: 'rhel-install',
        title: 'Menginstal Red Hat Enterprise Linux',
        description:
          'Instalasi RHEL, otomasi Kickstart, dan instalasi virtual machine.',
        motif: 'wave',
        lessons: ['211', '212', '213', '214', '215', '216', '217', '218'],
      },
      {
        id: 'rhel-containers',
        title: 'Menjalankan Container',
        description:
          'Konsep container, Podman, registry image, siklus hidup container, dan lab container.',
        motif: 'diamond',
        lessons: ['219', '220', '221', '222', '223', '224', '225', '226', '227', '228'],
      },
      {
        id: 'rhel-review-2',
        title: 'Review Komprehensif',
        description:
          'Review akhir RH134: boot, filesystem, storage, keamanan server, dan container.',
        motif: 'orbit',
        lessons: ['229', '230', '231', '232', '233'],
      },
    ],
  },
  {
    slug: 'linux-from-scratch',
    path: '/linux-from-scratch',
    title: 'Linux From Scratch',
    description:
      'Bangun sistem Linux dari source mengikuti buku LFS 12.4: host, toolchain, chroot, sistem dasar, boot, perawatan, dan hardening.',
    language: 'Indonesian',
    roadmap: 2,
    chapters: [
      {
        id: 'lfs-intro',
        title: 'Pengantar LFS',
        description: 'Tujuan LFS, struktur buku 12.4, dan cara membaca instruksinya.',
        motif: 'arch',
        lessons: ['00', '01'],
      },
      {
        id: 'lfs-host',
        title: 'Menyiapkan host dan partisi',
        description: 'Syarat host, tahapan build, partisi, filesystem ext4, $LFS, dan mount.',
        motif: 'hexagon',
        lessons: ['02', '03'],
      },
      {
        id: 'lfs-sources',
        title: 'Paket, patch, dan lingkungan build',
        description: 'Daftar paket, checksum, patch, user lfs, environment, SBU, dan test suite.',
        motif: 'grid',
        lessons: ['04', '05', '06'],
      },
      {
        id: 'lfs-cross-toolchain',
        title: 'Cross-toolchain',
        description:
          'Catatan teknis, Binutils dan GCC pass 1, header Linux, Glibc, dan Libstdc++.',
        motif: 'wave',
        lessons: ['07', '08', '09'],
      },
      {
        id: 'lfs-temp-tools',
        title: 'Temporary tools lintas-kompilasi',
        description: 'Mengompilasi utilitas dasar dan pass kedua Binutils serta GCC.',
        motif: 'diamond',
        lessons: ['10', '11', '12'],
      },
      {
        id: 'lfs-chroot',
        title: 'Chroot dan temporary tools tambahan',
        description:
          'Kepemilikan file, virtual filesystem, file esensial, Gettext, Perl, Python, dan backup.',
        motif: 'orbit',
        lessons: ['13', '14', '15', '16'],
      },
      {
        id: 'lfs-system-toolchain',
        title: 'Toolchain final dan library inti',
        description:
          'Manajemen paket, Glibc final, library inti, Binutils, Shadow, dan GCC final.',
        motif: 'arch',
        lessons: ['17', '18', '19'],
      },
      {
        id: 'lfs-system-userland',
        title: 'Utilitas dan layanan sistem dasar',
        description:
          'Shell, OpenSSL, Python, build tools, udev, Man-DB, filesystem, dan SysVinit.',
        motif: 'hexagon',
        lessons: ['20', '21', '22', '23', '24'],
      },
      {
        id: 'lfs-config',
        title: 'Konfigurasi sistem',
        description:
          'Bootscript, udev, jaringan, locale, input, inittab, dan pemeriksaan konfigurasi.',
        motif: 'grid',
        lessons: ['25', '26', '27'],
      },
      {
        id: 'lfs-boot',
        title: 'Kernel, bootloader, dan boot pertama',
        description: 'fstab, kernel 6.16.1, GRUB, reboot, dan langkah setelah LFS.',
        motif: 'wave',
        lessons: ['28', '29', '30'],
      },
      {
        id: 'lfs-maintenance',
        title: 'Perawatan dan pelacakan paket',
        description:
          'Mencatat file dan versi, shared library, ldconfig, upgrade, backup, dan stripping.',
        motif: 'diamond',
        lessons: ['31', '32', '33'],
      },
      {
        id: 'lfs-hardening',
        title: 'Hardening dan langkah lanjut',
        description:
          'Advisory keamanan, least privilege, jaringan, dan spesialisasi setelah LFS.',
        motif: 'orbit',
        lessons: ['34', '35', '36'],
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
    slug: 'advanced-gitops',
    path: '/advanced-gitops',
    title: 'Advanced GitOps',
    description:
      'Prinsip GitOps, Git, strategi lingkungan, ArgoCD, Helm, Kustomize, Tekton, manajemen rahasia, TCO, dan kepatuhan Zero Trust.',
    language: 'Indonesian',
    roadmap: 5,
    chapters: [
      {
        id: 'gitops-intro',
        title: 'Pengantar GitOps',
        description:
          'Definisi GitOps, sumber kebenaran tunggal, keuntungan keandalan, keamanan, dan pencegahan configuration drift.',
        motif: 'arch',
        lessons: ['000', '001', '002', '003'],
      },
      {
        id: 'gitops-git',
        title: 'Fondasi: Memahami Git',
        description:
          'Git sebagai DVCS, repository, commit, branch, pull request, kolaborasi, dan jejak audit.',
        motif: 'hexagon',
        lessons: ['004', '005', '006', '007'],
      },
      {
        id: 'gitops-ops',
        title: 'GitOps dalam Lanskap Ops',
        description:
          'Perbedaan model push dan pull, lokasi kredensial produksi, serta hubungan GitOps dengan IaC.',
        motif: 'wave',
        lessons: ['008', '009', '010', '011'],
      },
      {
        id: 'gitops-practice',
        title: 'Manajemen Aplikasi dengan GitOps',
        description:
          'Alur app-repo dan config-repo, sinkronisasi agen, serta promosi staging ke produksi lewat branch.',
        motif: 'diamond',
        lessons: ['012', '013', '014', '015'],
      },
      {
        id: 'gitops-evaluasi',
        title: 'Referensi dan penilaian',
        description: 'Tautan pendalaman dari materi Red Hat dan cakupan kuis akhir.',
        motif: 'orbit',
        lessons: ['016', '017'],
      },
      {
        id: 'gitops-git-pillars',
        title: 'Git sebagai mesin GitOps',
        description:
          'Keadaan deklaratif, immutable lewat hash commit, auditabilitas, dan penandatanganan.',
        motif: 'arch',
        lessons: ['018', '019', '020'],
      },
      {
        id: 'gitops-env-strategies',
        title: 'Strategi isolasi lingkungan',
        description:
          'Trade-off branch-per-environment, repository-per-environment, dan base-and-overlay Kustomize.',
        motif: 'hexagon',
        lessons: ['021', '022', '023', '024'],
      },
      {
        id: 'gitops-promotion',
        title: 'Siklus promosi GitOps',
        description:
          'Dari feature branch ke klaster Dev, transfer metadata ke produksi, git revert, dan trunk-based development.',
        motif: 'wave',
        lessons: ['025', '026', '027', '028'],
      },
      {
        id: 'gitops-security-triggers',
        title: 'Keamanan Git dan pemicu pipeline',
        description:
          'Signed commits GPG/SSH, proteksi branch, break glass, polling versus webhook, dan verifikasi HMAC.',
        motif: 'orbit',
        lessons: ['029', '030', '031'],
      },
      {
        id: 'argocd-foundations',
        title: 'Fondasi ArgoCD dan lanskap',
        description:
          'Loop rekonsiliasi, komponen ArgoCD, OpenShift GitOps, serta perbandingan Flux CD dan GitHub Actions.',
        motif: 'arch',
        lessons: ['032', '033', '034', '035'],
      },
      {
        id: 'argocd-implementation',
        title: 'Implementasi dengan ArgoCD',
        description:
          'Pemisahan repositori, spesifikasi Application, Sync Waves, self-heal, dan ApplicationSet multi-klaster.',
        motif: 'orbit',
        lessons: ['036', '037', '038'],
      },
      {
        id: 'argocd-decision',
        title: 'Keputusan, TCO, dan kepatuhan',
        description:
          'Perbandingan biaya operasional, model pull untuk Zero Trust, deteksi drift, dan referensi resmi.',
        motif: 'wave',
        lessons: ['039', '040', '041'],
      },
      {
        id: 'packaging-foundations',
        title: 'Pengemasan aplikasi untuk OpenShift',
        description:
          'Parameterisasi YAML, Golden Templates untuk tata kelola multi-tenan, pencegahan drift, dan rollback paket.',
        motif: 'arch',
        lessons: ['042', '043', '044'],
      },
      {
        id: 'helm-charts',
        title: 'Helm: package manager',
        description:
          'Chart.yaml, values.yaml, Go templating, riwayat rilis, sub-chart, CRD, dan lifecycle hook.',
        motif: 'hexagon',
        lessons: ['045', '046', '047'],
      },
      {
        id: 'kustomize-overlays',
        title: 'Kustomize: overlay engine',
        description:
          'Filosofi no-fork, struktur base-and-overlay, patch, serta generator ConfigMap dan Secret.',
        motif: 'wave',
        lessons: ['048', '049', '050'],
      },
      {
        id: 'packaging-strategy',
        title: 'Strategi Helm, Kustomize, dan hibrid',
        description:
          'Matriks perbandingan, kriteria pemilihan, pola Kustomize menambal Chart Helm, dan referensi.',
        motif: 'orbit',
        lessons: ['051', '052', '053'],
      },
      {
        id: 'tekton-foundations',
        title: 'Evolusi ke CI/CD cloud-native',
        description:
          'Model serverless scale-to-zero, penghapusan Plugin Hell, dan integrasi native dengan ekosistem Kubernetes.',
        motif: 'arch',
        lessons: ['054', '055', '056', '057'],
      },
      {
        id: 'tekton-architecture',
        title: 'Arsitektur dan keamanan Tekton',
        description:
          'Hierarki Step/Task/Pipeline, Parameter/Result/Workspace, kredensial berbasis domain, dan RBAC.',
        motif: 'hexagon',
        lessons: ['058', '059', '060', '061', '062'],
      },
      {
        id: 'tekton-developer',
        title: 'Pengalaman pengembang Tekton',
        description:
          'Visualisasi konsol OpenShift, Pipeline-as-Code dari direktori .tekton/, dan pustaka ClusterTask.',
        motif: 'wave',
        lessons: ['063', '064', '065'],
      },
      {
        id: 'tekton-decision',
        title: 'Matriks keputusan mesin pipeline',
        description:
          'Perbandingan Jenkins, GitHub/GitLab Actions, Argo Workflows, dan Tekton serta trade-off vendor lock-in.',
        motif: 'diamond',
        lessons: ['066', '067'],
      },
      {
        id: 'tekton-resources',
        title: 'Referensi Tekton',
        description: 'Dokumentasi resmi Tekton, RBAC Kubernetes, Tekton Hub, dan panduan migrasi.',
        motif: 'orbit',
        lessons: ['068'],
      },
      {
        id: 'secrets-gitops',
        title: 'Rahasia dalam GitOps',
        description:
          'Paradoks rahasia, risiko Base64, pemisahan nilai dari manifest, dynamic secrets, dan rotasi otomatis.',
        motif: 'arch',
        lessons: ['069', '070', '071'],
      },
      {
        id: 'vault-openshift',
        title: 'HashiCorp Vault di OpenShift',
        description:
          'Operator OLM, Raft Integrated Storage, handshake JWT ServiceAccount, VSO, dan alur VaultStaticSecret.',
        motif: 'hexagon',
        lessons: ['072', '073', '074'],
      },
      {
        id: 'secrets-alternatives',
        title: 'Alternatif dan matriks keputusan rahasia',
        description:
          'Mozilla SOPS, Bitnami Sealed Secrets, External Secrets Operator, dan pemilihan strategi sesuai kepatuhan.',
        motif: 'wave',
        lessons: ['075', '076', '077'],
      },
      {
        id: 'secrets-resources',
        title: 'Referensi manajemen rahasia',
        description: 'Panduan NIST, OWASP, Vault di OpenShift, ESO, SOPS, dan Sealed Secrets.',
        motif: 'orbit',
        lessons: ['078'],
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
