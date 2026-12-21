import type { ChapterQuiz } from './types';

export const lfsQuizzes: Record<string, ChapterQuiz> = {
  'lfs-build': {
    chapterId: 'lfs-build',
    title: 'Persiapan dan toolchain',
    questions: [
      {
        id: 'lfs-build-q1',
        prompt: 'Pernyataan mana yang paling tepat menggambarkan Linux From Scratch (LFS)?',
        options: [
          'Distribusi siap pakai dengan repositori keamanan otomatis',
          'Alat untuk membackup sistem operasi yang sudah ada',
          'Kernel khusus yang hanya berjalan di mesin virtual',
          'Panduan merakit sistem Linux dari kode sumber, tanpa manajemen paket bawaan',
        ],
        answer: 3,
        explanation:
          'LFS adalah panduan membangun sistem Linux dari kode sumber; buku LFS tidak menyertakan manajemen paket, repositori keamanan otomatis, atau dukungan komersial.',
        lesson: '00-lfs-dan-lingkungan',
      },
      {
        id: 'lfs-build-q2',
        prompt: 'Mengapa build LFS sebaiknya dilakukan di VM atau partisi khusus?',
        options: [
          'Karena host tidak bisa menjalankan kompilasi secara bersamaan',
          'Untuk menghindari kerusakan data host akibat perintah partisi atau bootloader yang salah',
          'Karena LFS hanya mendukung UEFI',
          'Agar checksum sumber tidak perlu diverifikasi',
        ],
        answer: 1,
        explanation:
          'Bab memperingatkan bahwa salah ketik pada perintah partisi, mkfs, atau grub-install bisa menghapus data host yang tidak bisa dipulihkan, sehingga isolasi lewat VM atau partisi khusus penting.',
        lesson: '00-lfs-dan-lingkungan',
      },
      {
        id: 'lfs-build-q3',
        prompt: 'Mengapa /dev, /proc, dan /sys harus di-mount ke dalam $LFS sebelum menjalankan chroot?',
        options: [
          'Agar ukuran partisi target bertambah',
          'Karena tanpa virtual filesystem tersebut tools dan skrip build tidak berfungsi dengan benar',
          'Untuk menyalin data dari host ke sistem target',
          'Supaya bootloader bisa dipasang',
        ],
        answer: 1,
        explanation:
          'Proses di dalam chroot tetap membutuhkan /dev, /proc, dan /sys agar tools membaca perangkat, informasi proses, dan informasi kernel dengan benar.',
        lesson: '01-toolchain-dan-chroot',
      },
      {
        id: 'lfs-build-q4',
        prompt: 'Mengapa GCC perlu dibangun ulang pada pass kedua dalam toolchain sementara?',
        options: [
          'Agar kompilator memakai library C yang baru dibangun, bukan glibc host',
          'Karena pass pertama selalu gagal',
          'Untuk menambah dukungan GPU',
          'Supaya direktori $LFS/tools bisa dihapus lebih awal',
        ],
        answer: 0,
        explanation:
          'Pass kedua mengompilasi ulang GCC dengan glibc yang baru saja dibangun, sehingga toolchain sementara tidak lagi bergantung pada toolchain host.',
        lesson: '01-toolchain-dan-chroot',
      },
    ],
  },
  'lfs-system': {
    chapterId: 'lfs-system',
    title: 'Userland dan boot',
    questions: [
      {
        id: 'lfs-system-q1',
        prompt: 'Mengapa urutan build paket inti dalam buku LFS penting?',
        options: [
          'Karena buku hanya mengizinkan satu urutan dan tidak ada alasan teknis',
          'Karena paket yang lebih baru selalu lebih kecil',
          'Karena paket saling membutuhkan library, header, atau utilitas dari paket sebelumnya',
          'Agar build selesai lebih cepat',
        ],
        answer: 2,
        explanation:
          'Program dan skrip build membutuhkan library, header, serta utilitas dasar yang harus terpasang lebih dulu; melompati urutan dapat memunculkan error yang tidak berhubungan.',
        lesson: '02-paket-inti-dan-fhs',
      },
      {
        id: 'lfs-system-q2',
        prompt: 'Apa fungsi symlink /bin -> usr/bin dalam struktur FHS yang dipakai LFS?',
        options: [
          'Memisahkan biner host dari biner target',
          'Menyatukan lokasi biner ke dalam /usr agar konsisten dengan FHS',
          'Mengompresi biner untuk menghemat ruang',
          'Mengganti bootloader',
        ],
        answer: 1,
        explanation:
          'LFS mengikuti FHS dengan menyatukan /bin dan /sbin ke dalam /usr melalui symlink, sehingga biner berada di /usr/bin.',
        lesson: '02-paket-inti-dan-fhs',
      },
      {
        id: 'lfs-system-q3',
        prompt: 'Saat mengonfigurasi kernel, mengapa driver filesystem root sebaiknya dikompilasi built-in atau tersedia di initramfs?',
        options: [
          'Karena modul tidak boleh dimuat saat boot',
          'Agar ukuran kernel lebih kecil',
          'Supaya proses boot tidak gagal membaca partisi root sebelum modul bisa dimuat',
          'Karena hanya driver built-in yang mendukung UEFI',
        ],
        answer: 2,
        explanation:
          'Tanpa driver filesystem root yang tersedia saat boot, kernel tidak bisa membaca partisi root dan boot berhenti sebelum userspace berjalan.',
        lesson: '03-kernel-init-dan-boot',
      },
      {
        id: 'lfs-system-q4',
        prompt: 'Setelah mengubah /etc/fstab, cara aman untuk menguji entri sebelum reboot adalah...',
        options: [
          'Menjalankan `mount -a`',
          'Menjalankan `mkfs` pada partisi',
          'Menghapus /boot/grub/grub.cfg',
          'Menjalankan `make modules_install`',
        ],
        answer: 0,
        explanation:
          '`mount -a` mencoba me-mount semua entri fstab tanpa reboot, sehingga kesalahan konfigurasi bisa terdeteksi lebih awal.',
        lesson: '03-kernel-init-dan-boot',
      },
    ],
  },
  'lfs-maintenance': {
    chapterId: 'lfs-maintenance',
    title: 'Perawatan dan keamanan',
    questions: [
      {
        id: 'lfs-maintenance-q1',
        prompt: 'Mengapa `ldconfig` perlu dijalankan di sistem target setelah memasang library bersama baru?',
        options: [
          'Untuk mengompresi file library',
          'Untuk memperbarui cache loader dinamis agar library baru ditemukan',
          'Untuk menghapus biner lama',
          'Untuk mengaktifkan firewall',
        ],
        answer: 1,
        explanation:
          '`ldconfig` memindai direktori library dan memperbarui `/etc/ld.so.cache`, sehingga loader dinamis dapat menemukan library yang baru dipasang.',
        lesson: '04-package-tracking-dan-library',
      },
      {
        id: 'lfs-maintenance-q2',
        prompt: 'Apa yang ditunjukkan output `ldd /usr/bin/<program>`?',
        options: [
          'Daftar layanan systemd yang berjalan',
          'Aturan firewall yang aktif',
          'Library bersama yang dibutuhkan biner beserta lokasi yang ditemukan',
          'Daftar paket yang terpasang',
        ],
        answer: 2,
        explanation:
          '`ldd` menampilkan library yang dibutuhkan sebuah biner dan path asalnya; entri `not found` menandakan library belum ada atau tidak ada di cache.',
        lesson: '04-package-tracking-dan-library',
      },
      {
        id: 'lfs-maintenance-q3',
        prompt: 'Perintah mana yang berguna untuk meninjau soket dan layanan yang mendengarkan di jaringan?',
        options: [
          '`ss -tulpn`',
          '`ldd`',
          '`strip`',
          '`grub-mkconfig`',
        ],
        answer: 0,
        explanation:
          '`ss -tulpn` menampilkan soket TCP dan UDP yang mendengarkan beserta prosesnya, sehingga port terbuka bisa ditinjau dan layanan yang tidak perlu dimatikan.',
        lesson: '05-hardening-dan-langkah-lanjut',
      },
      {
        id: 'lfs-maintenance-q4',
        prompt: 'Setelah LFS dasar selesai, buku apa yang direkomendasikan untuk memasang aplikasi dan layanan tambahan seperti SSH atau web server?',
        options: [
          'Linux From Scratch core',
          'Beyond Linux From Scratch (BLFS)',
          'Filesystem Hierarchy Standard',
          'GRUB manual',
        ],
        answer: 1,
        explanation:
          'Bab menyebut BLFS sebagai kelanjutan untuk memasang aplikasi dan layanan tambahan beserta urutan dependensinya.',
        lesson: '05-hardening-dan-langkah-lanjut',
      },
    ],
  },
};
