import type { ChapterQuiz } from '../types';

export const sysadminQuizzesPart1: Record<string, ChapterQuiz> = {
  'rhel-intro': {
    chapterId: 'rhel-intro',
    title: 'Pendahuluan',
    questions: [
      {
        id: 'rhel-intro-q1',
        prompt: 'Mengapa Red Hat Enterprise Linux 9 cocok dijadikan dasar belajar administrasi sistem untuk lingkungan produksi?',
        options: [
          'Karena RHEL 9 hanya boleh dipakai di laboratorium dan tidak untuk server sungguhan',
          'Karena RHEL 9 adalah distribusi yang mendukung siklus hidup panjang, pembaruan keamanan terukur, dan dukungan komersial',
          'Karena RHEL 9 tidak memiliki repositori sehingga paket tidak pernah berubah',
          'Karena RHEL 9 hanya dapat dijalankan tanpa command line',
        ],
        answer: 1,
        explanation:
          'RHEL 9 dirancang untuk beban kerja produksi dengan siklus hidup panjang, pembaruan yang dapat direncanakan, dan dukungan resmi dari Red Hat.',
        lesson: '000-pendahuluan-rhel',
      },
      {
        id: 'rhel-intro-q2',
        prompt: 'Perangkat apa yang dipakai untuk mendaftarkan sistem RHEL 9 ke langganan resmi dan mengelola repositori yang berhak diakses?',
        options: [
          'yum-utils',
          'apt-get',
          'subscription-manager',
          'systemctl',
        ],
        answer: 2,
        explanation:
          'subscription-manager menangani registrasi, status langganan, dan pengaktifan repositori sesuai hak langganan sistem.',
        lesson: '000-pendahuluan-rhel',
      },
      {
        id: 'rhel-intro-q3',
        prompt: 'Red Hat Developer Subscription cocok untuk siapa?',
        options: [
          'Hanya perusahaan besar dengan ratusan server produksi',
          'Hanya sekolah yang membeli lisensi kelas',
          'Pengguna perorangan yang ingin belajar RHEL dengan jumlah sistem terbatas dan tanpa biaya',
          'Siapa pun yang membutuhkan dukungan prioritas 24 jam untuk server produksi',
        ],
        answer: 2,
        explanation:
          'Developer Subscription gratis diberikan untuk pengembang dan pelajar perorangan, dengan batasan jumlah sistem dan tanpa dukungan produksi penuh.',
        lesson: '001-lab-rhel-9',
      },
      {
        id: 'rhel-intro-q4',
        prompt: 'Saat menyiapkan laboratorium RHEL 9 di mesin virtual, langkah mana yang paling tepat dilakukan sebelum mulai berlatih administrasi?',
        options: [
          'Membuat snapshot bersih setelah instalasi agar sistem mudah dikembalikan jika latihan merusak konfigurasi',
          'Mematikan seluruh layanan jaringan agar tidak ada paket yang terpasang',
          'Mengubah semua file konfigurasi tanpa mencatat perubahan',
          'Menghapus akun root dan menonaktifkan akses console',
        ],
        answer: 0,
        explanation:
          'Snapshot bersih memungkinkan Anda mengulang latihan dari kondisi awal dengan cepat tanpa memasang ulang sistem operasi.',
        lesson: '001-lab-rhel-9',
      },
    ],
  },
  'rhel-get-started': {
    chapterId: 'rhel-get-started',
    title: 'Memulai Red Hat Enterprise Linux',
    questions: [
      {
        id: 'rhel-get-started-q1',
        prompt: 'Repositori RHEL 9 yang menyediakan paket dasar sistem operasi dan paket dengan alur pembaruan yang lebih cepat untuk aplikasi pengguna adalah?',
        options: [
          'BaseOS dan AppStream',
          'EPEL dan RPM Fusion',
          'CentOS dan Fedora',
          'CRB dan extras',
        ],
        answer: 0,
        explanation:
          'BaseOS memuat paket dasar sistem operasi, sedangkan AppStream memuat paket aplikasi dengan dukungan pembaruan yang lebih dinamis.',
        lesson: '005-arsitektur-dan-siklus-rhel',
      },
      {
        id: 'rhel-get-started-q2',
        prompt: 'Perintah untuk menampilkan repositori yang sedang aktif digunakan pada sistem RHEL 9 adalah?',
        options: [
          'dnf repos',
          'dnf repolist',
          'rpm repo list',
          'subscription-manager list-repos',
        ],
        answer: 1,
        explanation:
          'dnf repolist menampilkan repositori yang aktif. Tambahkan opsi --all untuk melihat seluruh repositori yang tersedia.',
        lesson: '005-arsitektur-dan-siklus-rhel',
      },
      {
        id: 'rhel-get-started-q3',
        prompt: 'Apa yang terjadi jika sistem RHEL belum terdaftar ke langganan lalu Anda menjalankan pemasangan paket dengan dnf?',
        options: [
          'dnf otomatis mendaftarkan sistem ke Red Hat',
          'dnf memasang paket dari repositori pihak ketiga secara default',
          'Paket tetap terpasang tetapi tidak bisa dijalankan',
          'dnf gagal menemukan repositori resmi karena repositori langganan belum aktif',
        ],
        answer: 3,
        explanation:
          'Tanpa registrasi dan langganan yang aktif, repositori resmi RHEL tidak tersedia sehingga dnf tidak menemukan paket yang diminta.',
        lesson: '006-registrasi-dan-repositori',
      },
      {
        id: 'rhel-get-started-q4',
        prompt: 'Perintah yang tepat untuk membatalkan transaksi dnf terakhir berdasarkan ID transaksi adalah?',
        options: [
          'dnf undo history <id>',
          'dnf history undo <id>',
          'dnf rollback latest',
          'rpm -e --last',
        ],
        answer: 1,
        explanation:
          'dnf history undo <id> membatalkan perubahan paket dari transaksi tertentu. Periksa daftar dengan dnf history terlebih dahulu.',
        lesson: '006-registrasi-dan-repositori',
      },
    ],
  },
  'rhel-command-line': {
    chapterId: 'rhel-command-line',
    title: 'Mengakses Command Line',
    questions: [
      {
        id: 'rhel-command-line-q1',
        prompt: 'Bagian prompt bash yang menampilkan tanda # biasanya menandakan bahwa?',
        options: [
          'Shell sedang berjalan sebagai user biasa di direktori home',
          'Perintah terakhir gagal dieksekusi',
          'Shell sedang berjalan dengan hak akses root',
          'Sistem sedang berada dalam mode pemulihan',
        ],
        answer: 2,
        explanation:
          'Prompt dengan tanda # umumnya muncul saat shell dijalankan sebagai root, sedangkan user biasa mendapat tanda $.',
        lesson: '010-login-dan-shell-dasar',
      },
      {
        id: 'rhel-command-line-q2',
        prompt: 'Jika perintah pertama gagal, operator apa yang membuat perintah kedua hanya dijalankan ketika perintah pertama berhasil?',
        options: [
          '&&',
          '||',
          ';',
          '|',
        ],
        answer: 0,
        explanation:
          'Operator && menjalankan perintah berikutnya hanya jika perintah sebelumnya selesai dengan status sukses.',
        lesson: '010-login-dan-shell-dasar',
      },
      {
        id: 'rhel-command-line-q3',
        prompt: 'Pola globbing apa yang cocok dengan semua file berekstensi .conf di direktori saat ini?',
        options: [
          '*.conf',
          '?.conf',
          '[a-z].conf',
          '.conf*',
        ],
        answer: 0,
        explanation:
          'Tanda * mewakili nol atau lebih karakter sehingga *.conf cocok dengan semua nama file yang berakhiran .conf.',
        lesson: '011-navigasi-dan-variabel-shell',
      },
      {
        id: 'rhel-command-line-q4',
        prompt: 'Perintah untuk menampilkan nilai variabel lingkungan PATH yang sedang digunakan shell adalah?',
        options: [
          'env PATH',
          'set PATH',
          'print PATH',
          'echo $PATH',
        ],
        answer: 3,
        explanation:
          'echo $PATH membuat shell mengganti $PATH dengan nilainya lalu menampilkannya ke layar.',
        lesson: '011-navigasi-dan-variabel-shell',
      },
    ],
  },
  'rhel-files': {
    chapterId: 'rhel-files',
    title: 'Mengelola File dari Command Line',
    questions: [
      {
        id: 'rhel-files-q1',
        prompt: 'Opsi pada mkdir yang membuat direktori induk yang belum ada sekaligus dan tidak error jika direktori sudah ada adalah?',
        options: [
          '-r',
          '-p',
          '-m',
          '-a',
        ],
        answer: 1,
        explanation:
          'mkdir -p membuat seluruh komponen direktori induk yang diperlukan dan tetap berhasil bila direktori tujuan sudah ada.',
        lesson: '015-manipulasi-file-dasar',
      },
      {
        id: 'rhel-files-q2',
        prompt: 'Apa perbedaan utama perintah mv dan cp saat dipakai pada direktori tujuan yang sudah ada?',
        options: [
          'cp memindahkan file sehingga nama lama hilang, mv menyalin file',
          'mv hanya bekerja untuk direktori, cp hanya untuk file',
          'cp selalu menimpa file tanpa izin, mv selalu meminta konfirmasi',
          'mv memindahkan file sehingga nama lama tidak ada lagi, sedangkan cp meninggalkan file sumber di tempatnya',
        ],
        answer: 3,
        explanation:
          'mv memindahkan atau mengganti nama entri file sehingga lokasi lama hilang, sedangkan cp membuat salinan baru dan sumber tetap ada.',
        lesson: '015-manipulasi-file-dasar',
      },
      {
        id: 'rhel-files-q3',
        prompt: 'Karakteristik hard link yang membedakannya dari symbolic link adalah?',
        options: [
          'Hard link dapat menunjuk ke direktori',
          'Hard link menunjuk inode yang sama dan hanya bisa dibuat dalam filesystem yang sama',
          'Hard link ditampilkan dengan tanda panah pada ls -l',
          'Hard link akan rusak jika salah satu nama dihapus',
        ],
        answer: 1,
        explanation:
          'Hard link adalah nama tambahan untuk inode yang sama, sehingga terikat pada filesystem yang sama dan data tetap ada selama masih ada nama lain.',
        lesson: '016-link-pencarian-dan-metadata',
      },
      {
        id: 'rhel-files-q4',
        prompt: 'Perintah find yang mencari file biasa bernama berakhiran .log yang diubah dalam tujuh hari terakhir di /var/log adalah?',
        options: [
          'find /var/log -type f -name "*.log" -mtime -7',
          'find /var/log -f "*.log" -time -7',
          'find /var/log -name "*.log" -newer 7',
          'find /var/log -type d -name "*.log" -mtime 7',
        ],
        answer: 0,
        explanation:
          'Opsi -type f membatasi ke file biasa, -name "*.log" mencocokkan nama, dan -mtime -7 berarti dimodifikasi dalam tujuh hari terakhir.',
        lesson: '016-link-pencarian-dan-metadata',
      },
    ],
  },
  'rhel-help': {
    chapterId: 'rhel-help',
    title: 'Mendapatkan Bantuan di Red Hat Enterprise Linux',
    questions: [
      {
        id: 'rhel-help-q1',
        prompt: 'Perintah untuk membuka halaman manual seksi 5 tentang format file passwd adalah?',
        options: [
          'man 1 passwd',
          'man 5 passwd',
          'info passwd',
          'help passwd',
        ],
        answer: 1,
        explanation:
          'Seksi 5 halaman manual berisi format file konfigurasi. man 1 passwd merujuk ke halaman perintahnya.',
        lesson: '020-man-dan-dokumentasi',
      },
      {
        id: 'rhel-help-q2',
        prompt: 'Saat halaman man sedang terbuka di less, tombol apa yang digunakan untuk keluar?',
        options: [
          'Esc',
          'Ctrl+C',
          'q',
          'x',
        ],
        answer: 2,
        explanation:
          'Halaman man ditampilkan melalui pager less, dan tombol q menutup pager tersebut.',
        lesson: '020-man-dan-dokumentasi',
      },
      {
        id: 'rhel-help-q3',
        prompt: 'Perintah untuk mencari halaman manual berdasarkan kata kunci ketika Anda tidak tahu nama perintahnya adalah?',
        options: [
          'man -k kata',
          'man --find kata',
          'grep man kata',
          'whereis kata',
        ],
        answer: 0,
        explanation:
          'man -k atau apropos mencari di nama dan deskripsi singkat halaman manual berdasarkan kata kunci.',
        lesson: '020-man-dan-dokumentasi',
      },
      {
        id: 'rhel-help-q4',
        prompt: 'Apa tujuan utama perintah sos report saat mempersiapkan dukungan teknis Red Hat?',
        options: [
          'Menghapus semua log agar sistem lebih cepat',
          'Menginstal ulang paket yang rusak secara otomatis',
          'Mengirim email langsung ke tim dukungan tanpa berkas',
          'Mengumpulkan informasi konfigurasi, log, dan status sistem ke dalam arsip untuk dianalisis',
        ],
        answer: 3,
        explanation:
          'sos report mengumpulkan data diagnostik sistem dalam satu arsip agar dukungan teknis dapat menganalisis masalah tanpa banyak pertanyaan berulang.',
        lesson: '021-support-dan-bertanya-efektif',
      },
    ],
  },
  'rhel-text-files': {
    chapterId: 'rhel-text-files',
    title: 'Membuat, Melihat, dan Mengedit File Teks',
    questions: [
      {
        id: 'rhel-text-files-q1',
        prompt: 'Perbedaan redirection > dan >> saat menulis output ke file adalah?',
        options: [
          '> menambahkan di akhir file, >> menimpa isi file',
          '> menimpa isi file, >> menambahkan di akhir file',
          'Keduanya menimpa isi file tanpa perbedaan',
          '> hanya untuk stderr, >> hanya untuk stdout',
        ],
        answer: 1,
        explanation:
          'Tanda > menimpa isi file tujuan tanpa konfirmasi, sedangkan >> menambahkan output di akhir file yang sudah ada.',
        lesson: '025-melihat-dan-membuat-file-teks',
      },
      {
        id: 'rhel-text-files-q2',
        prompt: 'Redirection yang menggabungkan stdout dan stderr ke satu file yang sama adalah?',
        options: [
          'perintah > file 2>&1',
          'perintah 2> file > file',
          'perintah >> file 1>&2',
          'perintah | file 2>&1',
        ],
        answer: 0,
        explanation:
          '2>&1 mengarahkan stderr ke tujuan yang sama dengan stdout, sehingga keduanya tertulis ke file yang sama.',
        lesson: '025-melihat-dan-membuat-file-teks',
      },
      {
        id: 'rhel-text-files-q3',
        prompt: 'Dalam mode normal vim, rangkaian tombol untuk menyimpan lalu keluar dari editor adalah?',
        options: [
          ':wq',
          ':q!',
          'Ctrl+S lalu Ctrl+Q',
          'dd lalu :x',
        ],
        answer: 0,
        explanation:
          'Perintah :wq menulis perubahan ke file lalu keluar. :q! keluar tanpa menyimpan perubahan.',
        lesson: '026-edit-file-dengan-vim',
      },
      {
        id: 'rhel-text-files-q4',
        prompt: 'Anda berada di mode normal vim dan ingin masuk mode insert untuk mulai mengetik teks. Tombol yang tepat adalah?',
        options: [
          'Esc',
          ':',
          'i',
          'u',
        ],
        answer: 2,
        explanation:
          'Tombol i di mode normal memindahkan kursor ke mode insert sehingga teks dapat diketik. Esc kembali ke mode normal.',
        lesson: '026-edit-file-dengan-vim',
      },
    ],
  },
};
