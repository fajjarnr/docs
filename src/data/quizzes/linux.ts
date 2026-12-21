import type { UnitQuiz } from './types';

export const linuxQuizzes: Record<string, UnitQuiz> = {
  'linux-filesystem': {
    unitId: 'linux-filesystem',
    title: 'Shell dan filesystem',
    questions: [
      {
        id: 'linux-filesystem-q1',
        prompt: 'Menurut Filesystem Hierarchy Standard, direktori mana yang umumnya menyimpan konfigurasi host seperti sshd_config dan fstab?',
        options: ['/var', '/etc', '/srv', '/tmp'],
        answer: 1,
        explanation:
          'FHS menempatkan konfigurasi host di /etc, sedangkan /var menyimpan data yang berubah seperti log, /srv untuk data layanan, dan /tmp untuk file sementara.',
        lesson: '00-shell-dan-filesystem',
      },
      {
        id: 'linux-filesystem-q2',
        prompt: 'Anda ingin melihat daftar file di /tmp yang berumur lebih dari tujuh hari sebelum memutuskan penghapusan. Perintah mana yang paling tepat?',
        options: [
          'ls /tmp/*.log && rm -rf /tmp/*',
          'du -sh /tmp/* --max-depth=1',
          'find /tmp -type f -mtime +7 -print',
          'chmod -R 700 /tmp',
        ],
        answer: 2,
        explanation:
          'find dengan -type f dan -mtime +7 menyaring file biasa yang lebih tua dari tujuh hari, sedangkan -print menampilkan hasilnya lebih dulu agar aman sebelum menjalankan -delete atau -exec rm.',
        lesson: '00-shell-dan-filesystem',
      },
      {
        id: 'linux-filesystem-q3',
        prompt: 'Apa tujuan opsi -a pada perintah usermod -aG sudo deploy?',
        options: [
          'Menghapus pengguna dari semua grup lalu memasukkannya ke grup sudo',
          'Menambahkan pengguna ke grup sudo tanpa menghapus keanggotaan grup lain',
          'Membuat home directory pengguna deploy secara otomatis',
          'Mengubah shell login pengguna deploy menjadi /bin/bash',
        ],
        answer: 1,
        explanation:
          'Opsi -G tanpa a menimpa seluruh daftar grup pengguna, sedangkan -aG menambahkan grup baru sambil mempertahankan keanggotaan yang sudah ada.',
        lesson: '01-user-permission-dan-proses',
      },
      {
        id: 'linux-filesystem-q4',
        prompt: 'Saat sebuah proses perlu dihentikan, mengapa SIGTERM sebaiknya dicoba lebih dulu sebelum SIGKILL?',
        options: [
          'Karena SIGTERM lebih cepat dieksekusi kernel daripada SIGKILL',
          'Karena SIGKILL hanya bisa dikirim oleh systemd, bukan oleh pengguna',
          'Karena SIGTERM hanya berlaku untuk proses yang berjalan di background',
          'Karena SIGTERM memberi proses kesempatan berhenti rapi dan membersihkan diri, sedangkan SIGKILL mematikan paksa tanpa itu',
        ],
        answer: 3,
        explanation:
          'SIGTERM meminta proses berhenti dengan rapi sehingga mampu membersihkan sumber daya, sementara SIGKILL langsung mematikan proses tanpa memberi kesempatan tersebut.',
        lesson: '01-user-permission-dan-proses',
      },
    ],
  },
  'linux-service': {
    unitId: 'linux-service',
    title: 'Layanan dan jaringan',
    questions: [
      {
        id: 'linux-service-q1',
        prompt: 'Apa perbedaan systemctl start dan systemctl enable untuk sebuah unit service?',
        options: [
          'start menjalankannya sekarang, sedangkan enable membuatnya otomatis menyala saat boot',
          'start membuatnya menyala saat boot, sedangkan enable menjalankannya sekarang',
          'Keduanya identik, hanya nama alias yang berbeda',
          'start hanya untuk unit timer, sedangkan enable hanya untuk unit service',
        ],
        answer: 0,
        explanation:
          'start menjalankan service pada saat ini, sedangkan enable mengatur autostart saat boot; kombinasi enable --now melakukan keduanya sekaligus.',
        lesson: '02-systemd-dan-paket',
      },
      {
        id: 'linux-service-q2',
        prompt: 'Apa efek menjalankan sudo apt update pada distribusi Debian atau Ubuntu?',
        options: [
          'Memasang pembaruan keamanan untuk semua paket terpasang',
          'Menghapus dependensi yang tidak lagi digunakan',
          'Menyegarkan indeks metadata paket tanpa memasang pembaruan',
          'Membuat daftar semua paket yang terpasang di sistem',
        ],
        answer: 2,
        explanation:
          'apt update hanya memperbarui indeks metadata dari repositori; pembaruan paket baru dipasang dengan apt upgrade atau perintah setara.',
        lesson: '02-systemd-dan-paket',
      },
      {
        id: 'linux-service-q3',
        prompt: 'Perintah ss -tulpn digunakan untuk memeriksa apa?',
        options: [
          'Tabel rute dan gateway default',
          'Isi /etc/hosts dan resolver DNS',
          'Sertifikat TLS dan tanggal kedaluwarsanya',
          'Socket TCP dan UDP yang sedang mendengarkan beserta prosesnya',
        ],
        answer: 3,
        explanation:
          'Opsi -t dan -u memilih TCP dan UDP, -l membatasi pada socket listening, -p menampilkan proses, dan -n memakai nomor port tanpa resolusi nama.',
        lesson: '03-jaringan-dan-ssh',
      },
      {
        id: 'linux-service-q4',
        prompt: 'Anda menonaktifkan PasswordAuthentication di sshd_config untuk memperketat akses. Langkah apa yang harus dilakukan sebelum menutup sesi SSH yang sedang aktif?',
        options: [
          'Menguji login dengan kunci di sesi SSH baru dan memastikan sshd -t lolos validasi',
          'Mengganti port SSH ke nomor acak agar tidak dipindai',
          'Menonaktifkan firewall agar koneksi SSH tidak terblokir',
          'Menghapus seluruh isi authorized_keys lalu membuat ulang',
        ],
        answer: 0,
        explanation:
          'Perubahan sshd harus divalidasi dan diuji dari sesi SSH baru sebelum sesi lama ditutup, agar pengguna tidak terkunci bila kunci belum berfungsi atau konfigurasi salah.',
        lesson: '03-jaringan-dan-ssh',
      },
    ],
  },
  'linux-operations': {
    unitId: 'linux-operations',
    title: 'Operasi server',
    questions: [
      {
        id: 'linux-operations-q1',
        prompt: 'Filesystem ext4 masih melaporkan banyak byte kosong melalui df -h, tetapi pembuatan file baru gagal. Pemeriksaan apa yang paling relevan dilakukan?',
        options: [
          'Memeriksa ukuran sertifikat TLS dengan openssl s_client',
          'Memeriksa penggunaan inode dengan df -i',
          'Menjalankan ulang layanan dengan systemctl restart',
          'Mengubah kebijakan firewall dengan ufw status',
        ],
        answer: 1,
        explanation:
          'ext4 dapat kehabisan inode meskipun masih ada ruang byte, biasanya karena banyak file kecil; df -i menunjukkan pemakaian inode per filesystem.',
        lesson: '04-disk-dan-backup',
      },
      {
        id: 'linux-operations-q2',
        prompt: 'Mengapa entri /etc/fstab sebaiknya memakai UUID dan diuji dengan mount -a?',
        options: [
          'Karena UUID membuat disk lebih cepat dibaca selama boot',
          'Karena mount -a sekaligus memformat partisi yang belum punya filesystem',
          'Karena UUID tidak berubah saat penamaan device berubah, dan mount -a memverifikasi fstab sebelum reboot',
          'Karena fstab hanya bisa dibaca setelah mount -a dijalankan',
        ],
        answer: 2,
        explanation:
          'Nama device seperti /dev/sdb1 dapat berubah antar boot sehingga fstab memakai UUID, dan mount -a menguji entri agar kesalahan tidak membuat sistem gagal boot.',
        lesson: '04-disk-dan-backup',
      },
      {
        id: 'linux-operations-q3',
        prompt: 'Dalam skrip bash, apa manfaat kombinasi set -euo pipefail?',
        options: [
          'Membuat skrip berjalan lebih cepat dengan menghindari pencatatan log',
          'Menghentikan skrip saat perintah gagal, menolak variabel tak terdefinisi, dan menggagalkan pipeline bila ada perintah yang gagal',
          'Mengubah semua perintah menjadi berjalan sebagai superuser',
          'Menjadikan skrip otomatis berjalan ulang saat terjadi error',
        ],
        answer: 1,
        explanation:
          'set -e menghentikan skrip pada kegagalan, set -u menangkap variabel yang belum didefinisikan, dan pipefail membuat status pipeline mencerminkan kegagalan perintah di dalamnya.',
        lesson: '05-script-dan-troubleshooting',
      },
      {
        id: 'linux-operations-q4',
        prompt: 'Saat menangani layanan yang gagal, urutan pemeriksaan awal yang disarankan dalam bab troubleshooting adalah?',
        options: [
          'Ubah konfigurasi firewall, lalu restart server, lalu baca log',
          'Langsung kirim SIGKILL ke semua proses aplikasi lalu pasang ulang paket',
          'Periksa sertifikat TLS lebih dulu, lalu DNS, lalu status layanan',
          'Periksa kesehatan host, status unit dan log, validasi konfigurasi, baru port, jaringan, dan dependensi',
        ],
        answer: 3,
        explanation:
          'Troubleshooting disarankan berurutan dari lapisan bawah: sumber daya host, status dan log layanan, validasi konfigurasi, port, jaringan, kemudian dependensi.',
        lesson: '05-script-dan-troubleshooting',
      },
    ],
  },
};
