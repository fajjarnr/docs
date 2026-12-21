import type { ChapterQuiz } from '../types';

export const sysadminQuizzesPart2: Record<string, ChapterQuiz> = {
  'rhel-users': {
    chapterId: 'rhel-users',
    title: 'Mengelola User dan Grup Lokal',
    questions: [
      {
        id: 'rhel-users-q1',
        prompt:
          'Di RHEL 9, file mana yang menyimpan hash password pengguna lokal sehingga hanya root yang dapat membacanya?',
        options: ['/etc/passwd', '/etc/group', '/etc/shadow', '/etc/login.defs'],
        answer: 2,
        explanation:
          'Hash password disimpan di /etc/shadow dengan izin yang sangat ketat. File /etc/passwd hanya memuat informasi dasar akun tanpa hash password.',
        lesson: '030-konsep-user-dan-grup',
      },
      {
        id: 'rhel-users-q2',
        prompt:
          'Mengapa akun layanan sistem di RHEL 9 umumnya dibuat dengan UID di bawah 1000?',
        options: [
          'Agar akun dapat login tanpa password',
          'Karena UID tersebut ditujukan untuk proses layanan, bukan pengguna manusia',
          'Supaya akun otomatis masuk grup wheel',
          'Untuk mencegah akun memiliki direktori home',
        ],
        answer: 1,
        explanation:
          'RHEL memisahkan UID akun layanan di bawah 1000 dari pengguna manusia yang dimulai dari 1000. Pemisahan ini memudahkan pembedaan akun sistem dan akun interaktif.',
        lesson: '030-konsep-user-dan-grup',
      },
      {
        id: 'rhel-users-q3',
        prompt:
          'Perintah apa yang membuat pengguna budi wajib mengganti password pada login berikutnya?',
        options: [
          'sudo chage -d 0 budi',
          'sudo chage -l budi',
          'sudo usermod -L budi',
          'sudo useradd -m budi',
        ],
        answer: 0,
        explanation:
          'Opsi -d 0 pada chage mengatur tanggal perubahan terakhir password ke awal epoch, sehingga sistem meminta pengguna mengganti password saat login berikutnya.',
        lesson: '031-mengelola-akun-dan-password',
      },
      {
        id: 'rhel-users-q4',
        prompt:
          'Anda perlu menambahkan aturan sudo khusus untuk pengguna ops tanpa merusak file sudoers utama. Cara paling aman adalah...',
        options: [
          'Mengedit /etc/sudoers langsung dengan editor teks',
          'Menyalin /etc/sudoers ke direktori home pengguna',
          'Menjalankan usermod -aG wheel ops tanpa aturan khusus',
          'Membuat file di /etc/sudoers.d dan memvalidasinya dengan sudo visudo -f',
        ],
        answer: 3,
        explanation:
          'Aturan khusus sebaiknya diletakkan di /etc/sudoers.d. Jalankan sudo visudo -f untuk file tersebut agar sintaks diperiksa sebelum disimpan.',
        lesson: '031-mengelola-akun-dan-password',
      },
    ],
  },
  'rhel-permissions': {
    chapterId: 'rhel-permissions',
    title: 'Mengontrol Akses File',
    questions: [
      {
        id: 'rhel-permissions-q1',
        prompt: 'Izin file ditampilkan sebagai -rw-r-----. Arti izin tersebut adalah...',
        options: [
          'Pemilik dapat membaca dan menulis, grup dapat membaca, pengguna lain tidak punya akses',
          'Pemilik dan grup dapat menulis, pengguna lain dapat membaca',
          'Pemilik hanya dapat menulis, grup dapat membaca dan menulis',
          'Semua pengguna dapat membaca, hanya pemilik yang dapat menulis',
        ],
        answer: 0,
        explanation:
          'Huruf r dan w pada tiga karakter pertama menunjukkan pemilik dapat membaca dan menulis. Karakter r pada kelompok berikutnya berarti grup hanya dapat membaca, sedangkan kelompok terakhir kosong.',
        lesson: '035-permission-dasar',
      },
      {
        id: 'rhel-permissions-q2',
        prompt: 'Dengan umask 027, izin awal file biasa yang baru dibuat adalah...',
        options: ['644', '750', '664', '640'],
        answer: 3,
        explanation:
          'Izin dasar file adalah 666 lalu bit umask 027 dihapus, sehingga hasilnya 640. Untuk direktori, izin dasarnya 777 dan hasilnya 750.',
        lesson: '035-permission-dasar',
      },
      {
        id: 'rhel-permissions-q3',
        prompt: 'Apa efek memasang bit setgid pada sebuah direktori?',
        options: [
          'File baru di dalamnya otomatis dapat dieksekusi semua pengguna',
          'File baru di dalamnya mewarisi grup direktori dan subdirektori baru juga memakai setgid',
          'Pemilik file baru selalu menjadi root',
          'Pengguna lain tidak dapat menghapus file di direktori tersebut',
        ],
        answer: 1,
        explanation:
          'setgid pada direktori membuat file dan subdirektori baru mewarisi grup direktori tersebut. Bit setgid juga diwariskan ke subdirektori yang dibuat.',
        lesson: '036-special-bits-dan-acl',
      },
      {
        id: 'rhel-permissions-q4',
        prompt:
          'Anda perlu memberi pengguna dimas akses baca dan tulis ke laporan.txt tanpa mengubah izin pengguna lain. Perintah yang tepat adalah...',
        options: [
          'sudo chmod u+rw,o-rwx laporan.txt',
          'sudo chown dimas:laporan.txt',
          'sudo setfacl -m u:dimas:rw laporan.txt',
          'sudo chgrp dimas laporan.txt',
        ],
        answer: 2,
        explanation:
          'setfacl menambahkan entri ACL untuk pengguna tertentu tanpa mengubah izin dasar pemilik, grup, dan pengguna lain. Periksa hasilnya dengan getfacl.',
        lesson: '036-special-bits-dan-acl',
      },
    ],
  },
  'rhel-processes': {
    chapterId: 'rhel-processes',
    title: 'Memantau dan Mengelola Proses Linux',
    questions: [
      {
        id: 'rhel-processes-q1',
        prompt:
          'Setelah menekan Ctrl-Z pada program yang berjalan di terminal, apa yang terjadi pada proses tersebut?',
        options: [
          'Proses dihentikan sementara dan menjadi job yang dapat dilanjutkan dengan fg atau bg',
          'Proses langsung dihentikan permanen dan tidak dapat dilanjutkan',
          'Proses dipindahkan ke pengguna lain',
          'Proses tetap berjalan di foreground tanpa perubahan',
        ],
        answer: 0,
        explanation:
          'Ctrl-Z mengirim sinyal stop sehingga proses berhenti sementara sebagai job. Gunakan fg untuk melanjutkannya di foreground atau bg untuk melanjutkannya di background.',
        lesson: '040-memahami-proses-dan-job',
      },
      {
        id: 'rhel-processes-q2',
        prompt: 'Perintah ps -ef paling berguna untuk...',
        options: [
          'Menghentikan proses berdasarkan nama',
          'Melihat seluruh proses beserta PID, PPID, dan perintah lengkapnya',
          'Mengubah prioritas proses',
          'Melihat penggunaan CPU secara interaktif',
        ],
        answer: 1,
        explanation:
          'ps -ef menampilkan snapshot seluruh proses dalam format penuh, termasuk PID dan PPID. Untuk pemantauan interaktif, gunakan top atau htop.',
        lesson: '040-memahami-proses-dan-job',
      },
      {
        id: 'rhel-processes-q3',
        prompt:
          'Mengapa SIGKILL sebaiknya menjadi pilihan terakhir saat menghentikan proses?',
        options: [
          'Karena SIGKILL hanya dapat dikirim oleh pemilik proses',
          'Karena SIGKILL memperlambat sistem',
          'Karena SIGKILL tidak dapat ditangkap proses sehingga proses tidak sempat membersihkan diri',
          'Karena SIGKILL selalu menghentikan seluruh proses di sistem',
        ],
        answer: 2,
        explanation:
          'SIGKILL langsung menghentikan proses di level kernel tanpa ditangani proses. File sementara atau transaksi bisa tertinggal, jadi coba SIGTERM terlebih dahulu.',
        lesson: '041-sinyal-dan-prioritas-proses',
      },
      {
        id: 'rhel-processes-q4',
        prompt: 'Apa efek menjalankan perintah nice -n 10 pada sebuah proses?',
        options: [
          'Menaikkan prioritas proses di atas proses lain',
          'Mengubah proses menjadi layanan systemd',
          'Menghentikan proses setelah 10 detik',
          'Menurunkan prioritas proses dibandingkan nilai nice bawaan 0',
        ],
        answer: 3,
        explanation:
          'Nilai nice yang lebih tinggi berarti prioritas lebih rendah. Rentang nice adalah -20 sampai 19, dan hanya root yang dapat menetapkan nilai negatif untuk menaikkan prioritas.',
        lesson: '041-sinyal-dan-prioritas-proses',
      },
    ],
  },
  'rhel-services': {
    chapterId: 'rhel-services',
    title: 'Mengontrol Service dan Daemon',
    questions: [
      {
        id: 'rhel-services-q1',
        prompt: 'Apa efek perintah sudo systemctl enable --now sshd?',
        options: [
          'Hanya mengaktifkan sshd saat boot tanpa menjalankannya',
          'Mengaktifkan sshd saat boot dan langsung menjalankannya sekarang',
          'Hanya menjalankan sshd sampai reboot berikutnya',
          'Menghentikan lalu menonaktifkan sshd',
        ],
        answer: 1,
        explanation:
          'Opsi --now menggabungkan enable dan start. Unit diaktifkan untuk boot berikutnya sekaligus dijalankan pada sesi saat ini.',
        lesson: '045-systemd-dan-service',
      },
      {
        id: 'rhel-services-q2',
        prompt: 'Perbedaan utama systemctl enable dan systemctl start adalah...',
        options: [
          'start mengatur agar layanan berjalan saat boot, sedangkan enable menjalankannya sekarang',
          'Keduanya sama dan hanya berbeda nama',
          'enable mengatur layanan agar berjalan saat boot, sedangkan start menjalankannya sekarang',
          'start mengubah konfigurasi unit, sedangkan enable memuat ulang systemd',
        ],
        answer: 2,
        explanation:
          'enable mengatur unit agar aktif saat boot, sedangkan start menjalankan layanan pada saat ini. Keduanya sering digabung dengan opsi --now.',
        lesson: '045-systemd-dan-service',
      },
      {
        id: 'rhel-services-q3',
        prompt:
          'Cara yang disarankan untuk mengubah perintah ExecStart pada layanan vendor tanpa menimpa file di /usr/lib/systemd/system adalah...',
        options: [
          'Mengedit langsung file unit vendor',
          'Menjalankan systemctl daemon-reload saja',
          'Membuat salinan unit di direktori home',
          'Menggunakan systemctl edit nama.service untuk membuat file drop-in di /etc/systemd/system',
        ],
        answer: 3,
        explanation:
          'systemctl edit membuat override drop-in di /etc/systemd/system/nama.service.d. Perubahan tetap terpisah dari paket vendor dan lebih mudah ditelusuri.',
        lesson: '046-unit-file-dan-operasi-lanjut',
      },
      {
        id: 'rhel-services-q4',
        prompt:
          'Setelah mengubah file unit layanan, terutama menambah dependensi, langkah apa yang perlu dijalankan sebelum me-restart layanan?',
        options: [
          'sudo systemctl daemon-reload',
          'sudo systemctl disable layanan',
          'sudo journalctl --vacuum-time=1d',
          'sudo systemctl mask layanan',
        ],
        answer: 0,
        explanation:
          'systemd perlu memuat ulang definisi unit dengan daemon-reload agar perubahan file unit dikenali sebelum layanan dijalankan ulang.',
        lesson: '046-unit-file-dan-operasi-lanjut',
      },
    ],
  },
  'rhel-ssh': {
    chapterId: 'rhel-ssh',
    title: 'Mengonfigurasi dan Mengamankan SSH',
    questions: [
      {
        id: 'rhel-ssh-q1',
        prompt:
          'Saat menyiapkan login SSH dengan kunci, file apa yang harus disalin ke ~/.ssh/authorized_keys di server?',
        options: [
          'Private key dari klien',
          'Public key dari klien',
          'Known_hosts dari klien',
          'File konfigurasi sshd_config dari klien',
        ],
        answer: 1,
        explanation:
          'Server menyimpan public key di authorized_keys, sedangkan private key tetap di klien dan tidak boleh dibagikan. Perintah ssh-copy-id dapat membantu penyalinan.',
        lesson: '050-ssh-key-dan-akses',
      },
      {
        id: 'rhel-ssh-q2',
        prompt:
          'Public key sudah ada di authorized_keys, tetapi server tetap menolak login dengan kunci. Penyebab yang perlu diperiksa adalah...',
        options: [
          'File /etc/passwd harus dapat ditulis pengguna',
          'Port SSH harus diubah ke 2222',
          'Izin direktori ~/.ssh dan file authorized_keys terlalu longgar sehingga sshd menolaknya',
          'Public key harus dihapus dari known_hosts',
        ],
        answer: 2,
        explanation:
          'sshd menolak kunci jika izin terlalu terbuka. Pastikan ~/.ssh bernilai 700, authorized_keys bernilai 600, dan keduanya dimiliki pengguna yang benar.',
        lesson: '050-ssh-key-dan-akses',
      },
      {
        id: 'rhel-ssh-q3',
        prompt:
          'Apa langkah aman sebelum menonaktifkan PasswordAuthentication di sshd_config?',
        options: [
          'Hapus semua kunci dari authorized_keys',
          'Matikan firewall agar koneksi SSH tidak terputus',
          'Restart sshd tanpa memeriksa konfigurasi',
          'Uji login dengan kunci dari sesi terminal lain, lalu validasi konfigurasi dengan sudo sshd -t sebelum reload',
        ],
        answer: 3,
        explanation:
          'Pastikan login berbasis kunci sudah berhasil dan konfigurasi valid sebelum reload. Simpan sesi yang masih aktif sebagai jalur pemulihan jika konfigurasi bermasalah.',
        lesson: '051-hardening-sshd',
      },
      {
        id: 'rhel-ssh-q4',
        prompt:
          'Pilihan konfigurasi sshd yang paling tepat untuk mencegah login langsung sebagai root sepenuhnya adalah...',
        options: [
          'PermitRootLogin no',
          'PermitRootLogin prohibit-password',
          'PasswordAuthentication yes',
          'AllowUsers root',
        ],
        answer: 0,
        explanation:
          'PermitRootLogin no menolak semua login root lewat SSH. prohibit-password masih mengizinkan root dengan kunci, sehingga tidak sepenuhnya mencegah login root.',
        lesson: '051-hardening-sshd',
      },
    ],
  },
  'rhel-networking': {
    chapterId: 'rhel-networking',
    title: 'Mengelola Jaringan',
    questions: [
      {
        id: 'rhel-networking-q1',
        prompt:
          'Perintah nmcli yang menampilkan daftar koneksi NetworkManager yang sedang aktif adalah...',
        options: [
          'nmcli device show',
          'nmcli connection show --active',
          'nmcli general status',
          'nmcli networking off',
        ],
        answer: 1,
        explanation:
          'nmcli connection show --active menampilkan profil koneksi yang sedang terpakai. Gunakan nmcli device status untuk melihat status antarmuka.',
        lesson: '055-networkmanager-dan-nmcli',
      },
      {
        id: 'rhel-networking-q2',
        prompt:
          'Setelah mengubah alamat IPv4 sebuah profil dengan nmcli connection modify, langkah agar perubahan segera diterapkan adalah...',
        options: [
          'nmcli connection up nama-profil',
          'nmcli connection delete nama-profil',
          'systemctl disable NetworkManager',
          'nmcli general reload',
        ],
        answer: 0,
        explanation:
          'Perubahan pada profil tersimpan tetapi baru aktif setelah koneksi diaktifkan ulang dengan nmcli connection up. Periksa hasilnya lewat nmcli connection show nama-profil.',
        lesson: '055-networkmanager-dan-nmcli',
      },
      {
        id: 'rhel-networking-q3',
        prompt:
          'Pada keluaran ip route, baris default via 192.168.1.1 dev ens160 menunjukkan...',
        options: [
          'DNS server yang dipakai sistem',
          'Alamat IP host pada antarmuka ens160',
          'Gateway bawaan yang dipakai untuk tujuan di luar subnet lokal',
          'Port yang mendengarkan koneksi masuk',
        ],
        answer: 2,
        explanation:
          'Rute default mengarahkan trafik ke jaringan yang tidak cocok dengan rute lokal. via 192.168.1.1 menunjuk gateway, sedangkan dev ens160 menunjuk antarmuka keluarnya.',
        lesson: '056-ip-routing-dns-dan-port',
      },
      {
        id: 'rhel-networking-q4',
        prompt:
          'Perintah apa yang menampilkan port TCP dan UDP yang mendengarkan beserta proses pemiliknya?',
        options: ['ip addr show', 'nmcli device wifi list', 'getent hosts', 'sudo ss -tulpn'],
        answer: 3,
        explanation:
          'Opsi -t dan -u membatasi ke TCP dan UDP, -l hanya menampilkan soket yang mendengarkan, -p menampilkan proses, dan -n mencegah resolusi nama.',
        lesson: '056-ip-routing-dns-dan-port',
      },
    ],
  },
};
