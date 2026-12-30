import type { ChapterQuiz } from './types';

export const lfsQuizzes: Record<string, ChapterQuiz> = {
  'lfs-intro': {
    chapterId: 'lfs-intro',
    title: 'Pengantar LFS',
    questions: [
      {
        id: 'lfs-intro-q1',
        prompt: 'Pernyataan mana yang paling tepat menggambarkan Linux From Scratch (LFS)?',
        options: [
          'Distribusi siap pakai dengan repositori keamanan otomatis',
          'Panduan merakit sistem Linux dari kode sumber tanpa manajemen paket bawaan',
          'Alat untuk membackup sistem operasi yang sudah ada',
          'Kernel khusus yang hanya berjalan di mesin virtual',
        ],
        answer: 1,
        explanation:
          'LFS adalah panduan membangun sistem Linux dari kode sumber dan tidak menyertakan package manager, repositori keamanan otomatis, atau dukungan komersial.',
        lesson: '00-apa-itu-lfs',
      },
      {
        id: 'lfs-intro-q2',
        prompt: 'Apa risiko mencampur langkah build dari edisi buku LFS yang berbeda?',
        options: [
          'Build menjadi lebih cepat karena opsi digabung',
          'Tidak ada risiko selama nama paketnya sama',
          'Opsi build dan versi paket bisa tidak cocok sehingga build gagal atau sistem rusak',
          'Hanya memengaruhi tampilan prompt shell',
        ],
        answer: 2,
        explanation:
          'Setiap edisi buku LFS dirancang untuk kombinasi versi paket dan opsi tertentu. Mencampur instruksi antar edisi bisa menghasilkan kegagalan build atau sistem yang tidak benar.',
        lesson: '00-apa-itu-lfs',
      },
      {
        id: 'lfs-intro-q3',
        prompt: 'User mana yang harus menjalankan bab 5 dan 6 buku LFS?',
        options: [
          'root di host',
          'user lfs di host',
          'root di dalam chroot',
          'user tester di dalam chroot',
        ],
        answer: 1,
        explanation:
          'Bab 5 dan 6 dijalankan sebagai user lfs di host dengan environment bab 4. Menjalankannya sebagai root berisiko menimpa file sistem host.',
        lesson: '01-cara-kerja-buku-lfs',
      },
      {
        id: 'lfs-intro-q4',
        prompt: 'Apa yang harus dilakukan sebelum melanjutkan build bab 7-10 setelah host reboot?',
        options: [
          'Langsung menjalankan make di host',
          'Mount ulang partisi target dan virtual filesystem lalu masuk kembali ke chroot',
          'Menghapus $LFS/tools lalu mengulang bab 5',
          'Mengubah ke edisi buku LFS terbaru',
        ],
        answer: 1,
        explanation:
          'Setelah reboot, mount partisi target dan virtual filesystem (/dev, /proc, /sys, /run) harus dipulihkan sebelum masuk chroot lagi.',
        lesson: '01-cara-kerja-buku-lfs',
      },
    ],
  },
  'lfs-host': {
    chapterId: 'lfs-host',
    title: 'Menyiapkan host dan partisi',
    questions: [
      {
        id: 'lfs-host-q1',
        prompt: 'Berapa kebutuhan perangkat keras yang disarankan buku LFS 12.4?',
        options: [
          '1 core dan 2 GB RAM',
          '2 core dan 4 GB RAM',
          '4 core dan 8 GB RAM',
          '8 core dan 16 GB RAM',
        ],
        answer: 2,
        explanation:
          'Buku LFS 12.4 menyarankan minimal empat core CPU dan 8 GB RAM. Sistem lebih kecil masih bisa bekerja tetapi waktu build jauh lebih lama.',
        lesson: '02-kebutuhan-host-dan-tahapan',
      },
      {
        id: 'lfs-host-q2',
        prompt: 'Symlink host mana yang harus benar sebelum build LFS?',
        options: [
          '/bin/sh menunjuk dash, awk menunjuk mawk, yacc menunjuk byacc',
          '/bin/sh menunjuk bash, /usr/bin/awk menunjuk gawk, /usr/bin/yacc menunjuk bison',
          '/bin/sh menunjuk zsh, awk menunjuk sed, yacc menunjuk flex',
          '/bin/sh menunjuk bash, awk menunjuk perl, yacc menunjuk python',
        ],
        answer: 1,
        explanation:
          'Buku mensyaratkan /bin/sh mengarah ke Bash, /usr/bin/awk ke Gawk, dan /usr/bin/yacc ke Bison atau skrip kecil yang menjalankan Bison.',
        lesson: '02-kebutuhan-host-dan-tahapan',
      },
      {
        id: 'lfs-host-q3',
        prompt: 'Ukuran partisi LFS yang disebut buku?',
        options: [
          'Minimal 1 GB, disarankan 2 GB',
          'Minimal 5 GB, disarankan 5 GB',
          'Minimal 10 GB, disarankan 20-30 GB untuk ruang tumbuh',
          'Minimal 100 GB, disarankan 500 GB',
        ],
        answer: 2,
        explanation:
          'Sistem minimal membutuhkan sekitar 10 GB. Buku menyarankan 20-30 GB untuk sistem yang akan dipakai lebih lanjut atau dikembangkan dengan BLFS.',
        lesson: '03-partisi-filesystem-dan-mount',
      },
      {
        id: 'lfs-host-q4',
        prompt: 'Mengapa partisi LFS tidak boleh di-mount dengan opsi nosuid atau nodev?',
        options: [
          'Karena build tidak bisa berjalan tanpa swap',
          'Karena sistem LFS membutuhkan bit setuid dan node perangkat di partisi target',
          'Karena ext4 tidak mendukung opsi tersebut',
          'Karena opsi itu menghapus isi partisi',
        ],
        answer: 1,
        explanation:
          'Program seperti su dan passwd membutuhkan bit setuid, dan sistem membutuhkan node perangkat. Opsi mount yang terlalu ketat dapat mengganggu fungsi sistem.',
        lesson: '03-partisi-filesystem-dan-mount',
      },
    ],
  },
  'lfs-sources': {
    chapterId: 'lfs-sources',
    title: 'Paket, patch, dan lingkungan build',
    questions: [
      {
        id: 'lfs-sources-q1',
        prompt: 'Mengapa buku LFS meminta release tarball, bukan snapshot repositori?',
        options: [
          'Snapshot repositori selalu lebih besar',
          'Release tarball bisa berisi file penting seperti configure yang tidak ada di snapshot',
          'Release tarball tidak perlu checksum',
          'Snapshot tidak bisa diekstrak dengan tar',
        ],
        answer: 1,
        explanation:
          'Release tarball menyertakan file hasil generate seperti configure yang tidak selalu ada di snapshot Git atau SVN. Buku memakai release tarball bila tersedia.',
        lesson: '04-paket-patch-dan-verifikasi',
      },
      {
        id: 'lfs-sources-q2',
        prompt: 'Perintah apa yang dipakai untuk memverifikasi semua arsip dengan file md5sums?',
        options: [
          'tar -tf md5sums',
          'md5sum -c md5sums',
          'sha256sum md5sums',
          'wget --input-file=md5sums',
        ],
        answer: 1,
        explanation:
          'File md5sums disimpan di $LFS/sources lalu diverifikasi dengan md5sum -c md5sums dari direktori tersebut.',
        lesson: '04-paket-patch-dan-verifikasi',
      },
      {
        id: 'lfs-sources-q3',
        prompt: 'Mengapa /usr/lib64 tidak boleh ada di sistem LFS?',
        options: [
          'Karena /usr/lib64 hanya untuk arsitektur ARM',
          'Karena LFS sengaja tidak memakainya dan keberadaannya bisa merusak toolchain',
          'Karena direktori itu hanya boleh berisi data pengguna',
          'Karena systemd mewajibkan direktori itu',
        ],
        answer: 1,
        explanation:
          'LFS menyatukan library di /usr/lib dan tidak memakai /usr/lib64. Jika direktori itu muncul karena kesalahan, toolchain bisa gagal atau sistem rusak.',
        lesson: '05-tata-direktori-dan-user-lfs',
      },
      {
        id: 'lfs-sources-q4',
        prompt: 'Apa fungsi set +h di file ~/.bashrc user lfs?',
        options: [
          'Mengaktifkan hash agar perintah lebih cepat',
          'Mematikan hash pencarian perintah sehingga tool baru di $LFS/tools/bin langsung dipakai',
          'Menghapus isi history Bash',
          'Mengubah shell menjadi POSIX sh',
        ],
        answer: 1,
        explanation:
          'Tanpa hash, Bash selalu mencari ulang perintah di PATH sehingga compiler baru di $LFS/tools/bin tidak tertutup path lama dari host.',
        lesson: '06-environment-sbu-dan-test-suite',
      },
    ],
  },
  'lfs-cross-toolchain': {
    chapterId: 'lfs-cross-toolchain',
    title: 'Cross-toolchain',
    questions: [
      {
        id: 'lfs-cross-toolchain-q1',
        prompt: 'Mengapa LFS memakai cross-compilation palsu meski mesin build dan target sama?',
        options: [
          'Agar hasil kompilasi tidak bergantung pada header dan library host',
          'Agar GCC berjalan lebih cepat',
          'Untuk menghemat ruang disk',
          'Karena kernel host tidak mendukung kompilasi native',
        ],
        answer: 0,
        explanation:
          'Target triple non-standar $LFS_TGT membuat skrip konfigurasi memperlakukan build sebagai cross-compile dan mencari header serta library melalui sysroot $LFS, bukan host.',
        lesson: '07-catatan-teknis-toolchain',
      },
      {
        id: 'lfs-cross-toolchain-q2',
        prompt: 'Di mana program compiler sementara hasil bab 5 dipasang?',
        options: ['$LFS/usr/bin', '$LFS/tools', '/usr/local/cross', '$LFS/opt'],
        answer: 1,
        explanation:
          'Program toolchain sementara dipasang di $LFS/tools agar terpisah dari sistem target dan bisa dihapus setelah toolchain final siap.',
        lesson: '07-catatan-teknis-toolchain',
      },
      {
        id: 'lfs-cross-toolchain-q3',
        prompt: 'Mengapa GCC pass 1 dibangun dengan --disable-shared dan --disable-libstdcxx?',
        options: [
          'Karena belum ada library C target yang lengkap untuk mendukung fitur tersebut',
          'Karena GCC pass 1 hanya untuk arsitektur 32-bit',
          'Agar build sengaja gagal saat diuji',
          'Untuk menggantikan peran Binutils',
        ],
        answer: 0,
        explanation:
          'GCC pass 1 adalah compiler minimal untuk membangun Glibc dan Libstdc++. Fitur library bersama, thread, dan C++ dimatikan karena library C target belum tersedia.',
        lesson: '08-binutils-dan-gcc-pass-1',
      },
      {
        id: 'lfs-cross-toolchain-q4',
        prompt: 'Apa yang diverifikasi setelah Glibc 2.42 terpasang di bab 5?',
        options: [
          'Bahwa program uji memakai loader dan libc dari $LFS, bukan host',
          'Bahwa partisi swap aktif',
          'Bahwa /usr/lib64 tersedia',
          'Bahwa GRUB bisa memuat kernel',
        ],
        answer: 0,
        explanation:
          'Buku memeriksa interpreter program, file startup C, header, libc.so.6, dan loader untuk memastikan semuanya mengarah ke lokasi target $LFS.',
        lesson: '09-headers-glibc-dan-libstdcxx',
      },
    ],
  },
  'lfs-temp-tools': {
    chapterId: 'lfs-temp-tools',
    title: 'Temporary tools lintas-kompilasi',
    questions: [
      {
        id: 'lfs-temp-tools-q1',
        prompt: 'Bagaimana status utilitas yang dikompilasi di bab 6?',
        options: [
          'Langsung dipakai untuk bekerja menggantikan tool host',
          'Dipasang ke lokasi final melalui DESTDIR=$LFS tetapi belum dipakai sampai chroot',
          'Dipasang ke /usr host',
          'Dibuang setelah build selesai',
        ],
        answer: 1,
        explanation:
          'Utilitas bab 6 sudah ada di $LFS/usr tetapi belum dijalankan untuk tugas sehari-hari. Tugas dasar masih memakai tool host sampai masuk chroot.',
        lesson: '10-alat-dasar-sementara',
      },
      {
        id: 'lfs-temp-tools-q2',
        prompt: 'Apa perbedaan penting GCC pass 2 dibanding pass 1 di bab 6?',
        options: [
          'Pass 2 membangun compiler final dengan library target untuk lokasi final',
          'Pass 2 tidak membutuhkan GMP, MPFR, dan MPC',
          'Pass 2 hanya memasang header',
          'Pass 2 dijalankan sebagai root',
        ],
        answer: 0,
        explanation:
          'GCC pass 2 dibangun dengan cross-toolchain, memakai sysroot dan library target, lalu dipasang ke lokasi final di $LFS/usr bersama libgcc dan libstdc++.',
        lesson: '11-build-tools-dan-pass-2',
      },
      {
        id: 'lfs-temp-tools-q3',
        prompt: 'Mengapa test suite tidak dijalankan di bab 5 dan 6?',
        options: [
          'Karena program uji dikompilasi untuk target dan mungkin tidak bisa berjalan di host',
          'Karena semua test suite pasti gagal di semua sistem',
          'Karena buku melarang mengompilasi kode test',
          'Karena test suite membutuhkan GRUB',
        ],
        answer: 0,
        explanation:
          'Program uji hasil cross-compile belum tentu bisa dieksekusi di host. Test suite dijalankan mulai bab 8 di dalam chroot.',
        lesson: '12-pola-kompilasi-lintas',
      },
      {
        id: 'lfs-temp-tools-q4',
        prompt: 'Apa fungsi DESTDIR=$LFS pada make install di bab 5 dan 6?',
        options: [
          'Mengubah versi paket',
          'Mengarahkan pemasangan ke partisi target, bukan root host',
          'Menghapus direktori build otomatis',
          'Mengaktifkan cross-compiler host',
        ],
        answer: 1,
        explanation:
          'DESTDIR menambahkan prefix $LFS pada path instalasi sehingga file masuk ke partisi target dan tidak menimpa sistem host.',
        lesson: '12-pola-kompilasi-lintas',
      },
    ],
  },
  'lfs-chroot': {
    chapterId: 'lfs-chroot',
    title: 'Chroot dan temporary tools tambahan',
    questions: [
      {
        id: 'lfs-chroot-q1',
        prompt: 'Mengapa kepemilikan file di $LFS diubah dari lfs menjadi root sebelum chroot?',
        options: [
          'Agar user lfs tidak bisa login lagi',
          'Agar file tidak dimiliki UID tanpa akun dan tidak terekspos jika UID itu dipakai akun baru',
          'Agar ukuran file lebih kecil',
          'Agar partisi bisa di-unmount',
        ],
        answer: 1,
        explanation:
          'User lfs hanya ada di host. Jika UID-nya dipakai akun baru di sistem LFS, akun itu bisa memiliki seluruh file tersebut. chown --from lfs mengubahnya menjadi root.',
        lesson: '13-kepemilikan-dan-virtual-filesystem',
      },
      {
        id: 'lfs-chroot-q2',
        prompt: 'Opsi gid=5,mode=0620 pada mount devpts digunakan untuk...',
        options: [
          'Memberi grup tty dan mode yang dibutuhkan grantpt pada node pseudo terminal',
          'Mengubah ukuran tmpfs',
          'Mengatur zona waktu kernel',
          'Mengaktifkan swap',
        ],
        answer: 0,
        explanation:
          'GID 5 adalah grup tty, dan mode 0620 membuat node terminal dapat dibaca serta ditulis pemilik dan grup sehingga grantpt() bekerja tanpa helper tambahan.',
        lesson: '13-kepemilikan-dan-virtual-filesystem',
      },
      {
        id: 'lfs-chroot-q3',
        prompt: 'Mengapa prompt di dalam chroot awalnya muncul sebagai I have no name?',
        options: [
          'Karena /etc/passwd belum dibuat',
          'Karena kernel tidak menemukan root filesystem',
          'Karena hostname belum diset',
          'Karena user lfs sudah dihapus',
        ],
        answer: 0,
        explanation:
          'Sebelum /etc/passwd ada, Bash tidak bisa menerjemahkan UID 0 menjadi nama root. Prompt I have no name normal sampai file identitas dibuat.',
        lesson: '14-masuk-chroot-dan-file-esensial',
      },
      {
        id: 'lfs-chroot-q4',
        prompt: 'Peringatan build modul ssl saat membangun Python 3.13.7 di bab 7 sebaiknya...',
        options: [
          'Menghentikan build dan memasang OpenSSL lebih dulu',
          'Diabaikan selama perintah make utama tidak gagal; modul opsional dibangun di bab 8',
          'Diperbaiki dengan menghapus konfigurasi Python',
          'Diabaikan karena Python tidak diperlukan',
        ],
        answer: 1,
        explanation:
          'Bab 7 membangun Python sementara tanpa OpenSSL. Modul opsional seperti ssl tidak dibutuhkan di tahap ini dan akan dibangun ulang di bab 8.',
        lesson: '15-gettext-bison-perl-python',
      },
    ],
  },
  'lfs-system-toolchain': {
    chapterId: 'lfs-system-toolchain',
    title: 'Toolchain final dan library inti',
    questions: [
      {
        id: 'lfs-system-toolchain-q1',
        prompt: 'Mengapa LFS menonaktifkan static library pada banyak paket di bab 8?',
        options: [
          'Karena static library membuat program tidak bisa berjalan',
          'Karena pembaruan keamanan library menuntut semua program yang menautkannya dibangun ulang',
          'Karena static library tidak didukung Linux',
          'Karena ukuran disk lebih kecil',
        ],
        answer: 1,
        explanation:
          'Dengan shared library, perbaikan keamanan cukup mengganti library. Dengan static library, setiap program yang menautkannya harus ditaut ulang.',
        lesson: '17-peta-chapter-8-dan-package-management',
      },
      {
        id: 'lfs-system-toolchain-q2',
        prompt: 'Apa yang harus dilakukan jika soname shared library berubah dari libfoo.so.1 menjadi libfoo.so.2?',
        options: [
          'Langsung hapus libfoo.so.1',
          'Bangun ulang semua paket yang tertaut ke versi lama sebelum menghapus library lama',
          'Ganti nama library baru menjadi libfoo.so.1',
          'Cukup jalankan ldconfig tanpa rebuild',
        ],
        answer: 1,
        explanation:
          'Perubahan soname berarti ABI berubah. Semua paket yang tertaut ke libfoo.so.1 harus dibangun ulang ke versi baru; library lama disimpan sampai proses itu selesai.',
        lesson: '17-peta-chapter-8-dan-package-management',
      },
      {
        id: 'lfs-system-toolchain-q3',
        prompt: 'Bagaimana perlakuan buku LFS terhadap test suite Glibc final?',
        options: [
          'Boleh dilewati jika waktu terbatas',
          'Dianggap kritis dan tidak boleh dilewati; kegagalan yang diketahui dibandingkan dengan log build resmi',
          'Hanya dijalankan di bab 5',
          'Dijalankan setelah stripping',
        ],
        answer: 1,
        explanation:
          'Buku menyebut test suite Glibc kritis. Beberapa kegagalan memang diketahui, jadi hasilnya harus dibandingkan dengan log resmi LFS 12.4.',
        lesson: '18-glibc-final-dan-library-inti',
      },
      {
        id: 'lfs-system-toolchain-q4',
        prompt: 'Metode enkripsi password yang dipakai Shadow di LFS 12.4 adalah...',
        options: ['DES', 'MD5', 'YESCRYPT', 'Plaintext'],
        answer: 2,
        explanation:
          'Buku mengubah ENCRYPT_METHOD di /etc/login.defs menjadi YESCRYPT, yang lebih kuat dan mendukung password lebih panjang.',
        lesson: '19-binutils-dan-gcc-final',
      },
    ],
  },
  'lfs-system-userland': {
    chapterId: 'lfs-system-userland',
    title: 'Utilitas dan layanan sistem dasar',
    questions: [
      {
        id: 'lfs-system-userland-q1',
        prompt: 'Opsi --openssldir=/etc/ssl dan --libdir=lib pada build OpenSSL berfungsi untuk...',
        options: [
          'Menempatkan konfigurasi di /etc/ssl dan mencegah library masuk ke lib64',
          'Mengaktifkan FIPS dan menghapus sertifikat',
          'Membangun OpenSSL tanpa shared library',
          'Mengubah locale default',
        ],
        answer: 0,
        explanation:
          '--openssldir mengatur lokasi konfigurasi dan sertifikat OpenSSL, sedangkan --libdir=lib memastikan shared library masuk ke /usr/lib, bukan lib64.',
        lesson: '21-openssl-python-dan-build-tools',
      },
      {
        id: 'lfs-system-userland-q2',
        prompt: 'Apa efek opsi --enable-shared dan --without-static-libpython pada build Python final?',
        options: [
          'Membangun library Python bersama dan tidak membangun libpython statis',
          'Mematikan semua modul Python',
          'Mengganti interpreter Python dengan Perl',
          'Menghapus test suite Python',
        ],
        answer: 0,
        explanation:
          'Kombinasi opsi itu membangun libpython shared dan melewatkan library statis yang besar. Modularitas dan ukuran disk lebih baik.',
        lesson: '21-openssl-python-dan-build-tools',
      },
      {
        id: 'lfs-system-userland-q3',
        prompt: 'Dari arsip sumber mana komponen Udev di LFS 12.4 dibangun?',
        options: [
          'systemd-257.8, hanya komponen udev',
          'eudev-3.2',
          'busybox',
          'SysVinit-3.14',
        ],
        answer: 0,
        explanation:
          'Udev diambil dari arsip systemd-257.8 dan hanya komponen udev yang dibangun dengan Meson dan Ninja, ditambah rules serta hwdb dari paket pendukung.',
        lesson: '22-coreutils-sampai-vim',
      },
      {
        id: 'lfs-system-userland-q4',
        prompt: 'Mengapa file library yang akan di-strip lebih dulu disalin ke /tmp lalu dipasang ulang dengan install?',
        options: [
          'Agar simbol debug tidak dibuat',
          'Untuk menghindari menimpa file yang sedang dipakai proses berjalan yang bisa membuatnya crash atau rusak',
          'Karena strip tidak bisa dijalankan di /usr/lib',
          'Agar file berubah menjadi static library',
        ],
        answer: 1,
        explanation:
          'Stripping menimpa file di tempat. Bila file sedang dipetakan proses, proses bisa crash atau file rusak. Menyalin ke /tmp, men-strip salinan, lalu install kembali menghindari risiko itu.',
        lesson: '24-debug-symbols-stripping-dan-cleanup',
      },
    ],
  },
  'lfs-config': {
    chapterId: 'lfs-config',
    title: 'Konfigurasi sistem',
    questions: [
      {
        id: 'lfs-config-q1',
        prompt: 'Di direktori /etc/rc.d/rc?.d, symlink berawalan S dan K berarti...',
        options: [
          'S untuk start, K untuk stop, dengan angka sebagai urutan eksekusi',
          'S untuk stop, K untuk start, tanpa urutan',
          'S untuk systemd, K untuk kernel',
          'Keduanya hanya penanda dokumentasi',
        ],
        answer: 0,
        explanation:
          'Link S menjalankan skrip dengan argumen start, link K menjalankan stop. Dua digit angka setelah huruf menentukan urutan eksekusi dari 00 sampai 99.',
        lesson: '25-bootscripts-dan-manajemen-device',
      },
      {
        id: 'lfs-config-q2',
        prompt: 'File konfigurasi antarmuka jaringan di LFS diletakkan di...',
        options: [
          '/etc/network/interfaces',
          '/etc/sysconfig/ifconfig.<antarmuka>',
          '/etc/systemd/network',
          '/etc/rc.d/netconf',
        ],
        answer: 1,
        explanation:
          'Skrip jaringan LFS membaca file /etc/sysconfig/ifconfig.<nama-antarmuka>. Nama antarmuka harus cocok dengan variabel IFACE dan nama yang diberikan udev.',
        lesson: '26-jaringan-dan-identitas',
      },
      {
        id: 'lfs-config-q3',
        prompt: 'File /etc/resolv.conf berfungsi untuk...',
        options: [
          'Menentukan hostname',
          'Menyimpan server DNS yang dipakai sistem',
          'Mengatur izin file shadow',
          'Menentukan runlevel default',
        ],
        answer: 1,
        explanation:
          '/etc/resolv.conf berisi domain dan nameserver DNS. Hostname disimpan di /etc/hostname, sedangkan runlevel default di /etc/inittab.',
        lesson: '26-jaringan-dan-identitas',
      },
      {
        id: 'lfs-config-q4',
        prompt: 'Runlevel default 3 pada /etc/inittab LFS berarti...',
        options: [
          'Single-user mode tanpa jaringan',
          'Multi-user mode dengan jaringan',
          'Reboot otomatis',
          'Mode grafis wajib',
        ],
        answer: 1,
        explanation:
          'Pada SysVinit LFS, runlevel 3 adalah multi-user dengan jaringan. Runlevel 1 single-user, 0 halt, 6 reboot.',
        lesson: '27-inittab-dan-pemeriksaan-sistem',
      },
    ],
  },
  'lfs-boot': {
    chapterId: 'lfs-boot',
    title: 'Kernel, bootloader, dan boot pertama',
    questions: [
      {
        id: 'lfs-boot-q1',
        prompt: 'Mengapa /etc/fstab LFS mencantumkan devtmpfs, proc, sysfs, devpts, tmpfs /run, dan cgroup2?',
        options: [
          'Agar filesystem virtual kernel ter-mount saat boot',
          'Agar partisi swap tidak perlu diaktifkan',
          'Untuk menyimpan arsip sumber',
          'Untuk mengatur password root',
        ],
        answer: 0,
        explanation:
          'Fstab tidak hanya berisi partisi disk. Filesystem virtual seperti proc, sysfs, devtmpfs, devpts, tmpfs, dan cgroup2 harus di-mount agar sistem berfungsi.',
        lesson: '28-fstab-dan-kernel',
      },
      {
        id: 'lfs-boot-q2',
        prompt: 'Mengapa driver filesystem root dan pengontrol disk sebaiknya built-in atau tersedia sebelum root di-mount?',
        options: [
          'Karena LFS dasar umumnya tidak membuat initramfs',
          'Karena kernel tidak mendukung modul',
          'Karena fstab tidak boleh memuat ext4',
          'Agar kernel lebih kecil',
        ],
        answer: 0,
        explanation:
          'Tanpa initramfs, kernel harus bisa membaca partisi root dan filesystem root sebelum userspace berjalan. Driver yang dibutuhkan harus built-in atau tersedia sejak awal.',
        lesson: '28-fstab-dan-kernel',
      },
      {
        id: 'lfs-boot-q3',
        prompt: 'Ke mana perintah grub-install di bab 10 diarahkan pada sistem BIOS?',
        options: [
          'Ke partisi root seperti /dev/sda2',
          'Ke disk target seperti /dev/sda',
          'Ke file /boot/grub/grub.cfg',
          'Ke direktori /mnt/lfs',
        ],
        answer: 1,
        explanation:
          'grub-install menulis ke boot sector disk target, misalnya /dev/sda, bukan partisi. Perintah ini menimpa bootloader yang ada sehingga harus hati-hati.',
        lesson: '29-grub-dan-boot-pertama',
      },
      {
        id: 'lfs-boot-q4',
        prompt: 'Setelah LFS selesai, buku apa yang direkomendasikan untuk memasang aplikasi dan layanan tambahan seperti SSH atau desktop?',
        options: [
          'Beyond Linux From Scratch (BLFS)',
          'Filesystem Hierarchy Standard (FHS)',
          'Linux Standard Base (LSB)',
          'GRUB manual',
        ],
        answer: 0,
        explanation:
          'BLFS melanjutkan LFS dengan instruksi aplikasi dan layanan tambahan beserta urutan dependensinya. Gunakan versi BLFS yang sesuai LFS 12.4.',
        lesson: '30-setelah-lfs-dan-langkah-berikutnya',
      },
    ],
  },
  'lfs-maintenance': {
    chapterId: 'lfs-maintenance',
    title: 'Perawatan dan pelacakan paket',
    questions: [
      {
        id: 'lfs-maintenance-q1',
        prompt: 'Perintah comm -13 before.txt after.txt pada pencatatan file paket menampilkan...',
        options: [
          'File yang hanya ada di daftar sebelum',
          'File yang hanya ada di daftar sesudah',
          'File yang sama di kedua daftar',
          'Perbedaan isi file biner',
        ],
        answer: 1,
        explanation:
          'comm -13 menampilkan baris yang hanya ada di file kedua, yaitu daftar sesudah instalasi. Ini cara menemukan file baru yang ditambahkan paket.',
        lesson: '31-mencatat-file-dan-versi',
      },
      {
        id: 'lfs-maintenance-q2',
        prompt: 'Apa fungsi utama ldconfig setelah memasang atau menghapus shared library?',
        options: [
          'Mengompres library',
          'Memperbarui /etc/ld.so.cache dan symlink nama library',
          'Mengompilasi ulang program yang tertaut',
          'Menghapus static library',
        ],
        answer: 1,
        explanation:
          'ldconfig memindai direktori di ld.so.conf dan ld.so.conf.d, lalu membangun ulang cache serta symlink soname yang dipakai loader dinamis.',
        lesson: '32-shared-library-dan-ldconfig',
      },
      {
        id: 'lfs-maintenance-q3',
        prompt: 'Mengapa library lama tidak boleh langsung dihapus setelah update dengan soname berubah?',
        options: [
          'Karena masih dipakai paket atau proses yang belum dibangun ulang atau di-restart',
          'Karena ldconfig akan gagal berjalan',
          'Karena soname lama selalu dibutuhkan kernel',
          'Karena file lama berisi konfigurasi',
        ],
        answer: 0,
        explanation:
          'Paket yang tertaut ke soname lama dan proses yang masih berjalan membutuhkan library lama sampai dibangun ulang dan di-restart.',
        lesson: '32-shared-library-dan-ldconfig',
      },
      {
        id: 'lfs-maintenance-q4',
        prompt: 'Apa langkah aman sebelum menjalankan strip pada library sistem?',
        options: [
          'Menjalankan strip langsung pada file aktif',
          'Menyalin file ke /tmp, men-strip salinan, lalu memasangnya kembali dengan install',
          'Menghapus file .debug lebih dulu',
          'Mematikan seluruh layanan',
        ],
        answer: 1,
        explanation:
          'Stripping in-place pada file yang sedang dipakai proses bisa merusak file atau membuat proses crash. Buku menyalin ke /tmp lalu memasang kembali hasil strip.',
        lesson: '33-upgrade-backup-dan-stripping',
      },
    ],
  },
  'lfs-hardening': {
    chapterId: 'lfs-hardening',
    title: 'Hardening dan langkah lanjut',
    questions: [
      {
        id: 'lfs-hardening-q1',
        prompt: 'Apa kegunaan LFS Security Advisories?',
        options: [
          'Daftar kerentanan yang ditemukan pada buku LFS setelah terbit',
          'Daftar paket BLFS yang direkomendasikan',
          'Tutorial konfigurasi firewall',
          'Daftar alamat mailing list pengguna',
        ],
        answer: 0,
        explanation:
          'Halaman LFS Security Advisories mencatat kerentanan yang ditemukan setelah edisi buku terbit dan perlu diperiksa secara berkala.',
        lesson: '34-advisory-dan-pembaruan-keamanan',
      },
      {
        id: 'lfs-hardening-q2',
        prompt: 'Izin file yang benar untuk /etc/shadow adalah...',
        options: ['666 milik semua user', '644 milik root', '600 milik root', '755 milik grup users'],
        answer: 2,
        explanation:
          '/etc/shadow menyimpan hash password dan harus hanya bisa dibaca oleh root. Mode 600 milik root mencegah user lain membaca hash.',
        lesson: '35-least-privilege-dan-jaringan',
      },
      {
        id: 'lfs-hardening-q3',
        prompt: 'Perintah find / -xdev \\( -perm -4000 -o -perm -2000 \\) -type f -ls berguna untuk...',
        options: [
          'Menemukan file setuid dan setgid untuk ditinjau',
          'Menghapus semua file executable',
          'Menampilkan port terbuka',
          'Mengubah umask',
        ],
        answer: 0,
        explanation:
          'Perintah itu mendaftar file dengan bit setuid atau setgid. Setiap entri harus ditinjau; bit ini dibutuhkan tools tertentu dan jangan dicabut sembarangan.',
        lesson: '35-least-privilege-dan-jaringan',
      },
      {
        id: 'lfs-hardening-q4',
        prompt: 'Prinsip yang disarankan saat memilih jalur lanjutan setelah LFS?',
        options: [
          'Coba semua jalur sekaligus agar cepat mahir',
          'Pilih satu jalur yang jelas, selesaikan sampai bisa dipakai, lalu dokumentasikan',
          'Hindari dokumentasi agar tidak menambah pekerjaan',
          'Langsung ubah kernel tanpa backup',
        ],
        answer: 1,
        explanation:
          'Buku dan panduan ini menyarankan memilih satu jalur, menyelesaikannya sampai sistem bisa dipakai untuk tujuan itu, dan mendokumentasikan setiap perubahan.',
        lesson: '36-spesialisasi-dan-langkah-lanjut',
      },
    ],
  },
};
