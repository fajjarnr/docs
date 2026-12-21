import type { ChapterQuiz } from '../types';
import { extraQuestions } from './extra-questions';

export const sysadminLessonQuizzes: Record<string, ChapterQuiz> = {
  '004-kuis-memulai-red-hat-enterprise-linux': {
    chapterId: 'rhel-get-started',
    title: 'Kuis: Memulai Red Hat Enterprise Linux',
    questions: [
      {
        id: '004-kuis-memulai-red-hat-enterprise-linux-q1',
        prompt: 'Komponen inti apa yang mengelola sumber daya perangkat keras dan dipakai bersama oleh semua distribusi Linux?',
        options: [
          'Kernel Linux',
          'Shell Bash',
          'Manajer paket DNF',
          'Server grafis Xorg',
        ],
        answer: 0,
        explanation:
          'Kernel Linux mengelola proses, memori, dan perangkat keras sehingga menjadi inti dari setiap distribusi Linux.',
        lesson: '003-apa-itu-linux',
      },
      {
        id: '004-kuis-memulai-red-hat-enterprise-linux-q2',
        prompt: 'Apa yang membedakan Red Hat Enterprise Linux dari distribusi komunitas seperti Fedora?',
        options: [
          'Kernel yang ditulis ulang khusus tanpa kode Linux',
          'Rilis terencana dengan dukungan komersial jangka panjang',
          'Antarmuka grafis tanpa akses command line sama sekali',
          'Repositori dengan paket yang tidak pernah diperbarui',
        ],
        answer: 1,
        explanation:
          'RHEL mengikuti siklus rilis terencana dengan dukungan komersial dan pembaruan terukur untuk beban kerja produksi.',
        lesson: '003-apa-itu-linux',
      },
      {
        id: '004-kuis-memulai-red-hat-enterprise-linux-q3',
        prompt: 'Layanan apa yang disediakan langganan Red Hat di Customer Portal bagi sistem yang sudah terdaftar?',
        options: [
          'Penggantian semua aplikasi pihak ketiga tanpa biaya',
          'Pembuatan akun user lokal otomatis di tiap server',
          'Akses dokumentasi, basis pengetahuan, dan pembaruan paket',
          'Dukungan jaringan gratis untuk semua aplikasi komersial',
        ],
        answer: 2,
        explanation:
          'Langganan memberikan akses dokumentasi, basis pengetahuan, pembaruan paket, dan repositori resmi sesuai hak sistem.',
        lesson: '003-apa-itu-linux',
      },
      {
        id: '004-kuis-memulai-red-hat-enterprise-linux-q4',
        prompt: 'Apa arti lisensi sumber terbuka bagi pengguna distribusi Linux?',
        options: [
          'Perangkat lunak hanya boleh dipakai di komputer pribadi',
          'Kode sumber tertutup tetapi dapat dipakai tanpa biaya',
          'Setiap pengguna wajib membeli lisensi ulang setiap tahun',
          'Kode sumber boleh dipelajari, diubah, lalu disebarkan',
        ],
        answer: 3,
        explanation:
          'Lisensi sumber terbuka memberi kebebasan mempelajari, mengubah, dan menyebarkan kode sumber dengan tetap mematuhi syarat lisensinya.',
        lesson: '003-apa-itu-linux',
      },
      ...(extraQuestions['004-kuis-memulai-red-hat-enterprise-linux'] ?? []),
    ],
  },
  '007-kuis-mengakses-command-line': {
    chapterId: 'rhel-command-line',
    title: 'Kuis: Mengakses Command Line',
    questions: [
      {
        id: '007-kuis-mengakses-command-line-q1',
        prompt: 'Apa fungsi shell seperti Bash saat pengguna menjalankan perintah di terminal?',
        options: [
          'Menafsirkan perintah lalu meminta kernel menjalankannya',
          'Menggambar jendela terminal dan mengatur tampilan desktop',
          'Menyimpan pengaturan jaringan di direktori /etc',
          'Menjalankan layanan latar belakang saat sistem boot',
        ],
        answer: 0,
        explanation:
          'Shell menerjemahkan baris perintah menjadi permintaan ke kernel, lalu menampilkan hasilnya di terminal.',
        lesson: '010-menjalankan-perintah-dengan-shell-bash',
      },
      {
        id: '007-kuis-mengakses-command-line-q2',
        prompt: 'Perintah apa yang dipakai untuk login sebagai user lain dari command line jika Anda mengetahui password user tersebut?',
        options: [
          'sudo login',
          'su - nama_user',
          'ssh nama_user',
          'systemctl login nama_user',
        ],
        answer: 1,
        explanation:
          'Perintah su dengan tanda hubung membuka shell login user tujuan setelah password user itu dimasukkan.',
        lesson: '006-mengakses-command-line',
      },
      {
        id: '007-kuis-mengakses-command-line-q3',
        prompt: 'Kapan akses command line melalui SSH ke server RHEL 9 dapat digunakan?',
        options: [
          'Hanya saat server berada dalam mode pemulihan darurat',
          'Hanya jika server tidak memiliki antarmuka grafis terpasang',
          'Selama layanan sshd berjalan dan port terbuka di firewall',
          'Setelah semua layanan grafis dihentikan secara manual',
        ],
        answer: 2,
        explanation:
          'Koneksi SSH bekerja saat layanan sshd aktif, jaringan dapat dijangkau, dan port SSH diizinkan firewall.',
        lesson: '008-mengakses-command-line-dari-desktop',
      },
      {
        id: '007-kuis-mengakses-command-line-q4',
        prompt: 'Apa kegunaan tombol Tab saat mengetik nama perintah atau path di shell Bash?',
        options: [
          'Menghapus riwayat perintah sebelumnya',
          'Mengulang perintah terakhir yang dijalankan',
          'Menghentikan perintah yang sedang berjalan',
          'Melengkapi nama perintah atau path otomatis',
        ],
        answer: 3,
        explanation:
          'Fitur completion pada Bash melengkapi nama perintah, berkas, atau direktori secara otomatis ketika Tab ditekan.',
        lesson: '010-menjalankan-perintah-dengan-shell-bash',
      },
      ...(extraQuestions['007-kuis-mengakses-command-line'] ?? []),
    ],
  },
  '011-kuis-menjalankan-perintah-dengan-shell-bash': {
    chapterId: 'rhel-command-line',
    title: 'Kuis: Menjalankan Perintah dengan Shell Bash',
    questions: [
      {
        id: '011-kuis-menjalankan-perintah-dengan-shell-bash-q1',
        prompt: 'Dalam perintah ls -l /home, bagian -l berfungsi sebagai apa?',
        options: [
          'Opsi yang mengubah format keluaran perintah',
          'Argumen yang menunjuk direktori tujuan',
          'Nama perintah utama yang dijalankan shell',
          'Variabel lingkungan yang menyimpan path',
        ],
        answer: 0,
        explanation:
          'Tanda hubung diikuti huruf adalah opsi yang mengatur perilaku perintah ls, dalam hal ini menampilkan format panjang.',
        lesson: '010-menjalankan-perintah-dengan-shell-bash',
      },
      {
        id: '011-kuis-menjalankan-perintah-dengan-shell-bash-q2',
        prompt: 'Bagaimana menulis argumen berisi spasi agar dianggap satu argumen oleh shell?',
        options: [
          'Membungkusnya dengan tanda kutip tunggal atau ganda',
          'Menuliskan tanda seru di depan setiap kata',
          'Memisahkan setiap kata dengan titik koma',
          'Mengakhiri argumen dengan tanda ampersand',
        ],
        answer: 0,
        explanation:
          'Tanda kutip mencegah shell memecah teks pada spasi sehingga seluruh teks dikirim sebagai satu argumen.',
        lesson: '010-menjalankan-perintah-dengan-shell-bash',
      },
      {
        id: '011-kuis-menjalankan-perintah-dengan-shell-bash-q3',
        prompt: 'Apa hasil perintah echo "$HOME" saat dijalankan di shell?',
        options: [
          'Menampilkan nama host sistem',
          'Menghapus variabel HOME dari sesi aktif',
          'Menampilkan path direktori home user saat ini',
          'Menampilkan teks $HOME tanpa ekspansi',
        ],
        answer: 2,
        explanation:
          'Tanda kutip ganda tetap mengizinkan ekspansi variabel, sehingga $HOME diganti path direktori home user.',
        lesson: '010-menjalankan-perintah-dengan-shell-bash',
      },
      {
        id: '011-kuis-menjalankan-perintah-dengan-shell-bash-q4',
        prompt: 'Perintah history berguna untuk apa di shell Bash?',
        options: [
          'Menghapus semua file di direktori home',
          'Menampilkan daftar perintah yang pernah dijalankan',
          'Menampilkan daftar proses yang berjalan',
          'Mengubah password user yang sedang aktif',
        ],
        answer: 1,
        explanation:
          'Bash menyimpan perintah yang pernah dijalankan dalam riwayat, dan perintah history menampilkan daftar tersebut.',
        lesson: '006-mengakses-command-line',
      },
      ...(extraQuestions['011-kuis-menjalankan-perintah-dengan-shell-bash'] ?? []),
    ],
  },
  '015-kuis-konsep-hierarki-filesystem-linux': {
    chapterId: 'rhel-files',
    title: 'Kuis: Konsep Hierarki Filesystem Linux',
    questions: [
      {
        id: '015-kuis-konsep-hierarki-filesystem-linux-q1',
        prompt: 'Direktori /etc pada sistem Linux umumnya menyimpan apa?',
        options: [
          'Berkas konfigurasi sistem dan layanan',
          'Data sementara yang dihapus saat boot',
          'Biner perintah yang dijalankan user',
          'Rumah direktori milik setiap user',
        ],
        answer: 0,
        explanation:
          'Direktori /etc berisi berkas konfigurasi teks untuk sistem, layanan, dan aplikasi.',
        lesson: '014-menjelaskan-konsep-hierarki-filesystem-linux',
      },
      {
        id: '015-kuis-konsep-hierarki-filesystem-linux-q2',
        prompt: 'Di direktori mana log sistem dan layanan biasanya disimpan?',
        options: ['/home', '/etc', '/var/log', '/usr/bin'],
        answer: 2,
        explanation:
          'Direktori /var/log menjadi lokasi standar untuk berkas log sistem dan layanan.',
        lesson: '014-menjelaskan-konsep-hierarki-filesystem-linux',
      },
      {
        id: '015-kuis-konsep-hierarki-filesystem-linux-q3',
        prompt: 'Apa fungsi direktori /home pada sistem Linux?',
        options: [
          'Menyimpan biner inti kernel Linux',
          'Menyimpan konfigurasi global layanan',
          'Menyimpan akses langsung ke perangkat keras',
          'Menyimpan berkas pribadi milik tiap user',
        ],
        answer: 3,
        explanation:
          'Setiap user biasa biasanya memiliki direktori pribadi di bawah /home untuk menyimpan berkas dan pengaturannya.',
        lesson: '014-menjelaskan-konsep-hierarki-filesystem-linux',
      },
      {
        id: '015-kuis-konsep-hierarki-filesystem-linux-q4',
        prompt: 'Mana contoh path absolut pada filesystem Linux?',
        options: [
          'home/user/dokumen',
          '../dokumen/laporan',
          '/home/user/dokumen',
          './dokumen/laporan',
        ],
        answer: 2,
        explanation:
          'Path absolut selalu dimulai dari direktori root dengan garis miring di awal, sehingga tidak bergantung direktori kerja.',
        lesson: '016-menentukan-file-berdasarkan-nama',
      },
      ...(extraQuestions['015-kuis-konsep-hierarki-filesystem-linux'] ?? []),
    ],
  },
  '017-kuis-menentukan-file-berdasarkan-nama': {
    chapterId: 'rhel-files',
    title: 'Kuis: Menentukan File Berdasarkan Nama',
    questions: [
      {
        id: '017-kuis-menentukan-file-berdasarkan-nama-q1',
        prompt: 'Perintah apa yang menampilkan nama file di direktori saat ini yang berakhiran .txt?',
        options: ['ls *.txt', 'ls ?.txt', 'ls .txt*', 'ls [.txt]'],
        answer: 0,
        explanation:
          'Tanda bintang cocok dengan nol atau lebih karakter apa pun, sehingga *.txt mencocokkan semua nama berekstensi .txt.',
        lesson: '022-mencocokkan-nama-file-dengan-ekspansi-shell',
      },
      {
        id: '017-kuis-menentukan-file-berdasarkan-nama-q2',
        prompt: 'Jika Anda berada di /home/user, path relatif mana yang menunjuk /tmp/laporan?',
        options: [
          '/tmp/laporan',
          '../../tmp/laporan',
          './tmp/laporan',
          '../tmp/laporan',
        ],
        answer: 1,
        explanation:
          'Dua tingkat ke atas dari /home/user mencapai root, lalu masuk ke tmp untuk menuju /tmp/laporan.',
        lesson: '016-menentukan-file-berdasarkan-nama',
      },
      {
        id: '017-kuis-menentukan-file-berdasarkan-nama-q3',
        prompt: 'Pola glob tanda tanya pada nama file mewakili apa?',
        options: [
          'Satu karakter apa pun pada posisinya',
          'Nol atau lebih karakter apa pun',
          'Hanya karakter huruf kecil',
          'Hanya angka pada posisi itu',
        ],
        answer: 0,
        explanation:
          'Tanda tanya mencocokkan tepat satu karakter, sedangkan bintang mencocokkan sejumlah karakter.',
        lesson: '022-mencocokkan-nama-file-dengan-ekspansi-shell',
      },
      {
        id: '017-kuis-menentukan-file-berdasarkan-nama-q4',
        prompt: 'Anda ingin memindahkan berkas laporan.txt ke direktori arsip. Perintah mana yang tepat?',
        options: [
          'cp laporan.txt arsip/',
          'rm laporan.txt arsip/',
          'mv laporan.txt arsip/',
          'ln laporan.txt arsip/',
        ],
        answer: 2,
        explanation:
          'Perintah mv memindahkan atau mengganti nama berkas, sehingga laporan.txt berpindah ke direktori arsip.',
        lesson: '018-mengelola-file-dengan-alat-command-line',
      },
      ...(extraQuestions['017-kuis-menentukan-file-berdasarkan-nama'] ?? []),
    ],
  },
  '023-kuis-ekspansi-shell': {
    chapterId: 'rhel-files',
    title: 'Kuis: Ekspansi Shell',
    questions: [
      {
        id: '023-kuis-ekspansi-shell-q1',
        prompt: 'Ekspansi tilde di shell Bash akan diganti menjadi apa?',
        options: [
          'Path direktori home user saat ini',
          'Path direktori root pada sistem',
          'Nama host dari sistem yang aktif',
          'Nilai variabel lingkungan PATH',
        ],
        answer: 0,
        explanation:
          'Tilde pada awal kata diekspansi shell menjadi path direktori home milik user yang sedang menjalankan shell.',
        lesson: '022-mencocokkan-nama-file-dengan-ekspansi-shell',
      },
      {
        id: '023-kuis-ekspansi-shell-q2',
        prompt: 'Apa hasil ekspansi perintah echo file{1,2}.txt?',
        options: [
          'file{1,2}.txt',
          'file1.txt file2.txt',
          'file1.txt',
          'file12.txt',
        ],
        answer: 1,
        explanation:
          'Brace expansion membuat kombinasi terpisah untuk setiap item dalam kurung kurawal, lalu shell mengirim keduanya ke echo.',
        lesson: '022-mencocokkan-nama-file-dengan-ekspansi-shell',
      },
      {
        id: '023-kuis-ekspansi-shell-q3',
        prompt: 'Pola bintang dalam ekspansi nama file cocok dengan apa?',
        options: [
          'Satu karakter saja',
          'Hanya karakter angka',
          'Nol atau lebih karakter apa pun',
          'Hanya berkas tersembunyi',
        ],
        answer: 2,
        explanation:
          'Pathname expansion mengganti pola bintang dengan daftar nama yang cocok, termasuk nol karakter sebelum atau sesudahnya.',
        lesson: '022-mencocokkan-nama-file-dengan-ekspansi-shell',
      },
      {
        id: '023-kuis-ekspansi-shell-q4',
        prompt: 'Ekspansi $(date) dalam perintah shell akan diganti dengan apa?',
        options: [
          'Nama user yang sedang login saat ini',
          'Hasil eksekusi perintah di dalam kurung',
          'Path absolut direktori kerja saat ini',
          'Kode keluar perintah terakhir yang dijalankan',
        ],
        answer: 1,
        explanation:
          'Command substitution menjalankan perintah di dalam tanda kurung dan mengganti ekspresinya dengan keluaran perintah tersebut.',
        lesson: '018-mengelola-file-dengan-alat-command-line',
      },
      ...(extraQuestions['023-kuis-ekspansi-shell'] ?? []),
    ],
  },
  '031-kuis-redirection-output': {
    chapterId: 'rhel-text-files',
    title: 'Kuis: Redirection Output',
    questions: [
      {
        id: '031-kuis-redirection-output-q1',
        prompt: 'Simbol > pada perintah echo halo > file.txt berfungsi untuk apa?',
        options: [
          'Mengganti isi file.txt dengan output perintah',
          'Menambahkan output ke akhir file.txt',
          'Mengalihkan pesan error ke layar',
          'Mengirim output ke proses lain',
        ],
        answer: 0,
        explanation:
          'Redirection dengan satu tanda lebih membuat atau menimpa isi berkas tujuan dengan keluaran standar perintah.',
        lesson: '030-mengalihkan-output-ke-file-atau-program',
      },
      {
        id: '031-kuis-redirection-output-q2',
        prompt: 'Perintah echo baris >> catatan.txt melakukan apa?',
        options: [
          'Menimpa isi catatan.txt menjadi satu baris',
          'Menambahkan baris di akhir catatan.txt',
          'Membaca isi catatan.txt lalu menampilkannya',
          'Menghapus catatan.txt setelah selesai ditulis',
        ],
        answer: 1,
        explanation:
          'Dua tanda lebih membuka berkas dalam mode tambah sehingga keluaran baru ditulis di akhir tanpa menghapus isi lama.',
        lesson: '030-mengalihkan-output-ke-file-atau-program',
      },
      {
        id: '031-kuis-redirection-output-q3',
        prompt: 'Bagaimana mengalihkan hanya pesan error sebuah perintah ke file error.log?',
        options: [
          'perintah > error.log',
          'perintah < error.log',
          'perintah 2> error.log',
          'perintah | error.log',
        ],
        answer: 2,
        explanation:
          'Nomor 2 menunjuk stderr, sehingga 2> hanya mengalihkan pesan kesalahan ke berkas tujuan.',
        lesson: '030-mengalihkan-output-ke-file-atau-program',
      },
      {
        id: '031-kuis-redirection-output-q4',
        prompt: 'Variabel PATH menentukan apa saat Anda mengetik nama perintah di shell?',
        options: [
          'Daftar direktori yang dicari shell untuk menemukan perintah',
          'Nama berkas konfigurasi shell yang dibaca saat login',
          'Alamat server DNS yang dipakai sistem untuk resolusi',
          'Daftar user yang diizinkan menjalankan perintah tersebut',
        ],
        answer: 0,
        explanation:
          'Shell menelusuri direktori yang tercantum di PATH secara berurutan untuk menemukan biner perintah yang diketik.',
        lesson: '034-mengubah-lingkungan-shell',
      },
      ...(extraQuestions['031-kuis-redirection-output'] ?? []),
    ],
  },
  '039-kuis-konsep-user-dan-grup': {
    chapterId: 'rhel-users',
    title: 'Kuis: Konsep User dan Grup',
    questions: [
      {
        id: '039-kuis-konsep-user-dan-grup-q1',
        prompt: 'Berkas mana yang menyimpan daftar akun user lokal beserta UID, GID, dan shell login?',
        options: ['/etc/shadow', '/etc/passwd', '/etc/group', '/etc/login.defs'],
        answer: 1,
        explanation:
          'Berkas /etc/passwd memuat satu baris per akun berisi nama user, UID, GID, deskripsi, direktori home, dan shell login.',
        lesson: '038-menjelaskan-konsep-user-dan-grup',
      },
      {
        id: '039-kuis-konsep-user-dan-grup-q2',
        prompt: 'Di berkas mana hash password user lokal disimpan?',
        options: ['/etc/passwd', '/etc/group', '/etc/shadow', '/etc/sudoers'],
        answer: 2,
        explanation:
          'Hash password disimpan terpisah di /etc/shadow yang hanya dapat dibaca oleh root dan layanan tertentu.',
        lesson: '046-mengelola-password-user',
      },
      {
        id: '039-kuis-konsep-user-dan-grup-q3',
        prompt: 'Apa fungsi grup utama atau primary group milik seorang user?',
        options: [
          'Grup yang menentukan kepemilikan berkas baru user',
          'Grup yang hanya boleh dibaca oleh akun root',
          'Grup yang selalu berisi seluruh user sistem',
          'Grup yang tidak dapat diubah oleh administrator',
        ],
        answer: 0,
        explanation:
          'Grup utama tercatat pada entri user di /etc/passwd dan dipakai sebagai pemilik grup defaults untuk berkas baru.',
        lesson: '044-mengelola-akun-grup-lokal',
      },
      {
        id: '039-kuis-konsep-user-dan-grup-q4',
        prompt: 'Perintah apa yang menampilkan UID, GID, dan grup tambahan milik user?',
        options: ['id', 'who', 'usermod', 'groupset'],
        answer: 0,
        explanation:
          'Perintah id menampilkan identitas user, termasuk UID, GID utama, dan daftar grup yang diikuti.',
        lesson: '038-menjelaskan-konsep-user-dan-grup',
      },
      ...(extraQuestions['039-kuis-konsep-user-dan-grup'] ?? []),
    ],
  },
  '051-kuis-permission-filesystem-linux': {
    chapterId: 'rhel-permissions',
    title: 'Kuis: Permission Filesystem Linux',
    questions: [
      {
        id: '051-kuis-permission-filesystem-linux-q1',
        prompt: 'Dalam mode permission rwxr-xr--, akses apa yang dimiliki grup pemilik berkas?',
        options: [
          'Baca dan tulis saja',
          'Baca dan eksekusi',
          'Baca saja',
          'Tulis dan eksekusi',
        ],
        answer: 1,
        explanation:
          'Tiga karakter kedua adalah r-x yang berarti grup pemilik boleh membaca dan menjalankan berkas.',
        lesson: '050-menafsirkan-permission-filesystem-linux',
      },
      {
        id: '051-kuis-permission-filesystem-linux-q2',
        prompt: 'Mode numerik 755 setara dengan permission apa?',
        options: ['rwxr-xr-x', 'rwxrwxrwx', 'rw-r--r--', 'r-xr--r--'],
        answer: 0,
        explanation:
          'Angka 7 adalah rwx, 5 adalah r-x, sehingga 755 menjadi rwxr-xr-x untuk pemilik, grup, dan lainnya.',
        lesson: '050-menafsirkan-permission-filesystem-linux',
      },
      {
        id: '051-kuis-permission-filesystem-linux-q3',
        prompt: 'Nilai umask 022 menghasilkan permission default apa untuk berkas baru?',
        options: ['rwxr-xr-x', 'r--r--r--', 'rw-r--r--', 'rw-rw-r--'],
        answer: 2,
        explanation:
          'Berkas baru mulai dari 666 lalu dikurangi umask 022 sehingga menjadi 644 atau rw-r--r--.',
        lesson: '054-mengelola-permission-default-dan-akses-file',
      },
      {
        id: '051-kuis-permission-filesystem-linux-q4',
        prompt: 'Perintah chmod u+x skrip.sh menambahkan izin apa?',
        options: [
          'Baca untuk semua user',
          'Tulis untuk grup pemilik',
          'Eksekusi untuk semua user lain',
          'Eksekusi untuk pemilik berkas',
        ],
        answer: 3,
        explanation:
          'Simbol u menunjuk pemilik berkas dan +x menambahkan izin eksekusi hanya untuk pemilik.',
        lesson: '052-mengelola-permission-file-dari-command-line',
      },
      ...(extraQuestions['051-kuis-permission-filesystem-linux'] ?? []),
    ],
  },
  '059-kuis-state-dan-siklus-proses': {
    chapterId: 'rhel-processes',
    title: 'Kuis: State dan Siklus Proses',
    questions: [
      {
        id: '059-kuis-state-dan-siklus-proses-q1',
        prompt: 'Proses dalam state zombie menandakan apa?',
        options: [
          'Proses selesai tetapi statusnya belum diambil induk',
          'Proses sedang menunggu data dari disk penyimpanan',
          'Proses dihentikan sementara oleh sinyal dari user',
          'Proses berjalan dengan prioritas paling tinggi',
        ],
        answer: 0,
        explanation:
          'Proses zombie sudah selesai tetapi masih ada di tabel proses sampai proses induk membaca status keluarnya.',
        lesson: '058-state-dan-siklus-hidup-proses',
      },
      {
        id: '059-kuis-state-dan-siklus-proses-q2',
        prompt: 'Mengapa SIGKILL dipakai sebagai upaya terakhir untuk menghentikan proses?',
        options: [
          'Karena hanya menghentikan proses sementara lalu melanjutkan lagi',
          'Karena meminta proses menyimpan seluruh data sebelum berhenti',
          'Karena proses tidak dapat menangkapnya dan langsung dihentikan',
          'Karena mengubah prioritas proses menjadi paling rendah di sistem',
        ],
        answer: 2,
        explanation:
          'SIGKILL tidak dapat ditangkap atau diabaikan proses, sehingga proses langsung dihentikan tanpa sempat membersihkan sumber daya.',
        lesson: '062-menghentikan-proses',
      },
      {
        id: '059-kuis-state-dan-siklus-proses-q3',
        prompt: 'Perintah apa yang melanjutkan job yang dihentikan sementara ke latar belakang?',
        options: ['fg', 'bg', 'jobs', 'ps'],
        answer: 1,
        explanation:
          'Perintah bg melanjutkan job yang tertunda agar berjalan di latar belakang tanpa menempati terminal.',
        lesson: '060-mengontrol-job',
      },
      {
        id: '059-kuis-state-dan-siklus-proses-q4',
        prompt: 'Perintah apa yang menampilkan daftar proses secara interaktif dan memperbarui tampilan berkala?',
        options: ['ps', 'free', 'uptime', 'top'],
        answer: 3,
        explanation:
          'Perintah top memperbarui daftar proses beserta pemakaian CPU dan memori secara berkala hingga dihentikan.',
        lesson: '064-memantau-aktivitas-proses',
      },
      ...(extraQuestions['059-kuis-state-dan-siklus-proses'] ?? []),
    ],
  },
  '083-kuis-konsep-jaringan': {
    chapterId: 'rhel-networking',
    title: 'Kuis: Konsep Jaringan',
    questions: [
      {
        id: '083-kuis-konsep-jaringan-q1',
        prompt: 'Notasi /24 pada alamat 192.168.1.0/24 menunjukkan apa?',
        options: [
          '24 bit pertama adalah bagian network',
          '24 host dapat terhubung dalam satu waktu',
          '24 alamat gateway tersedia di subnet',
          '24 bit terakhir menentukan nomor port',
        ],
        answer: 0,
        explanation:
          'Notasi CIDR /24 berarti 24 bit pertama dari alamat IPv4 menjadi bagian network dan sisanya untuk host.',
        lesson: '082-menjelaskan-konsep-jaringan',
      },
      {
        id: '083-kuis-konsep-jaringan-q2',
        prompt: 'Fungsi utama DNS dalam jaringan adalah apa?',
        options: [
          'Menetapkan alamat IP fisik ke perangkat',
          'Menerjemahkan nama host menjadi alamat IP',
          'Mengenkripsi paket data antarhost',
          'Mengatur prioritas antrian paket data',
        ],
        answer: 1,
        explanation:
          'DNS memetakan nama host yang mudah diingat ke alamat IP yang dipakai untuk menghubungi layanan.',
        lesson: '082-menjelaskan-konsep-jaringan',
      },
      {
        id: '083-kuis-konsep-jaringan-q3',
        prompt: 'Apa fungsi gateway default pada konfigurasi jaringan host?',
        options: [
          'Menyimpan daftar nama host tiap perangkat',
          'Membatasi port yang boleh dibuka firewall',
          'Meneruskan paket ke tujuan di luar subnet lokal',
          'Mengatur kecepatan tautan jaringan fisik',
        ],
        answer: 2,
        explanation:
          'Gateway default adalah router yang menjadi tujuan paket ketika alamat tujuan berada di luar jaringan lokal host.',
        lesson: '082-menjelaskan-konsep-jaringan',
      },
      {
        id: '083-kuis-konsep-jaringan-q4',
        prompt: 'Perintah apa untuk memeriksa alamat IP dan status antarmuka jaringan di RHEL 9?',
        options: ['ip addr', 'netstat -r', 'ss -lnt', 'hostnamectl'],
        answer: 0,
        explanation:
          'Perintah ip addr menampilkan alamat IP, status antarmuka, dan alamat MAC pada sistem modern.',
        lesson: '084-memvalidasi-konfigurasi-jaringan',
      },
      ...(extraQuestions['083-kuis-konsep-jaringan'] ?? []),
    ],
  },
  '095-kuis-registrasi-sistem': {
    chapterId: 'rhel-packages',
    title: 'Kuis: Registrasi Sistem',
    questions: [
      {
        id: '095-kuis-registrasi-sistem-q1',
        prompt: 'Perintah apa untuk mendaftarkan sistem RHEL 9 ke langganan Red Hat?',
        options: [
          'subscription-manager register',
          'dnf register',
          'systemctl enable subscription',
          'rhn_register --now',
        ],
        answer: 0,
        explanation:
          'Perintah subscription-manager register mengaitkan sistem dengan akun Red Hat dan langganan yang dimiliki.',
        lesson: '094-mendaftarkan-sistem-untuk-dukungan-red-hat',
      },
      {
        id: '095-kuis-registrasi-sistem-q2',
        prompt: 'Apa langkah berikutnya setelah mendaftarkan sistem ke Red Hat agar dnf dapat memasang paket?',
        options: [
          'Menambahkan semua repo komunitas tanpa syarat',
          'Melampirkan langganan dan mengaktifkan repositori yang sesuai',
          'Menjalankan ulang kernel dengan parameter khusus',
          'Menghapus berkas di /etc/yum.repos.d terlebih dahulu',
        ],
        answer: 1,
        explanation:
          'Setelah registrasi, langganan dilampirkan dan repositori yang berhak diakses diaktifkan untuk dipakai dnf.',
        lesson: '094-mendaftarkan-sistem-untuk-dukungan-red-hat',
      },
      {
        id: '095-kuis-registrasi-sistem-q3',
        prompt: 'Perintah apa yang menampilkan daftar repositori yang aktif di sistem?',
        options: [
          'rpm -qa',
          'dnf list installed',
          'dnf repolist',
          'subscription-manager status',
        ],
        answer: 2,
        explanation:
          'Perintah dnf repolist menampilkan repositori yang terdaftar dan aktif beserta jumlah paketnya.',
        lesson: '100-mengaktifkan-repositori-software-dnf',
      },
      {
        id: '095-kuis-registrasi-sistem-q4',
        prompt: 'Perintah apa untuk memeriksa status langganan dan hak repositori sistem?',
        options: [
          'dnf check-update',
          'rpm -V',
          'systemctl status repos',
          'subscription-manager status',
        ],
        answer: 3,
        explanation:
          'Perintah subscription-manager status menampilkan ringkasan status langganan dan daftar repositori yang tersedia.',
        lesson: '094-mendaftarkan-sistem-untuk-dukungan-red-hat',
      },
      ...(extraQuestions['095-kuis-registrasi-sistem'] ?? []),
    ],
  },
  '105-kuis-filesystem-dan-perangkat': {
    chapterId: 'rhel-filesystems',
    title: 'Kuis: Filesystem dan Perangkat',
    questions: [
      {
        id: '105-kuis-filesystem-dan-perangkat-q1',
        prompt: 'Perintah apa untuk melihat penggunaan ruang filesystem yang sedang terpasang?',
        options: ['df -h', 'du -s', 'lsblk', 'fdisk -l'],
        answer: 0,
        explanation:
          'Perintah df -h menampilkan ukuran, pemakaian, dan sisa ruang tiap filesystem yang terpasang.',
        lesson: '104-mengidentifikasi-filesystem-dan-perangkat',
      },
      {
        id: '105-kuis-filesystem-dan-perangkat-q2',
        prompt: 'Apa fungsi perintah mount pada sistem Linux?',
        options: [
          'Memformat perangkat menjadi ext4',
          'Membuat partisi baru pada disk',
          'Memasang filesystem ke direktori tujuan',
          'Memeriksa integritas berkas sistem',
        ],
        answer: 2,
        explanation:
          'Perintah mount menggabungkan filesystem pada suatu perangkat ke direktori mount point agar isinya dapat diakses.',
        lesson: '106-mount-dan-unmount-filesystem',
      },
      {
        id: '105-kuis-filesystem-dan-perangkat-q3',
        prompt: 'Mengapa fstab sebaiknya memakai UUID alih-alih nama perangkat seperti /dev/sdb1?',
        options: [
          'Karena UUID membuat akses filesystem lebih cepat',
          'Karena UUID tetap sama meski urutan perangkat berubah',
          'Karena nama perangkat tidak didukung kernel Linux',
          'Karena UUID menghapus kebutuhan partisi disk',
        ],
        answer: 1,
        explanation:
          'UUID terikat pada filesystem, bukan pada urutan deteksi perangkat, sehingga mounting tetap konsisten setelah reboot.',
        lesson: '104-mengidentifikasi-filesystem-dan-perangkat',
      },
      {
        id: '105-kuis-filesystem-dan-perangkat-q4',
        prompt: 'Perintah apa untuk mencari berkas bernama laporan.txt di seluruh sistem?',
        options: [
          'grep -r laporan.txt /',
          'ls -R / laporan.txt',
          'whereis / laporan.txt',
          'find / -name laporan.txt',
        ],
        answer: 3,
        explanation:
          'Perintah find menelusuri direktori dan mencocokkan nama berkas dengan kriteria -name, dimulai dari direktori yang diberikan.',
        lesson: '108-menemukan-file-di-sistem',
      },
      ...(extraQuestions['105-kuis-filesystem-dan-perangkat'] ?? []),
    ],
  },
  '117-kuis-red-hat-insights': {
    chapterId: 'rhel-support',
    title: 'Kuis: Red Hat Insights',
    questions: [
      {
        id: '117-kuis-red-hat-insights-q1',
        prompt: 'Perangkat apa yang mengirim data inventaris dan diagnostik sistem ke Red Hat Insights?',
        options: [
          'insights-client',
          'diagnostic-report',
          'subscription-manager',
          'satellite-sync',
        ],
        answer: 0,
        explanation:
          'Paket insights-client mengumpulkan fakta sistem dan mengunggahnya ke layanan Red Hat Insights untuk dianalisis.',
        lesson: '116-mendeteksi-dan-menyelesaikan-masalah-dengan-red-hat-insights',
      },
      {
        id: '117-kuis-red-hat-insights-q2',
        prompt: 'Apa manfaat utama Red Hat Insights bagi administrator sistem?',
        options: [
          'Menggantikan konfigurasi firewall pada setiap server produksi',
          'Menyimpan cadangan berkas aplikasi secara otomatis setiap hari',
          'Mengelola akun user dan grup di seluruh server sekaligus',
          'Mendeteksi risiko dan memberi rekomendasi perbaikan lebih awal',
        ],
        answer: 3,
        explanation:
          'Insights menganalisis konfigurasi dan inventaris untuk menemukan risiko, lalu memberikan rekomendasi perbaikan sebelum masalah terjadi.',
        lesson: '116-mendeteksi-dan-menyelesaikan-masalah-dengan-red-hat-insights',
      },
      {
        id: '117-kuis-red-hat-insights-q3',
        prompt: 'Perintah apa untuk membuat laporan diagnostik yang dapat dikirim ke dukungan Red Hat?',
        options: [
          'journalctl --vacuum',
          'dnf history',
          'sos report',
          'systemctl rescue',
        ],
        answer: 2,
        explanation:
          'Perintah sos report mengumpulkan konfigurasi, log, dan informasi sistem ke dalam arsip untuk analisis dukungan.',
        lesson: '114-membuat-laporan-diagnostik',
      },
      {
        id: '117-kuis-red-hat-insights-q4',
        prompt: 'Bagaimana menjalankan satu perintah di server jarak jauh lewat SSH tanpa login interaktif?',
        options: [
          'ssh user@host perintah',
          'ssh user@host < perintah',
          'scp user@host perintah',
          'ssh-copy-id user@host perintah',
        ],
        answer: 0,
        explanation:
          'Bila argumen perintah ditulis setelah tujuan SSH, ssh menjalankannya di server jarak jauh lalu langsung keluar.',
        lesson: '112-menganalisis-dan-mengelola-server-jarak-jauh',
      },
      ...(extraQuestions['117-kuis-red-hat-insights'] ?? []),
    ],
  },
  '141-kuis-menjadwalkan-tugas': {
    chapterId: 'rhel-scheduling',
    title: 'Kuis: Menjadwalkan Tugas',
    questions: [
      {
        id: '141-kuis-menjadwalkan-tugas-q1',
        prompt: 'Perintah apa untuk menjadwalkan tugas yang dijalankan satu kali di masa mendatang?',
        options: ['at', 'crond', 'systemd-run --now', 'logrotate'],
        answer: 0,
        explanation:
          'Perintah at menjadwalkan perintah agar dijalankan satu kali pada waktu tertentu dan mengandalkan layanan atd.',
        lesson: '133-menjadwalkan-job-user-tertunda',
      },
      {
        id: '141-kuis-menjadwalkan-tugas-q2',
        prompt: 'Perintah apa untuk mengedit jadwal cron milik user saat ini?',
        options: [
          'crontab -l',
          'crontab -e',
          'cronedit -u',
          'systemctl edit cron',
        ],
        answer: 1,
        explanation:
          'Opsi -e membuka berkas crontab user di editor agar jadwal tugas berulang dapat ditambah atau diubah.',
        lesson: '135-menjadwalkan-job-user-berulang',
      },
      {
        id: '141-kuis-menjadwalkan-tugas-q3',
        prompt: 'Dalam entri crontab 0 2 * * * perintah, kapan perintah dijalankan?',
        options: [
          'Setiap dua jam sekali',
          'Setiap tanggal 2 setiap bulan',
          'Setiap hari Senin pukul 00.00',
          'Setiap hari pukul 02.00',
        ],
        answer: 3,
        explanation:
          'Lima kolom crontab berarti menit, jam, tanggal, bulan, dan hari. Nilai 0 pada menit dan 2 pada jam berarti pukul 02.00 setiap hari.',
        lesson: '135-menjadwalkan-job-user-berulang',
      },
      {
        id: '141-kuis-menjadwalkan-tugas-q4',
        prompt: 'Apa kegunaan direktori /etc/cron.d dibandingkan crontab user?',
        options: [
          'Menyimpan log eksekusi cron harian',
          'Menyimpan jadwal cron sistem milik root dan paket',
          'Menyimpan berkas sementara yang dibersihkan otomatis',
          'Menyimpan salinan cadangan crontab user',
        ],
        answer: 1,
        explanation:
          'Berkas di /etc/cron.d berisi jadwal tugas sistem dengan kolom user pemilik dan biasanya dipasang oleh paket atau administrator.',
        lesson: '137-menjadwalkan-job-sistem-berulang',
      },
      ...(extraQuestions['141-kuis-menjadwalkan-tugas'] ?? []),
    ],
  },
  '144-kuis-arsitektur-log': {
    chapterId: 'rhel-logs',
    title: 'Kuis: Arsitektur Log',
    questions: [
      {
        id: '144-kuis-arsitektur-log-q1',
        prompt: 'Komponen apa yang mengumpulkan log dari kernel, layanan, dan proses ke systemd journal?',
        options: [
          'systemd-journald',
          'rsyslogd',
          'auditd',
          'logrotate',
        ],
        answer: 0,
        explanation:
          'systemd-journald menerima pesan log dari kernel, layanan systemd, dan proses yang mengirim ke journal.',
        lesson: '143-menjelaskan-arsitektur-log-sistem',
      },
      {
        id: '144-kuis-arsitektur-log-q2',
        prompt: 'Berkas log mana yang umum menyimpan pesan sistem umum di RHEL 9?',
        options: [
          '/var/log/secure',
          '/var/log/messages',
          '/var/log/cron',
          '/var/log/boot.log',
        ],
        answer: 1,
        explanation:
          'rsyslog menulis pesan sistem umum dari berbagai layanan ke /var/log/messages.',
        lesson: '145-membaca-file-syslog',
      },
      {
        id: '144-kuis-arsitektur-log-q3',
        prompt: 'Opsi journalctl apa untuk menampilkan log dari layanan tertentu?',
        options: [
          'journalctl -f',
          'journalctl -b',
          'journalctl -u sshd',
          'journalctl --vacuum-time=7d',
        ],
        answer: 2,
        explanation:
          'Opsi -u diikuti nama unit membatasi keluaran journalctl pada log layanan unit tersebut.',
        lesson: '147-membaca-entri-system-journal',
      },
      {
        id: '144-kuis-arsitektur-log-q4',
        prompt: 'Apa syarat agar systemd journal disimpan permanen setelah reboot?',
        options: [
          'Layanan rsyslog harus dihentikan lebih dulu',
          'Berkas /etc/machine-id harus dihapus',
          'Opsi Storage diatur ke nilai volatile',
          'Direktori /var/log/journal harus dibuat',
        ],
        answer: 3,
        explanation:
          'Dengan Storage=auto, journal menyimpan data permanen ke /var/log/journal bila direktori tersebut ada.',
        lesson: '149-menyimpan-system-journal',
      },
      ...(extraQuestions['144-kuis-arsitektur-log'] ?? []),
    ],
  },
  '216-kuis-virtual-machine': {
    chapterId: 'rhel-install',
    title: 'Kuis: Virtual Machine',
    questions: [
      {
        id: '216-kuis-virtual-machine-q1',
        prompt: 'Komponen apa yang membuat dan menjalankan virtual machine di atas host fisik?',
        options: ['Hypervisor', 'Kernel module', 'Firewall', 'Container runtime'],
        answer: 0,
        explanation:
          'Hypervisor membagi sumber daya host dan mengelola eksekusi virtual machine yang berjalan di atasnya.',
        lesson: '215-menginstal-dan-mengonfigurasi-virtual-machine',
      },
      {
        id: '216-kuis-virtual-machine-q2',
        prompt: 'Teknologi virtualisasi apa yang tersedia bawaan di RHEL 9 untuk VM berbasis kernel?',
        options: ['VirtualBox', 'KVM dengan libvirt', 'Hyper-V', 'Podman machine'],
        answer: 1,
        explanation:
          'RHEL menyertakan KVM sebagai hypervisor berbasis kernel dan libvirt sebagai lapisan manajemen virtual machine.',
        lesson: '215-menginstal-dan-mengonfigurasi-virtual-machine',
      },
      {
        id: '216-kuis-virtual-machine-q3',
        prompt: 'Berkas apa yang dipakai untuk mengotomasi instalasi RHEL 9 tanpa interaksi?',
        options: ['Preseed', 'Autoyast', 'Kickstart', 'cloud-config'],
        answer: 2,
        explanation:
          'Kickstart adalah berkas jawaban instalasi yang dipakai anaconda untuk mengotomasi seluruh proses instalasi RHEL.',
        lesson: '213-mengotomasi-instalasi-dengan-kickstart',
      },
      {
        id: '216-kuis-virtual-machine-q4',
        prompt: 'Antarmuka jaringan virtual default yang dibuat libvirt untuk VM berjenis NAT adalah apa?',
        options: ['docker0', 'lo', 'podman0', 'virbr0'],
        answer: 3,
        explanation:
          'libvirt membuat virbr0 sebagai bridge virtual untuk jaringan default yang meneruskan trafik VM dengan NAT.',
        lesson: '215-menginstal-dan-mengonfigurasi-virtual-machine',
      },
      ...(extraQuestions['216-kuis-virtual-machine'] ?? []),
    ],
  },
  '220-kuis-pengenalan-container': {
    chapterId: 'rhel-containers',
    title: 'Kuis: Pengenalan Container',
    questions: [
      {
        id: '220-kuis-pengenalan-container-q1',
        prompt: 'Apa keuntungan utama container dibandingkan virtual machine?',
        options: [
          'Berbagi kernel host sehingga lebih ringan dijalankan',
          'Setiap container menjalankan kernel sendiri secara terpisah',
          'Container tidak membutuhkan sistem berkas sama sekali',
          'Container hanya dapat berjalan di atas desktop',
        ],
        answer: 0,
        explanation:
          'Container berbagi kernel host dan hanya mengisolasi proses serta filesystem, sehingga lebih hemat sumber daya daripada VM.',
        lesson: '219-pengenalan-container',
      },
      {
        id: '220-kuis-pengenalan-container-q2',
        prompt: 'Alat apa yang menjadi runtime container default di RHEL 9 dan berjalan tanpa daemon?',
        options: ['docker', 'podman', 'containerd', 'crio'],
        answer: 1,
        explanation:
          'Podman mengelola container dan image tanpa daemon latar belakang sehingga cocok untuk RHEL 9.',
        lesson: '221-membuat-container-dengan-podman',
      },
      {
        id: '220-kuis-pengenalan-container-q3',
        prompt: 'Perintah apa untuk mengunduh image container dari registry ke sistem lokal?',
        options: ['podman push', 'podman build', 'podman pull', 'podman inspect'],
        answer: 2,
        explanation:
          'Perintah podman pull mengambil image dari registry lalu menyimpannya di penyimpanan image lokal.',
        lesson: '223-registry-image-container',
      },
      {
        id: '220-kuis-pengenalan-container-q4',
        prompt: 'Mengapa podman dapat dijalankan sebagai user biasa tanpa hak root?',
        options: [
          'Karena container rootless berbagi namespace dengan host',
          'Karena podman menonaktifkan isolasi namespace Linux',
          'Karena image rootless tidak memerlukan registry',
          'Karena podman tidak memerlukan daemon milik root',
        ],
        answer: 3,
        explanation:
          'Podman tidak memakai daemon yang berjalan sebagai root, sehingga user biasa dapat menjalankan container dengan user namespace.',
        lesson: '225-mengelola-siklus-hidup-container',
      },
      ...(extraQuestions['220-kuis-pengenalan-container'] ?? []),
    ],
  },
};
