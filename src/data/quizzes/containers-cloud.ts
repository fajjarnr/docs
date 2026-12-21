import type { ChapterQuiz } from './types';

export const cloudQuizzes: Record<string, ChapterQuiz> = {
  'cloud-containers': {
    chapterId: 'cloud-containers',
    title: 'Container dan jaringan',
    questions: [
      {
        id: 'cloud-containers-q1',
        prompt: 'Mengapa menyalin file dependensi lalu menjalankan instalasi sebelum menyalin seluruh kode aplikasi di Dockerfile?',
        options: [
          'Agar ukuran image akhir lebih kecil karena source code tidak ikut tersimpan',
          'Agar perubahan kode tidak membatalkan cache layer instalasi dependensi',
          'Agar container otomatis berjalan sebagai user non-root',
          'Agar Docker tidak perlu mengunduh base image setiap kali build',
        ],
        answer: 1,
        explanation:
          'Docker memakai cache per layer. Jika dependensi diinstal lebih dulu, perubahan pada kode hanya membatalkan layer COPY kode dan sesudahnya, bukan layer instalasi dependensi.',
        lesson: '00-docker-dan-image',
      },
      {
        id: 'cloud-containers-q2',
        prompt: 'Saat `docker stop` dijalankan, apa yang sebaiknya dilakukan aplikasi di dalam container?',
        options: [
          'Mengabaikan sinyal dan menunggu dihentikan paksa oleh Docker',
          'Langsung menghapus seluruh data di volume',
          'Menangkap SIGTERM, berhenti menerima koneksi baru, menyelesaikan request berjalan, lalu menutup koneksi database',
          'Mengirim ulang sinyal ke container lain di jaringan yang sama',
        ],
        answer: 2,
        explanation:
          'Docker mengirim SIGTERM lalu SIGKILL setelah tenggang waktu. Aplikasi perlu menangani SIGTERM untuk graceful shutdown agar request yang sedang berjalan tidak terputus.',
        lesson: '00-docker-dan-image',
      },
      {
        id: 'cloud-containers-q3',
        prompt: 'Di Compose, bagaimana layanan `web` dapat menjangkau database bernama `db` tanpa mengetahui alamat IP container?',
        options: [
          'Dengan memakai nama layanan `db` sebagai hostname karena Docker menyediakan DNS internal di network Compose',
          'Dengan mempublikasikan port database ke host lalu memakai localhost',
          'Dengan menulis alamat IP host di environment variable',
          'Dengan menambahkan `network_mode: host` pada semua layanan',
        ],
        answer: 0,
        explanation:
          'Docker Compose membuat bridge network dengan DNS internal, sehingga nama layanan di file Compose dapat langsung dipakai sebagai hostname oleh layanan lain di network yang sama.',
        lesson: '01-compose-dan-network',
      },
      {
        id: 'cloud-containers-q4',
        prompt: 'Apa perbedaan named volume dan bind mount pada Compose?',
        options: [
          'Named volume hanya bisa dipakai untuk file konfigurasi, sedangkan bind mount untuk database',
          'Bind mount selalu lebih cepat dan tidak bergantung pada direktori host',
          'Named volume dihapus otomatis setiap kali `docker compose down` dijalankan',
          'Named volume dikelola Docker dan cocok untuk data persisten, sedangkan bind mount memetakan direktori host ke container',
        ],
        answer: 3,
        explanation:
          'Named volume dikelola Docker untuk data seperti database atau cache, sedangkan bind mount memetakan path host ke container dan berguna untuk pengembangan kode.',
        lesson: '01-compose-dan-network',
      },
    ],
  },
  'cloud-delivery': {
    chapterId: 'cloud-delivery',
    title: 'Pipeline dan cloud',
    questions: [
      {
        id: 'cloud-delivery-q1',
        prompt: 'Mengapa pipeline sebaiknya membangun image sekali lalu mempromosikan artifact yang sama ke staging dan produksi?',
        options: [
          'Agar pipeline tidak perlu menjalankan test di staging',
          'Agar hasil yang diuji di staging identik dengan yang dijalankan di produksi dan bug tidak muncul karena build ulang',
          'Agar ukuran image di registry berkurang setengahnya',
          'Agar approval manual tidak diperlukan di produksi',
        ],
        answer: 1,
        explanation:
          'Membangun ulang untuk tiap environment berisiko menghasilkan artifact berbeda; membangun sekali dan mempromosikan artifact yang sama menjaga konsistensi antara staging dan produksi.',
        lesson: '02-ci-cd-pipeline',
      },
      {
        id: 'cloud-delivery-q2',
        prompt: 'Apa fungsi utama tahap scan di pipeline CI/CD?',
        options: [
          'Memeriksa kerentanan dependensi dan image sebelum artifact dipromosikan',
          'Menggantikan unit test agar pipeline lebih cepat',
          'Mengompresi artifact sebelum diunggah ke registry',
          'Menentukan branch mana yang boleh di-merge',
        ],
        answer: 0,
        explanation:
          'Tahap scan memeriksa kerentanan pada filesystem atau dependensi dan image container sebagai gerbang sebelum package dan deploy.',
        lesson: '02-ci-cd-pipeline',
      },
      {
        id: 'cloud-delivery-q3',
        prompt: 'Mengapa aturan security group yang merujuk ke security group lain lebih baik daripada membuka rentang IP yang luas?',
        options: [
          'Karena security group lain selalu lebih cepat diproses',
          'Karena security group hanya mendukung referensi, bukan alamat IP',
          'Karena rujukan security group mengikuti keanggotaan sumber daya sehingga akses tetap terbatas pada komponen yang berhak',
          'Karena rentang IP tidak bisa dipakai di subnet privat',
        ],
        answer: 2,
        explanation:
          'Dengan merujuk security group lain, aturan mengikuti sumber daya yang menjadi anggota grup tersebut, sehingga akses tidak terbuka ke rentang IP yang lebih luas dari yang diperlukan.',
        lesson: '03-cloud-fundamental',
      },
      {
        id: 'cloud-delivery-q4',
        prompt: 'Praktik IAM mana yang sesuai dengan prinsip least privilege?',
        options: [
          'Memberikan `Action: "*"` pada `Resource: "*"` ke semua service account agar tidak ada masalah izin',
          'Menyimpan access key jangka panjang di repository untuk dipakai semua environment',
          'Membuat satu role produksi yang dipakai bersama oleh aplikasi staging dan produksi',
          'Memberikan aksi dan resource spesifik yang dibutuhkan, serta memakai role yang diasumsikan alih-alih kredensial jangka panjang',
        ],
        answer: 3,
        explanation:
          'Least privilege berarti memberi izin minimum pada resource yang tepat. Role yang diasumsikan juga mengurangi kebutuhan kredensial jangka panjang yang berisiko bocor.',
        lesson: '03-cloud-fundamental',
      },
    ],
  },
  'cloud-iac': {
    chapterId: 'cloud-iac',
    title: 'Infrastructure as Code',
    questions: [
      {
        id: 'cloud-iac-q1',
        prompt: 'Apa fungsi `terraform plan` dalam alur kerja Terraform?',
        options: [
          'Mengunduh provider dan menyiapkan direktori kerja',
          'Menghapus seluruh resource yang dikelola state',
          'Membandingkan konfigurasi dengan state dan menampilkan perubahan yang akan dilakukan',
          'Mengunci versi provider di file konfigurasi',
        ],
        answer: 2,
        explanation:
          '`terraform plan` menghitung selisih antara konfigurasi dan state lalu menampilkan resource yang akan dibuat, diubah, atau dihapus sebelum `apply` dijalankan.',
        lesson: '04-terraform-dasar',
      },
      {
        id: 'cloud-iac-q2',
        prompt: 'Mengapa state Terraform untuk kerja tim sebaiknya disimpan di backend remote dengan locking?',
        options: [
          'Agar dua orang atau dua pipeline tidak menjalankan apply bersamaan dan saling menimpa state',
          'Agar Terraform tidak perlu mengunduh provider',
          'Agar file state otomatis di-commit ke Git',
          'Agar resource tidak perlu dideklarasikan di konfigurasi',
        ],
        answer: 0,
        explanation:
          'Backend remote menyediakan state bersama dan penguncian, sehingga apply paralel tidak saling menimpa dan state lama bisa dipulihkan dengan versioning.',
        lesson: '04-terraform-dasar',
      },
      {
        id: 'cloud-iac-q3',
        prompt: 'Apa perbedaan liveness check dan readiness check?',
        options: [
          'Liveness memeriksa kesiapan menerima traffic, readiness memeriksa apakah proses perlu di-restart',
          'Liveness memicu restart jika proses macet, sedangkan readiness mengeluarkan instance dari rotasi traffic tanpa restart',
          'Keduanya identik dan selalu memakai endpoint yang sama',
          'Readiness hanya dipakai untuk database, liveness hanya untuk load balancer',
        ],
        answer: 1,
        explanation:
          'Liveness yang gagal membuat platform me-restart instance, sedangkan readiness yang gagal mengeluarkan instance dari rotasi traffic tanpa me-restart proses.',
        lesson: '05-deploy-dan-operasi',
      },
      {
        id: 'cloud-iac-q4',
        prompt: 'Apa keuntungan utama blue-green deployment dibanding rolling deployment?',
        options: [
          'Tidak membutuhkan resource tambahan selama transisi',
          'Tidak memerlukan health check sama sekali',
          'Menghilangkan kebutuhan migrasi database',
          'Rollback cepat karena traffic cukup dikembalikan ke lingkungan versi lama yang masih berjalan',
        ],
        answer: 3,
        explanation:
          'Blue-green menjalankan dua lingkungan penuh sehingga rollback dapat dilakukan dengan mengalihkan traffic kembali ke lingkungan lama, dengan konsekuensi biaya resource berlipat selama transisi.',
        lesson: '05-deploy-dan-operasi',
      },
    ],
  },
};
