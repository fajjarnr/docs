import type { ChapterQuiz } from './types';

export const advancedGitopsQuizzes: Record<string, ChapterQuiz> = {
  'gitops-intro': {
    chapterId: 'gitops-intro',
    title: 'Kuis: Pengantar GitOps',
    questions: [
      {
        id: 'gitops-intro-q1',
        prompt: 'Apa yang menjadi "sumber kebenaran tunggal" dalam alur kerja GitOps?',
        options: [
          'Pipeline Jenkins',
          'Dokumen wiki',
          'Repositori Git',
          'Keadaan klaster yang sedang berjalan',
        ],
        answer: 2,
        explanation:
          'Repositori Git menyimpan keadaan sistem yang diinginkan. Agen otomatis menyelaraskan lingkungan nyata ke keadaan di repositori itu.',
        lesson: '002-mengapa-gitops',
      },
      {
        id: 'gitops-intro-q2',
        prompt: 'Manakah manfaat utama penerapan GitOps?',
        options: [
          'Menghilangkan kebutuhan pengembang menulis kode',
          'Menyederhanakan rollback ke keadaan stabil sebelumnya',
          'Mewajibkan akses kubectl terus-menerus bagi pengembang',
          'Hanya bekerja untuk aplikasi web',
        ],
        answer: 1,
        explanation:
          'Karena seluruh keadaan sistem berversi di Git, kembali ke versi stabil sebelumnya dapat dilakukan dengan git revert, sehingga MTTR turun.',
        lesson: '002-mengapa-gitops',
      },
      {
        id: 'gitops-intro-q3',
        prompt: 'Bagaimana GitOps membantu mencegah configuration drift?',
        options: [
          'Dengan mengunci klaster agar tidak ada perubahan sama sekali',
          'Dengan memindai virus secara berkala',
          'Dengan mengirim email peringatan untuk setiap perubahan',
          'Dengan memakai agen otomatis agar keadaan live cocok dengan keadaan di Git',
        ],
        answer: 3,
        explanation:
          'Agen penyelarasan terus membandingkan keadaan nyata dengan manifest di Git dan memperbaiki penyimpangan yang muncul akibat perubahan manual.',
        lesson: '002-mengapa-gitops',
      },
      {
        id: 'gitops-intro-q4',
        prompt:
          'Prinsip paling mendasar yang menjadikan repositori Git sebagai "sumber kebenaran tunggal" adalah?',
        options: [
          'Keadaan klaster yang sedang berjalan',
          'Halaman wiki manajemen proyek',
          'Repositori Git yang berisi konfigurasi deklaratif',
          'Registry image kontainer',
        ],
        answer: 2,
        explanation:
          'Konfigurasi deklaratif di Git adalah acuan satu-satunya untuk keadaan yang diinginkan, bukan keadaan klaster atau registry artefak.',
        lesson: '001-selamat-datang-di-dunia-gitops',
      },
      {
        id: 'gitops-intro-q5',
        prompt: 'Manfaat utama GitOps bagi keandalan sistem adalah kemampuan untuk...',
        options: [
          'menskalakan aplikasi otomatis berdasarkan trafik',
          'melakukan rollback cepat dan andal dengan mengembalikan commit Git',
          'menulis kode dalam bahasa pemrograman apa pun',
          'mencegah semua kerentanan keamanan secara otomatis',
        ],
        answer: 1,
        explanation:
          'Rollback menjadi operasi Git biasa karena versi konfigurasi sebelumnya masih tersimpan sebagai commit.',
        lesson: '002-mengapa-gitops',
      },
    ],
  },
  'gitops-git': {
    chapterId: 'gitops-git',
    title: 'Kuis: Fondasi Git',
    questions: [
      {
        id: 'gitops-git-q1',
        prompt: 'Apa kepanjangan DVCS?',
        options: [
          'Data Version Control System',
          'Distributed Version Control System',
          'Developer Versioning and Collaboration Standard',
          'Direct Versioning Commit System',
        ],
        answer: 1,
        explanation:
          'DVCS berarti Distributed Version Control System. Setiap pengguna menyimpan salinan lengkap riwayat proyek secara lokal.',
        lesson: '005-apa-itu-git',
      },
      {
        id: 'gitops-git-q2',
        prompt:
          'Mekanisme utama untuk tinjauan rekan dan kolaborasi sebelum menggabungkan kode di Git adalah?',
        options: [
          'Rantai email',
          'Commit langsung ke branch main',
          'Pull Request (atau Merge Request)',
          'Kesepakatan lisan',
        ],
        answer: 2,
        explanation:
          'Pull Request menjadi usulan resmi yang membuka ruang tinjauan dan diskusi sebelum perubahan digabung.',
        lesson: '005-apa-itu-git',
      },
      {
        id: 'gitops-git-q3',
        prompt: 'Pernyataan mana yang benar tentang Git?',
        options: [
          'Setiap pengguna memiliki salinan penuh riwayat proyek',
          'Git memerlukan koneksi jaringan terus-menerus untuk membuat commit',
          'Commit dapat diubah diam-diam tanpa meninggalkan jejak',
          'Setiap repository hanya boleh memiliki satu branch',
        ],
        answer: 0,
        explanation:
          'Model terdistribusi memberi setiap kolaborator salinan penuh riwayat, mendukung kerja offline, branch paralel, dan jejak perubahan yang dapat diaudit.',
        lesson: '006-manfaat-git',
      },
      {
        id: 'gitops-git-q4',
        prompt: 'Git paling tepat digambarkan sebagai...',
        options: [
          'Server Continuous Integration',
          'Sistem kontrol versi terpusat',
          'Sistem kontrol versi terdistribusi (DVCS)',
          'Layanan penyimpanan berkas berbasis cloud',
        ],
        answer: 2,
        explanation:
          'Git adalah DVCS: riwayat proyek tersedia penuh di tiap mesin lokal, bukan hanya di satu server pusat.',
        lesson: '005-apa-itu-git',
      },
      {
        id: 'gitops-git-q5',
        prompt: 'Apa tujuan utama Pull Request (PR) dalam alur kerja Git?',
        options: [
          'Mengunduh salinan repository',
          'Mengusulkan perubahan dan memungkinkan tinjauan rekan sebelum penggabungan',
          'Menghapus branch setelah pekerjaan selesai',
          'Memaksa deploy langsung ke produksi',
        ],
        answer: 1,
        explanation:
          'PR mengajukan perubahan untuk ditinjau dan didiskusikan sebelum digabung ke branch target.',
        lesson: '006-manfaat-git',
      },
    ],
  },
  'gitops-ops': {
    chapterId: 'gitops-ops',
    title: 'Kuis: GitOps dalam Lanskap Ops',
    questions: [
      {
        id: 'gitops-ops-q1',
        prompt:
          'Pada model CI/CD tradisional, di mana kredensial lingkungan produksi biasanya disimpan?',
        options: [
          'Di repositori Git',
          'Di dalam klaster Kubernetes',
          'Di server CI/CD, misalnya Jenkins',
          'Di laptop pengembang',
        ],
        answer: 2,
        explanation:
          'Model push memerlukan server CI memiliki kredensial administratif produksi agar bisa mengirim perubahan ke klaster.',
        lesson: '009-gitops-vs-cicd-tradisional',
      },
      {
        id: 'gitops-ops-q2',
        prompt: 'Model GitOps digambarkan sebagai...',
        options: ['Push-based', 'Pull-based', 'Manual-based', 'Email-based'],
        answer: 1,
        explanation:
          'Agen di dalam klaster menarik perubahan dari Git, sehingga kredensial produksi tidak perlu keluar dari klaster.',
        lesson: '009-gitops-vs-cicd-tradisional',
      },
      {
        id: 'gitops-ops-q3',
        prompt: 'Pernyataan yang paling tepat menggambarkan hubungan GitOps dan IaC adalah?',
        options: [
          'Keduanya adalah dua konsep yang tidak berkaitan',
          'GitOps menggantikan IaC',
          'GitOps adalah metode spesifik penerapan IaC dengan prinsip tambahan',
          'IaC adalah alat, sedangkan GitOps adalah bahasa pemrograman',
        ],
        answer: 2,
        explanation:
          'IaC menentukan apa yang didefinisikan sebagai kode; GitOps menentukan bagaimana kode itu disimpan di Git dan diselaraskan terus-menerus.',
        lesson: '010-gitops-dan-iac',
      },
      {
        id: 'gitops-ops-q4',
        prompt:
          'Perbedaan kunci antara pipeline CI/CD tradisional dan GitOps adalah GitOps memakai...',
        options: [
          'Model push yang mengirim perubahan dari server CI ke klaster',
          'Model pull yang memakai agen di dalam klaster untuk menarik perubahan dari Git',
          'Model yang mewajibkan pengembang menerapkan setiap perubahan secara manual',
          'Model yang tidak mengizinkan pengujian otomatis',
        ],
        answer: 1,
        explanation:
          'Agen in-cluster melakukan penyelarasan berkelanjutan terhadap repositori Git, berbeda dengan pipeline push yang hanya mengetahui deploy terakhirnya.',
        lesson: '009-gitops-vs-cicd-tradisional',
      },
      {
        id: 'gitops-ops-q5',
        prompt: 'Bagaimana GitOps membangun di atas prinsip Infrastructure as Code (IaC)?',
        options: [
          'Dengan menggantikan IaC menggunakan seperangkat alat baru',
          'Dengan menjadi kurang aman tetapi lebih cepat daripada IaC',
          'Dengan mewajibkan Git sebagai sumber kebenaran dan menambahkan loop penyelarasan berkelanjutan',
          'Dengan hanya fokus pada kode aplikasi, bukan infrastruktur',
        ],
        answer: 2,
        explanation:
          'Dua tambahan GitOps di atas IaC adalah Git sebagai sumber kebenaran tunggal dan agen yang terus memperbaiki selisih keadaan sistem.',
        lesson: '010-gitops-dan-iac',
      },
    ],
  },
  'gitops-practice': {
    chapterId: 'gitops-practice',
    title: 'Kuis: Manajemen Aplikasi dengan GitOps',
    questions: [
      {
        id: 'gitops-practice-q1',
        prompt: 'Dalam contoh alur kerja, apa pemicu akhir deploy ke produksi?',
        options: [
          'Mengunggah image kontainer baru ke registry',
          'Pengembang menjalankan kubectl apply',
          'Menggabungkan pull request di repositori konfigurasi',
          'Menjalankan job Jenkins',
        ],
        answer: 2,
        explanation:
          'Merge PR di config-repo adalah persetujuan eksplisit yang memicu agen GitOps menyelaraskan klaster produksi.',
        lesson: '013-alur-kerja-gitops',
      },
      {
        id: 'gitops-practice-q2',
        prompt: 'Apa peran agen GitOps, misalnya Argo CD?',
        options: [
          'Membangun image kontainer',
          'Menjalankan unit test kode aplikasi',
          'Memantau repositori konfigurasi Git dan menyelaraskan keadaan klaster',
          'Mengelola izin pengguna di Git',
        ],
        answer: 2,
        explanation:
          'Agen memantau repositori konfigurasi, mendeteksi selisih dengan klaster, lalu menerapkan manifest yang dideklarasikan.',
        lesson: '013-alur-kerja-gitops',
      },
      {
        id: 'gitops-practice-q3',
        prompt: 'Pola "Environment-per-Branch" memakai branch Git berbeda untuk merepresentasikan apa?',
        options: [
          'Fitur berbeda yang sedang dikembangkan',
          'Pengembang berbeda dalam tim',
          'Lingkungan deploy berbeda seperti staging dan produksi',
          'Versi berbeda dari kode aplikasi',
        ],
        answer: 2,
        explanation:
          'Branch staging dan main di config-repo memetakan keadaan yang diinginkan untuk klaster staging dan produksi.',
        lesson: '014-mengelola-lingkungan-dengan-branch',
      },
      {
        id: 'gitops-practice-q4',
        prompt: 'Dalam alur kerja GitOps, perubahan mana yang langsung memicu deploy otomatis ke klaster Kubernetes?',
        options: [
          'Pengembang mendorong kode aplikasi ke app-repo',
          'Server CI berhasil membangun image kontainer baru',
          'Menggabungkan perubahan pada manifest deklaratif di config-repo',
          'Pengembang menjalankan kubectl apply dari laptop',
        ],
        answer: 2,
        explanation:
          'Agen memantau config-repo. Build image saja belum mengubah keadaan klaster sampai tag image di manifest digabung.',
        lesson: '013-alur-kerja-gitops',
      },
      {
        id: 'gitops-practice-q5',
        prompt: 'Pola umum untuk mengelola staging dan produksi dalam GitOps adalah...',
        options: [
          'Memakai dua penyedia hosting Git yang terpisah',
          'Menaruh konfigurasi staging dan produksi dalam satu berkas',
          'Memetakan tiap lingkungan ke branch berbeda di repositori konfigurasi',
          'Memberi setiap pengembang akses administratif ke kedua lingkungan',
        ],
        answer: 2,
        explanation:
          'Environment-per-Branch memisahkan keadaan tiap lingkungan sekaligus memakai pull request staging ke main sebagai jalur promosi.',
        lesson: '014-mengelola-lingkungan-dengan-branch',
      },
    ],
  },
  'gitops-git-pillars': {
    chapterId: 'gitops-git-pillars',
    title: 'Kuis: Git sebagai Mesin GitOps',
    questions: [
      {
        id: 'rog-pillars-q1',
        prompt: 'Pernyataan mana yang paling tepat menggambarkan sifat deklaratif GitOps?',
        options: [
          'Menentukan urutan perintah kubectl yang harus dijalankan berurutan',
          'Mendeskripsikan keadaan akhir sistem yang diinginkan dalam berkas berversi',
          'Mengizinkan pengembang menimpa pengaturan klaster secara manual saat darurat',
          'Mewajibkan skrip imperatif seperti Bash atau Python untuk deploy aplikasi',
        ],
        answer: 1,
        explanation:
          'GitOps mendefinisikan "apa" keadaan akhir sistem, bukan "bagaimana" langkah-langkah yang harus dijalankan.',
        lesson: '019-git-sebagai-mesin-gitops',
      },
      {
        id: 'rog-pillars-q2',
        prompt: 'Bagaimana mekanisme hash SHA pada Git memberi sifat immutable bagi infrastruktur?',
        options: [
          'Mencegah siapa pun menghapus berkas dari repositori',
          'Memastikan perubahan satu karakter saja menghasilkan Commit ID yang seluruhnya berbeda, sehingga membentuk rekaman yang dapat dilacak',
          'Mengenkripsi otomatis semua berkas YAML agar tidak diubah pihak tak berwenang',
          'Mengunci Kubernetes API agar tidak ada perubahan tanpa kata sandi',
        ],
        answer: 1,
        explanation:
          'Hash commit dihitung dari isinya. Setiap keadaan unik mendapat identitas unik, sehingga riwayat tidak dapat diubah diam-diam.',
        lesson: '019-git-sebagai-mesin-gitops',
      },
    ],
  },
  'gitops-env-strategies': {
    chapterId: 'gitops-env-strategies',
    title: 'Kuis: Strategi Isolasi Lingkungan',
    questions: [
      {
        id: 'rog-env-q1',
        prompt:
          'Pada strategi Directory-per-Environment dengan Kustomize, apa fungsi direktori /base?',
        options: [
          'Menyimpan secret dan kunci API khusus produksi',
          'Berisi template manifest bersama yang dipakai semua lingkungan, seperti Dev, Test, dan Prod',
          'Menjadi folder sementara bagi pengontrol GitOps untuk cache',
          'Menjadi cadangan bila direktori /overlays terhapus tidak sengaja',
        ],
        answer: 1,
        explanation:
          'Folder /base memegang konfigurasi bersama mengikuti prinsip DRY, sedangkan /overlays hanya berisi patch yang berbeda antar lingkungan.',
        lesson: '023-strategi-directory-per-environment',
      },
      {
        id: 'rog-env-q2',
        prompt:
          'Mengapa strategi Branch-per-Environment dengan branch prod permanen sering tidak disarankan pada GitOps lanjutan?',
        options: [
          'Git tidak mendukung lebih dari dua branch per repositori',
          'Pull request menjadi tidak mungkin dipakai untuk tinjauan kode',
          'Branch lingkungan yang berumur panjang sering menyimpang dan memicu configuration drift serta merge berisiko tinggi',
          'Pengembang wajib memiliki akses administratif ke klaster Kubernetes',
        ],
        answer: 2,
        explanation:
          'Branch dev dan prod yang hidup lama sulit disinkronkan. Perbedaan yang menumpuk membuat penggabungan berisiko tinggi atau "merge hell".',
        lesson: '023-strategi-directory-per-environment',
      },
    ],
  },
  'gitops-promotion': {
    chapterId: 'gitops-promotion',
    title: 'Kuis: Siklus Promosi GitOps',
    questions: [
      {
        id: 'rog-promotion-q1',
        prompt: 'Pada alur Trunk-Based GitOps, bagaimana versi baru dipromosikan dari Staging ke Production?',
        options: [
          'Dengan menggabungkan branch staging ke branch production',
          'Dengan memperbarui tag image atau nilai konfigurasi di direktori /prod pada branch main',
          'Dengan menjalankan docker push manual ke registry produksi',
          'Dengan memberi tag v2.0 pada repositori yang memicu penimpaan global',
        ],
        answer: 1,
        explanation:
          'Promosi berbasis direktori adalah perubahan metadata pada jalur /prod di branch main, bukan penggabungan antar branch lingkungan.',
        lesson: '026-promosi-ke-test-dan-produksi',
      },
      {
        id: 'rog-promotion-q2',
        prompt: 'Apa keuntungan utama memakai git revert untuk rollback produksi?',
        options: [
          'Commit yang keliru dihapus dari riwayat Git sehingga tidak terlihat lagi',
          'Klaster boleh tetap offline saat pengembang memperbaiki bug',
          'Membuat commit baru yang bergerak maju untuk memulihkan keadaan sebelumnya, sehingga jejak audit perbaikan tetap utuh',
          'Merupakan satu-satunya perintah Git yang dikenali Kubernetes API untuk rollback',
        ],
        answer: 2,
        explanation:
          'git revert menambahkan commit pembalik tanpa menulis ulang riwayat, sehingga pemulihan tetap dapat diaudit.',
        lesson: '026-promosi-ke-test-dan-produksi',
      },
    ],
  },
  'gitops-security-triggers': {
    chapterId: 'gitops-security-triggers',
    title: 'Kuis: Keamanan Git dan Pemicu Pipeline',
    questions: [
      {
        id: 'rog-security-q1',
        prompt: 'Apa manfaat keamanan utama mewajibkan Signed Commits dalam pipeline GitOps?',
        options: [
          'Mempercepat proses reconciliasi antara Git dan Kubernetes',
          'Memastikan kode sudah dipindai oleh pemindaian kerentanan open source',
          'Memberi bukti kriptografis atas identitas penulis, sehingga mencegah pemalsuan identitas meski akun Git dikompromikan',
          'Mengompresi berkas YAML otomatis untuk mengurangi latensi jaringan',
        ],
        answer: 2,
        explanation:
          'Tanda tangan GPG atau SSH memberi bukti kriptografis siapa yang membuat commit, sehingga perubahan bayangan dapat ditolak.',
        lesson: '029-keamanan-git-rantai-penjagaan',
      },
      {
        id: 'rog-security-q2',
        prompt: 'Mengapa tim teknis memilih webhook alih-alih polling untuk alur GitOps berkecepatan tinggi?',
        options: [
          'Webhook bekerja lebih baik pada klaster air-gapped atau offline',
          'Webhook memberi pembaruan hampir instan ke klaster dan secara signifikan mengurangi beban API pada server Git',
          'Polling tidak aman dan tidak mendukung HTTPS',
          'Webhook menggantikan kebutuhan akan pengontrol Kubernetes',
        ],
        answer: 1,
        explanation:
          'Webhook bersifat event-driven, sehingga latensi turun dari menit menjadi milidetik dan beban polling pada server Git hilang.',
        lesson: '030-hook-dan-trigger-pipeline',
      },
    ],
  },
  'argocd-foundations': {
    chapterId: 'argocd-foundations',
    title: 'Kuis: ArgoCD dan Lanskap GitOps',
    questions: [
      {
        id: 'aa-foundations-q1',
        prompt: 'Komponen ArgoCD mana yang meng-clone repositori Git dan menghasilkan manifest Kubernetes akhir, misalnya menjalankan helm template?',
        options: ['API Server', 'Application Controller', 'Repository Server', 'Dex'],
        answer: 2,
        explanation:
          'argocd-repo-server mengambil isi Git, menyimpan cache, dan merender Helm atau Kustomize menjadi YAML.',
        lesson: '033-apa-itu-argocd',
      },
      {
        id: 'aa-foundations-q2',
        prompt: 'Apa yang terjadi saat ArgoCD mendeteksi drift antara keadaan klaster dan Git?',
        options: [
          'ArgoCD menghapus klaster secara otomatis untuk keselamatan',
          'Status aplikasi menjadi OutOfSync karena keadaan aktual berbeda dari Git',
          'ArgoCD memblokir semua akses pengembang ke repositori Git',
          'ArgoCD mengubah chart Helm menjadi image Docker',
        ],
        answer: 1,
        explanation:
          'Perbedaan antara keadaan aktual dan sumber kebenaran ditandai OutOfSync, lalu diselaraskan sesuai kebijakan sync.',
        lesson: '033-apa-itu-argocd',
      },
      {
        id: 'aa-foundations-q3',
        prompt: 'Bagaimana OpenShift GitOps biasanya dilisensikan bagi pelanggan OpenShift Container Platform?',
        options: [
          'Memerlukan lisensi add-on per node',
          'Termasuk tanpa biaya tambahan sebagai bagian dari langganan OpenShift',
          'Hanya tersedia sebagai penawaran SaaS terpisah dari Red Hat',
          'Merupakan alat komunitas tanpa dukungan resmi',
        ],
        answer: 1,
        explanation:
          'OpenShift GitOps sudah termasuk dalam langganan OpenShift dengan dukungan dan patch dari Red Hat.',
        lesson: '034-openshift-gitops',
      },
      {
        id: 'aa-foundations-q4',
        prompt: 'Komponen apa yang mengelola instalasi, pembaruan, dan konfigurasi ArgoCD di klaster OpenShift?',
        options: [
          'Jenkins Plugin',
          'Red Hat OpenShift GitOps Operator',
          'Kernel Linux',
          'GitHub Action runner',
        ],
        answer: 1,
        explanation:
          'Operator mengelola siklus hidup ArgoCD termasuk patch CVE dan integrasi dengan konsol OpenShift.',
        lesson: '034-openshift-gitops',
      },
      {
        id: 'aa-foundations-q5',
        prompt: 'Apa perbedaan arsitektur utama antara ArgoCD dan Flux CD?',
        options: [
          'ArgoCD berbasis pull sementara Flux sepenuhnya berbasis push',
          'ArgoCD menyediakan Web UI interaktif yang kaya sementara Flux adalah Toolkit modular yang mengutamakan CLI',
          'ArgoCD hanya bekerja dengan GitHub sementara Flux hanya dengan GitLab',
          'Flux termasuk dalam OpenShift sementara ArgoCD tidak',
        ],
        answer: 1,
        explanation:
          'Keduanya memakai model pull. Pembedanya adalah ArgoCD mengutamakan dashboard visual, sedangkan Flux modular dan CLI-first.',
        lesson: '035-lanskap-kompetitif',
      },
      {
        id: 'aa-foundations-q6',
        prompt: 'Mengapa GitHub Actions tidak dianggap alat GitOps sejati seperti ArgoCD?',
        options: [
          'GitHub Actions tidak dapat menjalankan skrip shell',
          'GitHub Actions adalah alat CI berbasis push yang tidak memiliki deteksi drift dan rekonsiliasi kontinu',
          'GitHub Actions hanya tersedia untuk instalasi private cloud',
          'GitHub Actions tidak mendukung berkas YAML',
        ],
        answer: 1,
        explanation:
          'Setelah job push selesai, GitHub Actions tidak terus membandingkan keadaan klaster dengan Git.',
        lesson: '035-lanskap-kompetitif',
      },
    ],
  },
  'argocd-implementation': {
    chapterId: 'argocd-implementation',
    title: 'Kuis: Implementasi dengan ArgoCD',
    questions: [
      {
        id: 'aa-implementation-q1',
        prompt: 'Dalam alur GitOps produksi, mengapa kode sumber aplikasi sebaiknya dipisahkan dari konfigurasi lingkungan?',
        options: [
          'Agar riwayat Git lebih sulit dibaca untuk kepentingan keamanan',
          'Untuk mencegah loop CI dan memungkinkan kontrol akses ketat atas manifest produksi',
          'Karena Kubernetes tidak dapat membaca repositori yang berisi kode Java atau Python',
          'Agar Web UI ArgoCD memuat lebih cepat',
        ],
        answer: 1,
        explanation:
          'Pemisahan mencegah pipeline CI memicu dirinya sendiri sekaligus membatasi siapa yang boleh mengubah manifest produksi.',
        lesson: '036-strategi-repositori',
      },
      {
        id: 'aa-implementation-q2',
        prompt: 'Ke repositori mana resource Application ArgoCD terutama menunjuk?',
        options: [
          'Application Source Code Repo',
          'Docker Registry',
          'Environment Configuration Repo',
          'Mesin lokal lead arsitek',
        ],
        answer: 2,
        explanation:
          'Application menunjukkan jalur manifest di GitOps Config Repo yang menggambarkan keadaan lingkungan.',
        lesson: '036-strategi-repositori',
      },
      {
        id: 'aa-implementation-q3',
        prompt: 'Parameter mana dalam spesifikasi Application yang membuat perubahan manual di klaster, misalnya oc edit, otomatis dikembalikan?',
        options: ['prune: true', 'selfHeal: true', 'CreateNamespace=true', 'targetRevision: HEAD'],
        answer: 1,
        explanation:
          'selfHeal: true mengembalikan keadaan aktual ke versi Git saat terjadi pergeseran atau hotfix manual.',
        lesson: '037-resource-application',
      },
      {
        id: 'aa-implementation-q4',
        prompt: 'Apa tujuan Sync Waves dalam deployment ArgoCD?',
        options: [
          'Mengenkripsi komunikasi antara Git dan klaster',
          'Menentukan urutan penerapan sumber daya, misalnya database sebelum aplikasi',
          'Mengizinkan beberapa pengembang meng-commit berkas yang sama secara bersamaan',
          'Menskalakan Pod ke beberapa penyedia cloud',
        ],
        answer: 1,
        explanation:
          'Sumber daya diterapkan berdasarkan anotasi wave dari bilangan terendah ke tertinggi untuk menjaga urutan operasi.',
        lesson: '037-resource-application',
      },
      {
        id: 'aa-implementation-q5',
        prompt: 'Generator ApplicationSet mana yang dipakai untuk men-deploy aplikasi ke setiap klaster yang sudah terdaftar di ArgoCD?',
        options: ['List Generator', 'Cluster Generator', 'SSH Generator', 'Manual Generator'],
        answer: 1,
        explanation:
          'Cluster Generator menemukan klaster terdaftar berdasarkan selector label dan menyuntikkan nama serta server ke template.',
        lesson: '038-applicationset',
      },
      {
        id: 'aa-implementation-q6',
        prompt: 'Apa manfaat utama Matrix Generator?',
        options: [
          'Menggabungkan dua metode penemuan target, misalnya setiap aplikasi di Git untuk setiap klaster dalam armada',
          'Mengonversi YAML menjadi JSON agar pemrosesan lebih cepat',
          'Membuat matriks visual dari semua commit pengembang',
          'Menjalankan ArgoCD pada server Windows',
        ],
        answer: 0,
        explanation:
          'Matrix Generator mengalikan hasil dua generator sehingga satu template dapat menjangkau kombinasi aplikasi dan klaster.',
        lesson: '038-applicationset',
      },
    ],
  },
  'argocd-decision': {
    chapterId: 'argocd-decision',
    title: 'Kuis: TCO, Keputusan, dan Kepatuhan',
    questions: [
      {
        id: 'aa-decision-q1',
        prompt: 'Dari sudut pandang TCO, mengapa OpenShift GitOps sering lebih disukai dibanding ArgoCD versi komunitas?',
        options: [
          'Warna antarmukanya lebih beragam',
          'Red Hat menangani pemeliharaan, patch keamanan, dan pengujian integrasi sehingga beban tenaga operasional turun',
          'Konsumsi CPU-nya 90% lebih rendah dari versi komunitas',
          'Menghilangkan kebutuhan akan repositori Git',
        ],
        answer: 1,
        explanation:
          'Biaya terbesar GitOps adalah tenaga pemeliharaan, dan Operator OpenShift memindahkan beban itu ke Red Hat.',
        lesson: '039-tco-dan-strategi',
      },
      {
        id: 'aa-decision-q2',
        prompt: 'Alat mana yang umumnya menjadi pilihan terbaik untuk organisasi yang membutuhkan visibilitas tinggi dan layanan mandiri pengembang?',
        options: ['Flux CD', 'ArgoCD / OpenShift GitOps', 'Jenkins standar', 'FTP Uploads'],
        answer: 1,
        explanation:
          'Dashboard Web UI ArgoCD memberi pengembang visibilitas status aplikasi dan sinkronisasi tanpa harus memakai CLI.',
        lesson: '039-tco-dan-strategi',
      },
      {
        id: 'aa-decision-q3',
        prompt: 'Bagaimana model pull yang dipakai ArgoCD meningkatkan keamanan dibanding model push seperti Jenkins atau GitHub Actions?',
        options: [
          'Membuat jaringan lebih cepat',
          'Menghindari penyimpanan kredensial cluster-admin berhak tinggi di sistem CI eksternal pihak ketiga',
          'Mencegah pengembang melihat kode sumber',
          'Mengenkripsi otomatis semua image Docker',
        ],
        answer: 1,
        explanation:
          'Kredensial tetap di dalam klaster, sehingga kompromi pada sistem CI tidak langsung membuka akses produksi.',
        lesson: '040-kepatuhan-dan-keamanan',
      },
      {
        id: 'aa-decision-q4',
        prompt: 'Mengapa GitOps dianggap sebagai mesin kepatuhan untuk audit seperti SOC2?',
        options: [
          'Mewajibkan pemeriksaan latar belakang bagi setiap pengembang',
          'Menyediakan jejak audit berversi dan immutable atas setiap perubahan keadaan produksi',
          'Mengirim email ke auditor setiap kali Pod restart',
          'Menggantikan kebutuhan aturan firewall',
        ],
        answer: 1,
        explanation:
          'Riwayat commit memberi bukti siapa mengubah apa dan kapan, sekaligus memastikan produksi cocok dengan versi yang disetujui.',
        lesson: '040-kepatuhan-dan-keamanan',
      },
    ],
  },
};
