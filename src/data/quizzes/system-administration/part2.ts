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
          'Agar akun dapat login tanpa perlu memasukkan password',
          'Karena UID itu ditujukan untuk layanan, bukan pengguna manusia',
          'Supaya akun otomatis dimasukkan ke grup wheel',
          'Untuk mencegah akun memiliki direktori home sendiri',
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
          'Mengedit langsung /etc/sudoers dengan editor teks biasa',
          'Menyalin file /etc/sudoers ke direktori home pengguna',
          'Menjalankan usermod -aG wheel ops tanpa menulis aturan khusus apa pun',
          'Membuat file di /etc/sudoers.d lalu memvalidasinya dengan sudo visudo -f',
        ],
        answer: 3,
        explanation:
          'Aturan khusus sebaiknya diletakkan di /etc/sudoers.d. Jalankan sudo visudo -f untuk file tersebut agar sintaks diperiksa sebelum disimpan.',
        lesson: '032-kebijakan-password-dan-sudo',
      },
      {
        id: 'rhel-users-q5',
        prompt:
          'Akun rani dikunci dengan passwd -l, tetapi ia masih bisa login lewat kunci SSH. Perintah apa yang menonaktifkan akun tersebut sepenuhnya?',
        options: ['sudo passwd -u rani', 'sudo usermod -U rani', 'sudo chage -E 0 rani', 'sudo chage -l rani'],
        answer: 2,
        explanation:
          'passwd -l hanya mengunci password dan tidak memblokir login dengan kunci SSH. chage -E 0 membuat akun kedaluwarsa sehingga semua login ditolak, termasuk lewat SSH.',
        lesson: '032-kebijakan-password-dan-sudo',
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
          'Pemilik dapat membaca dan menulis, grup hanya membaca, other tanpa akses',
          'Pemilik dan grup dapat menulis, sedangkan other hanya dapat membaca',
          'Pemilik hanya dapat menulis, sedangkan grup dapat membaca dan menulis',
          'Semua pengguna dapat membaca, tetapi hanya pemilik yang dapat menulis',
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
          'File baru di dalamnya otomatis dapat dieksekusi oleh semua pengguna',
          'File baru mewarisi grup direktori dan subdirektori ikut memakai setgid',
          'Pemilik setiap file baru di direktori itu selalu diubah menjadi root',
          'Pengguna lain tidak dapat menghapus file milik anggota grup tersebut',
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
      {
        id: 'rhel-permissions-q5',
        prompt:
          'Direktori tukar tim memakai mode 3770 sehingga setgid dan sticky bit aktif. Apa efek sticky bit pada direktori tersebut?',
        options: [
          'Semua anggota grup dapat menghapus file milik siapa pun',
          'Anggota grup hanya dapat menghapus atau mengganti nama file miliknya sendiri',
          'Hanya root yang dapat membuat file baru di direktori tersebut',
          'File baru di direktori otomatis dapat dieksekusi semua anggota grup',
        ],
        answer: 1,
        explanation:
          'Sticky bit membatasi penghapusan dan penggantian nama file hanya untuk pemilik file, pemilik direktori, atau root. Setgid tetap menjaga grup file baru.',
        lesson: '037-permission-direktori-bersama',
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
          'Proses berhenti sementara sebagai job dan dapat dilanjutkan dengan fg atau bg',
          'Proses langsung dihentikan permanen sehingga tidak dapat dilanjutkan lagi',
          'Proses dipindahkan ke akun pengguna lain yang sedang aktif di sistem',
          'Proses tetap berjalan di foreground tanpa ada perubahan status sama sekali',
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
          'Menghentikan proses berdasarkan nama yang ditentukan',
          'Melihat seluruh proses beserta PID, PPID, dan perintah lengkapnya',
          'Mengubah prioritas proses yang sedang berjalan di sistem',
          'Melihat penggunaan CPU secara interaktif dengan tampilan berwarna',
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
          'Karena SIGKILL hanya dapat dikirim oleh pemilik proses yang bersangkutan',
          'Karena SIGKILL selalu memperlambat seluruh proses lain di sistem',
          'Karena SIGKILL tak dapat ditangkap sehingga proses tidak sempat membersihkan diri',
          'Karena SIGKILL selalu menghentikan semua proses yang berjalan di sistem',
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
          'Menaikkan prioritas proses di atas proses lain di sistem',
          'Mengubah proses tersebut menjadi sebuah layanan systemd',
          'Menghentikan proses secara otomatis setelah sepuluh detik',
          'Menurunkan prioritas proses dibandingkan nilai nice bawaan 0',
        ],
        answer: 3,
        explanation:
          'Nilai nice yang lebih tinggi berarti prioritas lebih rendah. Rentang nice adalah -20 sampai 19, dan hanya root yang dapat menetapkan nilai negatif untuk menaikkan prioritas.',
        lesson: '041-sinyal-dan-prioritas-proses',
      },
      {
        id: 'rhel-processes-q5',
        prompt:
          'Sebuah proses berstatus D di ps dan tidak merespons SIGTERM maupun SIGKILL. Apa yang paling mungkin terjadi?',
        options: [
          'Proses zombie menunggu status diambil oleh proses induknya',
          'Proses berada di antrean runnable dan hanya perlu CPU lebih banyak',
          'Proses kehilangan kendali terminal setelah menerima Ctrl-Z',
          'Proses menunggu I/O selesai sehingga sinyal baru ditangani setelahnya',
        ],
        answer: 3,
        explanation:
          'Status D berarti proses sedang menunggu I/O dan tidak memproses sinyal sampai I/O selesai. Zombie berstatus Z, tidak memakai CPU, dan tidak dapat dibunuh; perbaikannya lewat proses induk.',
        lesson: '042-mendiagnosis-proses-bermasalah',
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
          'Mengedit langsung file unit vendor di /usr/lib/systemd/system',
          'Menjalankan systemctl daemon-reload saja setelah perubahan manual',
          'Menyalin file unit vendor ke direktori home lalu mengeditnya',
          'Memakai systemctl edit nama.service untuk drop-in di /etc/systemd/system',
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
      {
        id: 'rhel-services-q5',
        prompt:
          'Unit layanan gagal dengan ExecMainStatus=203 dan Result=exit-code. Penyebab yang paling mungkin adalah...',
        options: [
          'ExecStart menunjuk path salah atau file tidak dapat dieksekusi',
          'Layanan berhenti karena dependensi jaringan belum aktif',
          'Port yang dipakai layanan sudah dipakai proses lain',
          'SELinux menolak akses tulis ke direktori log layanan',
        ],
        answer: 0,
        explanation:
          'Status 203/EXEC menandakan systemd gagal menjalankan perintah ExecStart, biasanya karena path salah atau izin eksekusi. Periksa path absolut dan uji perintah sebagai user layanan.',
        lesson: '047-dependensi-dan-troubleshooting-service',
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
          'File /etc/passwd harus dapat ditulis oleh pengguna tersebut',
          'Port SSH pada server harus diubah terlebih dahulu ke 2222',
          'Izin ~/.ssh atau authorized_keys terlalu longgar sehingga ditolak',
          'Public key pengguna harus dihapus dulu dari file known_hosts',
        ],
        answer: 2,
        explanation:
          'sshd menolak kunci jika izin terlalu terbuka. Pastikan ~/.ssh bernilai 700, authorized_keys bernilai 600, dan keduanya dimiliki pengguna yang benar.',
        lesson: '050-ssh-key-dan-akses',
      },
      {
        id: 'rhel-ssh-q3',
        prompt:
          'Apa langkah aman sebelum menonaktifkan PasswordAuthentication lewat drop-in /etc/ssh/sshd_config.d/*.conf?',
        options: [
          'Menghapus semua kunci dari authorized_keys lalu menguji ulang login',
          'Mematikan firewall agar sesi SSH yang sedang aktif tidak terputus',
          'Me-restart sshd berulang kali tanpa memeriksa hasil konfigurasi',
          'Menguji login kunci dari sesi lain dan memvalidasi drop-in dengan sshd -t',
        ],
        answer: 3,
        explanation:
          'Pastikan login berbasis kunci sudah berhasil dan konfigurasi valid sebelum reload. Letakkan direktif di drop-in sshd_config.d agar mudah ditinjau dan dikembalikan, lalu simpan sesi yang masih aktif sebagai jalur pemulihan.',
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
      {
        id: 'rhel-ssh-q5',
        prompt: 'Apa fungsi perintah ssh -R 9000:localhost:3000 web1?',
        options: [
          'Local forwarding yang membuka port 9000 di klien lalu diteruskan ke web1',
          'Remote forwarding yang membuka port 9000 di server web1 lalu diteruskan ke klien',
          'Dynamic forwarding yang menyediakan proxy SOCKS5 di port 9000',
          'ProxyJump yang meneruskan koneksi SSH melalui port 9000',
        ],
        answer: 1,
        explanation:
          'Opsi -R menjalankan remote forwarding: port 9000 dibuka di server web1 dan koneksinya diteruskan ke localhost:3000 di klien. Opsi -L adalah local forwarding dan -D adalah dynamic forwarding.',
        lesson: '052-ssh-agent-dan-port-forwarding',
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
          'Pada keluaran ip route, baris default via 192.0.2.1 dev ens192 menunjukkan...',
        options: [
          'Server DNS yang sedang dipakai oleh sistem untuk resolusi nama',
          'Alamat IP host pada antarmuka jaringan bernama ens160',
          'Gateway bawaan yang dipakai untuk tujuan di luar subnet lokal',
          'Daftar port yang mendengarkan koneksi masuk di host tersebut',
        ],
        answer: 2,
        explanation:
          'Rute default mengarahkan trafik ke jaringan yang tidak cocok dengan rute lokal. via 192.0.2.1 menunjuk gateway, sedangkan dev ens192 menunjuk antarmuka keluarnya.',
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
      {
        id: 'rhel-networking-q5',
        prompt:
          'Ping ke 1.1.1.1 berhasil, tetapi curl ke https://example.com gagal karena nama tidak ditemukan. Lapisan mana yang perlu diperiksa?',
        options: [
          'Link antarmuka, karena perangkat harus UP sebelum DNS diuji',
          'Gateway dan rute default, karena trafik keluar diatur di sana',
          'Firewall host, karena paket DNS sering ditolak secara diam-diam',
          'Resolusi nama, termasuk server DNS di profil dan urutan nsswitch',
        ],
        answer: 3,
        explanation:
          'Alamat IP dapat dijangkau, jadi masalah ada di resolusi nama. Periksa /etc/resolv.conf, DNS pada profil NetworkManager, getent hosts, dan urutan sumber di /etc/nsswitch.conf.',
        lesson: '057-troubleshooting-jaringan-berlapis',
      },
    ],
  },
};
