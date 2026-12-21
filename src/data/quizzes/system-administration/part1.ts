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
          'Karena RHEL 9 hanya boleh dipakai di laboratorium dan tidak untuk server produksi sungguhan',
          'Karena RHEL 9 mendukung siklus hidup panjang, pembaruan terukur, dan dukungan komersial',
          'Karena RHEL 9 tidak memiliki repositori resmi sehingga paket sistem tidak pernah berubah',
          'Karena RHEL 9 hanya dapat dijalankan lewat antarmuka grafis tanpa akses command line',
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
          'yum-config-manager',
          'rhn_register --auto',
          'subscription-manager',
          'systemctl enable',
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
          'Hanya perusahaan besar dengan ratusan server produksi yang membutuhkan dukungan prioritas',
          'Hanya sekolah atau kampus yang membeli lisensi kelas untuk laboratorium komputer',
          'Pengguna perorangan yang ingin belajar RHEL dengan sedikit sistem dan tanpa biaya',
          'Siapa pun yang membutuhkan dukungan prioritas 24 jam untuk server produksi yang kritis',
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
          'Membuat snapshot bersih setelah instalasi agar sistem mudah dikembalikan saat latihan',
          'Mematikan seluruh layanan jaringan agar tidak ada paket baru yang terpasang selama latihan',
          'Mengubah semua file konfigurasi sistem tanpa mencatat perubahan yang telah dilakukan',
          'Menghapus akun root dan menonaktifkan akses konsol agar latihan berjalan tanpa gangguan',
        ],
        answer: 0,
        explanation:
          'Snapshot bersih memungkinkan Anda mengulang latihan dari kondisi awal dengan cepat tanpa memasang ulang sistem operasi.',
        lesson: '001-lab-rhel-9',
      },
      {
        id: 'rhel-intro-q5',
        prompt: 'Apa tujuan utama membuat snapshot di hypervisor sebelum mengubah konfigurasi penting di lab?',
        options: [
          'Agar sistem cepat kembali ke kondisi awal jika perubahan latihan menyebabkan kegagalan',
          'Agar isi disk virtual otomatis tercadang ke penyimpanan eksternal setiap hari',
          'Agar file konfigurasi asli tersalin dengan akhiran .bak di direktori yang sama',
          'Agar riwayat perintah shell tersimpan permanen meskipun sesi terminal ditutup',
        ],
        answer: 0,
        explanation:
          'Snapshot memungkinkan rollback cepat ke kondisi sebelum perubahan sehingga latihan yang gagal tidak perlu memasang ulang sistem.',
        lesson: '002-kebiasaan-kerja-di-lab',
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
          'dnf otomatis mendaftarkan sistem ke Red Hat lalu memasang paket yang diminta',
          'dnf memasang paket dari repositori pihak ketiga secara default meski belum terdaftar',
          'Paket tetap terpasang dan bisa dijalankan, tetapi pembaruannya tidak akan pernah tersedia',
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
      {
        id: 'rhel-get-started-q5',
        prompt: 'Apa fungsi utama Extended Update Support (EUS) pada siklus hidup RHEL 9?',
        options: [
          'Memperpanjang dukungan untuk semua rilis minor sekaligus tanpa perlu pendaftaran ulang',
          'Memperpanjang dukungan untuk rilis minor tertentu agar tim dapat bertahan lebih lama',
          'Menggantikan fase pemeliharaan penuh sehingga pembaruan fitur berhenti lebih awal',
          'Memberikan dukungan gratis untuk beban kerja produksi tanpa hak langganan aktif',
        ],
        answer: 1,
        explanation:
          'EUS memperpanjang dukungan untuk rilis minor tertentu yang sudah diuji, dan tidak semua minor otomatis mendapatkannya.',
        lesson: '007-edisi-dan-dukungan-rhel',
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
      {
        id: 'rhel-command-line-q5',
        prompt: 'Kode keluar apa yang menunjukkan bahwa sebuah perintah di shell selesai dengan sukses?',
        options: [
          'Kode 1 karena shell memakai angka satu untuk menandai keberhasilan',
          'Kode 127 karena shell mencatat perintah yang berhasil dijalankan',
          'Kode 0 karena nol berarti perintah berhasil tanpa masalah',
          'Kode 255 karena shell membulatkan status sukses ke batas atas',
        ],
        answer: 2,
        explanation:
          'Setiap proses mengembalikan kode keluar 0 sampai 255; kode 0 berarti berhasil, sedangkan kode bukan nol menandakan masalah atau hasil khusus.',
        lesson: '012-exit-code-dan-alur-perintah',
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
          'cp memindahkan file sehingga nama lama hilang, sedangkan mv menyalin file ke lokasi baru',
          'mv hanya bekerja untuk direktori, sedangkan cp hanya bekerja untuk file biasa saja',
          'cp selalu menimpa file tanpa izin, sedangkan mv selalu meminta konfirmasi sebelum bertindak',
          'mv memindahkan file sehingga nama lama tidak ada lagi, sedangkan cp tetap menyimpan sumbernya',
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
          'Hard link dapat menunjuk ke direktori yang berbeda selama berada di filesystem yang sama',
          'Hard link menunjuk inode yang sama dan hanya bisa dibuat dalam filesystem yang sama',
          'Hard link ditampilkan dengan tanda panah pada keluaran perintah ls -l di terminal',
          'Hard link akan rusak jika salah satu nama dihapus, sedangkan data aslinya tetap utuh',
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
      {
        id: 'rhel-files-q5',
        prompt: 'Mengapa direktori kerja saat ini sebaiknya tidak ditambahkan ke variabel PATH?',
        options: [
          'Karena variabel PATH hanya menerima direktori absolut yang diawali dengan tanda garis miring',
          'Karena penambahan titik akan menonaktifkan seluruh perintah sistem yang ada di /usr/bin',
          'Karena shell tidak mendukung penulisan path relatif di dalam variabel PATH pada RHEL 9',
          'Karena file di direktori kerja yang tidak dikenal bisa ikut dieksekusi saat namanya diketik',
        ],
        answer: 3,
        explanation:
          'Shell mencari perintah di setiap direktori PATH secara berurutan, sehingga file tak dikenal di direktori kerja bisa ikut dieksekusi lebih dulu.',
        lesson: '017-manajemen-path-dan-file-aman',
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
          'Menghapus semua log dan file konfigurasi lama agar sistem berjalan lebih cepat kembali',
          'Menginstal ulang paket yang rusak secara otomatis lalu memulai ulang semua layanan',
          'Mengirim email langsung ke tim dukungan Red Hat tanpa melampirkan file atau data',
          'Mengumpulkan informasi konfigurasi, log, dan status sistem ke dalam arsip untuk dianalisis',
        ],
        answer: 3,
        explanation:
          'sos report mengumpulkan data diagnostik sistem dalam satu arsip agar dukungan teknis dapat menganalisis masalah tanpa banyak pertanyaan berulang.',
        lesson: '021-support-dan-bertanya-efektif',
      },
      {
        id: 'rhel-help-q5',
        prompt: 'Pesan "No space left on device" pada sistem RHEL paling tepat diperiksa menggunakan perintah apa?',
        options: [
          'df -h dan df -i untuk memeriksa ruang serta inode, lalu du untuk mencari file besar',
          'ls -l dan namei -l untuk memeriksa izin file serta kepemilikan direktori terkait',
          'ss -tulpn untuk memeriksa port yang sedang dipakai proses lain di sistem',
          'echo $PATH dan rpm -q untuk memastikan paket serta lokasi perintah sudah benar',
        ],
        answer: 0,
        explanation:
          'Pesan tersebut menandakan ruang atau inode habis, sehingga df -h dan df -i dipakai lebih dulu, lalu du untuk menemukan file berukuran besar.',
        lesson: '022-membaca-error-dan-mencari-solusi',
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
      {
        id: 'rhel-text-files-q5',
        prompt: 'Mengapa daftar perlu diurutkan dengan sort sebelum memakai uniq untuk menangani duplikat?',
        options: [
          'Karena sort menghapus baris kosong yang dapat mengganggu pembacaan uniq',
          'Karena uniq tidak dapat membaca file yang belum diubah urutan barisnya',
          'Karena uniq hanya mendeteksi baris duplikat yang letaknya berdekatan dalam file',
          'Karena sort mengubah semua huruf menjadi kecil agar duplikat mudah dikenali',
        ],
        answer: 2,
        explanation:
          'uniq hanya membandingkan baris yang berdekatan, sehingga data harus diurutkan dulu dengan sort agar semua duplikat terdeteksi.',
        lesson: '027-membandingkan-dan-merapikan-teks',
      },
    ],
  },
};
