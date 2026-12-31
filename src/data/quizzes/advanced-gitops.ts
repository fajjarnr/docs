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
  'packaging-foundations': {
    chapterId: 'packaging-foundations',
    title: 'Kuis: Nilai Strategis Pengemasan',
    questions: [
      {
        id: 'pkg-foundations-q1',
        prompt: 'Masalah operasional mana yang diselesaikan langsung oleh "Golden Templates" dalam strategi pengemasan lanjutan?',
        options: [
          'Mengurangi jumlah berkas YAML di repositori Git',
          'Memastikan objek keamanan wajib seperti NetworkPolicy dan SCC diterapkan konsisten di semua namespace pengembang',
          'Meningkatkan latensi jaringan antar microservice',
          'Mengizinkan pengembang melewati pipeline CI/CD untuk hotfix darurat',
        ],
        answer: 1,
        explanation:
          'Golden Templates menyisipkan kontrol keamanan wajib secara bawaan untuk multi-tenansi dan tata kelola.',
        lesson: '044-nilai-strategis-pengemasan',
      },
      {
        id: 'pkg-foundations-q2',
        prompt: 'Dalam konteks GitOps, bagaimana pengemasan membantu deteksi drift?',
        options: [
          'Menghapus otomatis Pod yang belum diperbarui dalam 24 jam',
          'Membuat hash kriptografis kode sumber agar tidak berubah',
          'Menyediakan keadaan berversi yang dirender di Git agar pengontrol seperti Argo CD dapat membandingkannya dengan klaster',
          'Mencegah administrator memakai konsol Web OpenShift',
        ],
        answer: 2,
        explanation:
          'Hasil render berversi di Git menjadi referensi tetap yang terus dibandingkan pengontrol dengan keadaan aktual klaster.',
        lesson: '044-nilai-strategis-pengemasan',
      },
    ],
  },
  'helm-charts': {
    chapterId: 'helm-charts',
    title: 'Kuis: Helm Charts dan Lifecycle Hooks',
    questions: [
      {
        id: 'pkg-helm-q1',
        prompt: 'Jika Chart Helm memakai hook pre-upgrade untuk migrasi database dan Job migrasi gagal, apa yang terjadi?',
        options: [
          'Helm melanjutkan upgrade dan menandai rilis sebagai Warning',
          'Helm menghentikan deployment, Pod aplikasi tidak diperbarui, dan rilis ditandai FAILED',
          'OpenShift memutar balik database ke keadaan sebelumnya secara otomatis',
          'Hook diabaikan karena hanya bersifat informatif',
        ],
        answer: 1,
        explanation:
          'Kegagalan hook menghentikan rilis sebelum sumber daya diperbarui, sehingga versi sebelumnya tetap berjalan.',
        lesson: '047-helm-lanjutan-dependensi-crd-dan-hook',
      },
      {
        id: 'pkg-helm-q2',
        prompt: 'Mengapa CRD di folder crds/ dari Chart Helm harus ditangani dengan sangat hati-hati?',
        options: [
          'Helm memperbarui CRD setiap kali appVersion berubah dan memicu downtime',
          'Helm tidak mendukung CRD sehingga harus dipasang lewat oc CLI',
          'Helm tidak menghapus atau mengelola siklus hidup CRD setelah instalasi awal untuk mencegah hilangnya seluruh resource bertipe itu',
          'CRD di folder crds/ tidak dapat dipakai Chart lain dalam namespace yang sama',
        ],
        answer: 2,
        explanation:
          'Menghapus CRD akan menghapus semua instance resource terkait di klaster, sehingga Helm sengaja tidak mengelolanya setelah instalasi awal.',
        lesson: '047-helm-lanjutan-dependensi-crd-dan-hook',
      },
    ],
  },
  'kustomize-overlays': {
    chapterId: 'kustomize-overlays',
    title: 'Kuis: Kustomize Base dan Overlay',
    questions: [
      {
        id: 'pkg-kustomize-q1',
        prompt: 'Pengembang memperbarui berkas konfigurasi yang dirujuk configMapGenerator. Apa manfaat utamanya dalam alur OpenShift GitOps?',
        options: [
          'ConfigMap dienkripsi otomatis',
          'Kustomize menambahkan hash unik pada nama ConfigMap sehingga memicu Rolling Update Deployment agar nilai baru dibaca',
          'ConfigMap dapat dibagikan ke banyak klaster tanpa pengontrol GitOps',
          'Konsumsi memori Pod berkurang',
        ],
        answer: 1,
        explanation:
          'Perubahan isi mengubah hash nama ConfigMap, sehingga referensi di Deployment berubah dan OpenShift melakukan rolling update.',
        lesson: '050-generator-configmap-dan-secret',
      },
      {
        id: 'pkg-kustomize-q2',
        prompt: 'Dalam struktur Base and Overlay Kustomize, apa peran kolom resources pada kustomization.yaml lingkungan?',
        options: [
          'Mendaftarkan sumber daya perangkat keras seperti CPU/RAM untuk lingkungan itu',
          'Menunjuk jalur relatif folder Base agar mewarisi manifest universal',
          'Mendaftarkan image kontainer yang ditarik dari Quay.io',
          'Menentukan pengguna yang boleh menerapkan konfigurasi',
        ],
        answer: 1,
        explanation:
          'Overlay mewarisi manifest Base lewat jalur relatif pada kolom resources, lalu menimpa hanya bagian yang berbeda.',
        lesson: '049-anatomi-proyek-kustomize',
      },
    ],
  },
  'packaging-strategy': {
    chapterId: 'packaging-strategy',
    title: 'Kuis: Strategi Helm, Kustomize, dan Hibrid',
    questions: [
      {
        id: 'pkg-strategy-q1',
        prompt: 'Kapan pola hibrid Kustomize yang menambal Helm Chart paling tepat dipakai?',
        options: [
          'Saat ingin membuat proses deployment selambat dan serumit mungkin',
          'Saat perlu menambahkan anotasi khusus OpenShift pada resource dari Chart pihak ketiga yang tidak mengekspos kolom itu di values.yaml',
          'Saat Git tidak boleh dipakai untuk mengelola konfigurasi',
          'Saat ingin mengubah seluruh Chart menjadi YAML statis secara permanen',
        ],
        answer: 1,
        explanation:
          'Kustomize menambal hasil render Helm secara presisi ketika values.yaml vendor tidak menyediakan opsi yang dibutuhkan.',
        lesson: '052-pola-hibrid-helm-dan-kustomize',
      },
      {
        id: 'pkg-strategy-q2',
        prompt: 'Untuk microservice internal dengan konfigurasi sederhana, hanya mengubah tag image dan jumlah replika per lingkungan, alat mana yang memberi kompleksitas terendah dan YAML paling murni?',
        options: [
          'Helm dengan banyak sub-chart dan hook',
          'Operator Kubernetes kustom yang ditulis dalam Go',
          'Kustomize dengan struktur Base and Overlays sederhana',
          'Perintah oc edit manual di namespace produksi',
        ],
        answer: 2,
        explanation:
          'Kustomize tetap memakai YAML valid dan hanya membutuhkan patch kecil untuk perubahan antar lingkungan.',
        lesson: '051-helm-vs-kustomize',
      },
    ],
  },
  'tekton-foundations': {
    chapterId: 'tekton-foundations',
    title: 'Kuis: Fondasi Tekton dan Ekosistem Kubernetes',
    questions: [
      {
        id: 'tk-foundations-q1',
        prompt: 'Apa pergeseran arsitektur utama dari Jenkins tradisional ke Tekton cloud-native?',
        options: [
          'Beralih dari kode berbasis Java ke Go',
          'Beralih dari controller persisten yang selalu menyala ke model serverless scale-to-zero',
          'Mengganti YAML dengan skrip Groovy',
        ],
        answer: 1,
        explanation:
          'Tekton menciptakan sumber daya hanya saat build dipicu dan menghapusnya setelah selesai, tanpa build agent statis.',
        lesson: '057-ekosistem-kubernetes',
      },
      {
        id: 'tk-foundations-q2',
        prompt: 'Dalam konteks GitOps, mengapa keadaan deklaratif penting?',
        options: [
          'Agar kode lebih mudah dibaca pengembang',
          'Agar sistem dapat terus merekonsiliasi keadaan aktual klaster dengan keadaan yang diinginkan di Git',
          'Agar pipeline berjalan lebih cepat dengan melewati langkah build',
        ],
        answer: 1,
        explanation:
          'Keadaan yang diinginkan dideklarasikan di Git dan terus diselaraskan oleh pengontrol dengan keadaan nyata klaster.',
        lesson: '057-ekosistem-kubernetes',
      },
    ],
  },
  'tekton-architecture': {
    chapterId: 'tekton-architecture',
    title: 'Kuis: Arsitektur Objek, Workspace, dan Keamanan',
    questions: [
      {
        id: 'tk-architecture-q1',
        prompt: 'Objek Tekton mana yang merupakan unit eksekusi terkecil dan sesuai dengan satu image kontainer?',
        options: ['Pipeline', 'Task', 'Step'],
        answer: 2,
        explanation:
          'Step menjalankan satu perintah dalam satu image kontainer. Beberapa Step membentuk Task yang berjalan dalam satu Pod.',
        lesson: '058-hierarki-objek-tekton',
      },
      {
        id: 'tk-architecture-q2',
        prompt: 'Apa perbedaan antara Task dan TaskRun?',
        options: [
          'Task adalah cetak biru yang dapat dipakai ulang; TaskRun adalah satu instance eksekusi dari cetak biru itu',
          'Task berjalan di Pod; TaskRun berjalan di mesin virtual',
          'Tidak ada perbedaan; kedua istilah dapat saling menggantikan',
        ],
        answer: 0,
        explanation:
          'Objek definisi (Task, Pipeline) dipisahkan dari objek eksekusi (TaskRun, PipelineRun) yang juga menjadi jejak audit.',
        lesson: '058-hierarki-objek-tekton',
      },
      {
        id: 'tk-architecture-q3',
        prompt: 'Bagaimana Task dalam sebuah Pipeline berbagi berkas besar seperti kode sumber atau biner hasil kompilasi?',
        options: [
          'Melalui variabel lingkungan',
          'Melalui Workspace yang didukung Persistent Volume Claim (PVC) Kubernetes',
          'Dengan mengirim berkas sebagai string terenkode pada Task Result',
        ],
        answer: 1,
        explanation:
          'Workspace adalah nama logis yang dipetakan ke PVC pada PipelineRun lalu dipasang ke Pod tiap Task.',
        lesson: '059-aliran-data-dan-persistensi',
      },
      {
        id: 'tk-architecture-q4',
        prompt: 'Bagaimana Tekton mencocokkan Secret seperti token Git dengan repositori eksternal tertentu secara aman?',
        options: [
          'Dengan memakai nama Secret di skrip pipeline',
          'Dengan anotasi pada Secret yang menentukan domain target, misalnya tekton.dev/git-0',
          'Dengan menjadikan semua Secret global di seluruh klaster',
        ],
        answer: 1,
        explanation:
          'Credential Helper mencocokkan URL target dengan anotasi domain sehingga token hanya dikirim ke tujuan yang tepat.',
        lesson: '061-integrasi-git-aman-ssh-vs-pat',
      },
      {
        id: 'tk-architecture-q5',
        prompt: 'Mengapa memakai ServiceAccount unik untuk tiap PipelineRun dianggap praktik keamanan terbaik?',
        options: [
          'Mengurangi blast radius dengan membatasi izin pipeline hanya pada apa yang dibutuhkan di namespace-nya',
          'Membuat pipeline berjalan lebih cepat',
          'Diwajibkan API Kubernetes untuk memulai Pod',
        ],
        answer: 0,
        explanation:
          'Identitas terpisah menerapkan least privilege dan membatasi dampak bila satu pipeline dikompromikan.',
        lesson: '062-rbac-dan-scoping',
      },
    ],
  },
  'tekton-developer': {
    chapterId: 'tekton-developer',
    title: 'Kuis: Pipeline-as-Code dan Reusabilitas',
    questions: [
      {
        id: 'tk-developer-q1',
        prompt: 'Apa manfaat utama Pipeline-as-Code (PaC)?',
        options: [
          'Pengembang dapat membuat pipeline hanya lewat GUI',
          'Definisi pipeline diberi versi langsung bersama kode aplikasi di Git',
          'Menghilangkan kebutuhan akan berkas YAML Kubernetes',
        ],
        answer: 1,
        explanation:
          'PaC membaca definisi pipeline dari direktori .tekton/ pada commit atau branch yang memicu event Git.',
        lesson: '064-pipeline-as-code',
      },
      {
        id: 'tk-developer-q2',
        prompt: 'Apa itu ClusterTask dan bagaimana ia mendukung pustaka "Gold Standard"?',
        options: [
          'Task yang hanya dapat berjalan pada node master',
          'Task yang dapat dipakai ulang di semua namespace sehingga tim platform memelihara satu versi aman dari logika bersama',
          'Task yang otomatis dibuat untuk setiap Pull Request',
        ],
        answer: 1,
        explanation:
          'ClusterTask tersedia lintas namespace dan memungkinkan pembaruan terpusat atas gerbang keamanan serta kualitas.',
        lesson: '065-reusabilitas-pipeline-dan-task',
      },
    ],
  },
  'tekton-decision': {
    chapterId: 'tekton-decision',
    title: 'Kuis: Matriks Keputusan Mesin Pipeline',
    questions: [
      {
        id: 'tk-decision-q1',
        prompt: 'Mengapa organisasi memilih Tekton dibanding GitHub Actions untuk menghindari vendor lock-in?',
        options: [
          'Tekton dimiliki oleh GitHub',
          'Tekton bersifat open-source dan terikat hanya pada Kubernetes, sedangkan logika GitHub Actions khusus untuk platform GitHub',
          'Tekton jauh lebih murah untuk tim kecil',
        ],
        answer: 1,
        explanation:
          'Spesifikasi CRD Tekton berjalan di klaster Kubernetes mana pun, sehingga tidak terikat pada sintaks runner satu vendor.',
        lesson: '067-matriks-keputusan-big-four',
      },
      {
        id: 'tk-decision-q2',
        prompt: 'Alat mana yang biasanya paling tepat untuk graf dependensi kompleks pada sains data dan pelatihan ML?',
        options: ['Jenkins', 'Argo Workflows', 'Tekton'],
        answer: 1,
        explanation:
          'Argo Workflows dirancang untuk alur DAG rumit pada beban kerja data dan ML, sementara Tekton lebih berfokus pada CI/CD aplikasi.',
        lesson: '067-matriks-keputusan-big-four',
      },
    ],
  },
  'secrets-gitops': {
    chapterId: 'secrets-gitops',
    title: 'Kuis: Paradoks Rahasia dan Nilai SMS',
    questions: [
      {
        id: 'vault-gitops-q1',
        prompt: 'Mengapa Kubernetes Secret standar dianggap tidak aman dalam alur kerja GitOps?',
        options: [
          'Membutuhkan panggilan API kompleks untuk didekode',
          'Isinya hanya di-encode dengan Base64, yaitu format data sederhana bukan enkripsi',
          'Otomatis disiarkan ke mesin pencari publik',
          'Tidak dapat disimpan di repositori Git',
        ],
        answer: 1,
        explanation:
          'Base64 dapat didekode siapa pun seketika. Nilai sensitif tidak boleh dianggap terenkripsi hanya karena berformat Base64.',
        lesson: '071-nilai-strategis-sms',
      },
      {
        id: 'vault-gitops-q2',
        prompt: 'Bagaimana Secret Management System seperti HashiCorp Vault mengurangi blast radius keamanan?',
        options: [
          'Mengenkripsi seluruh repositori Git dengan AES-256',
          'Menghapus seluruh akses pengembang ke lingkungan OpenShift',
          'Menghasilkan rahasia dinamis berumur pendek yang kedaluwarsa otomatis',
          'Membatasi ukuran image kontainer secara ketat',
        ],
        answer: 2,
        explanation:
          'Kredensial sementara yang kedaluwarsa otomatis membatasi apa yang bisa diperoleh penyerang bila sebuah Pod dikompromikan.',
        lesson: '071-nilai-strategis-sms',
      },
    ],
  },
  'vault-openshift': {
    chapterId: 'vault-openshift',
    title: 'Kuis: Vault di OpenShift dan Alur Rahasia',
    questions: [
      {
        id: 'vault-openshift-q1',
        prompt: 'Apa keuntungan arsitektur utama Raft Integrated Storage untuk Vault?',
        options: [
          'Membutuhkan database Consul eksternal untuk menyimpan seluruh data terenkripsi',
          'Membangun lapisan penyimpanan langsung di dalam biner Vault sehingga menghilangkan dependensi eksternal',
          'Menulis seluruh rahasia sebagai plaintext ke Persistent Volume OpenShift',
          'Memungkinkan Vault berjalan tanpa Persistent Volume sama sekali',
        ],
        answer: 1,
        explanation:
          'Raft tersemat di biner Vault, menghasilkan klaster HA mandiri tanpa Consul serta backup snapshot yang lebih sederhana.',
        lesson: '074-alur-rahasia-gitops',
      },
      {
        id: 'vault-openshift-q2',
        prompt: 'Saat memakai Vault Secrets Operator (VSO), apa yang sebenarnya di-commit pengembang ke repositori Git?',
        options: [
          'Kata sandi database plaintext',
          'Berkas PGP terenkripsi berisi rahasia',
          'Custom resource VaultStaticSecret yang menjadi penunjuk ke data di Vault',
          'Kunci master unseal klaster Vault',
        ],
        answer: 2,
        explanation:
          'Git hanya menyimpan definisi penunjuk. VSO yang mengautentikasi dan menyinkronkan nilai nyata ke Kubernetes Secret.',
        lesson: '074-alur-rahasia-gitops',
      },
    ],
  },
  'secrets-alternatives': {
    chapterId: 'secrets-alternatives',
    title: 'Kuis: Alternatif dan Matriks Keputusan Rahasia',
    questions: [
      {
        id: 'vault-alternatives-q1',
        prompt: 'Apa risiko operasional kritis penggunaan Bitnami Sealed Secrets?',
        options: [
          'Mewajibkan pengelolaan infrastruktur HashiCorp Vault yang kompleks',
          'Jika klaster atau kunci privat hilang, seluruh rahasia tidak dapat dibuka kembali',
          'Memaksa pengembang mengelola kunci PGP individual untuk setiap commit',
          'Hanya mendukung pembuatan rahasia dinamis untuk database cloud',
        ],
        answer: 1,
        explanation:
          'Hanya controller klaster yang memegang kunci privat, sehingga hilangnya klaster atau kunci berarti hilangnya akses ke semua rahasia.',
        lesson: '075-sops-dan-sealed-secrets',
      },
      {
        id: 'vault-alternatives-q2',
        prompt: 'Solusi mana yang paling tepat untuk strategi multi-cloud yang ingin memakai layanan seperti AWS Secrets Manager atau Azure Key Vault?',
        options: [
          'Bitnami Sealed Secrets',
          'Mozilla SOPS',
          'External Secrets Operator (ESO)',
          'Vault Agent Injector',
        ],
        answer: 2,
        explanation:
          'ESO adalah lapisan integrasi netral yang menarik rahasia dari berbagai backend cloud menjadi Kubernetes Secret.',
        lesson: '076-external-secrets-operator',
      },
    ],
  },
};
