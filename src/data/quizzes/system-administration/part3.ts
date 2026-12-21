import type { ChapterQuiz } from '../types';

export const sysadminQuizzesPart3: Record<string, ChapterQuiz> = {
  'rhel-packages': {
    chapterId: 'rhel-packages',
    title: 'Memasang dan Memperbarui Paket Software',
    questions: [
      {
        id: 'rhel-packages-q1',
        prompt:
          'Anda tahu perintah semanage dibutuhkan, tetapi tidak tahu paket mana yang menyediakannya. Perintah DNF apa yang paling tepat dipakai?',
        options: [
          'dnf search semanage',
          'dnf provides */semanage',
          'dnf info semanage',
          'dnf repolist semanage',
        ],
        answer: 1,
        explanation:
          'dnf provides mencari paket berdasarkan nama file atau perintah yang disediakan, sehingga cocok ketika Anda tahu nama perintah tetapi bukan nama paketnya. dnf search hanya mencocokkan metadata nama dan deskripsi.',
        lesson: '060-manajemen-paket-dnf',
      },
      {
        id: 'rhel-packages-q2',
        prompt:
          'Perintah rpm -qf /etc/ssh/sshd_config menghasilkan nama paket. Apa informasi yang ditampilkan perintah tersebut?',
        options: [
          'Daftar seluruh file yang dimiliki paket openssh-server',
          'Versi paket yang tersedia di repositori',
          'Paket terpasang yang memiliki file tersebut di database RPM',
          'Isi file konfigurasi yang berubah setelah instalasi',
        ],
        answer: 2,
        explanation:
          'rpm -qf menanyakan database RPM tentang paket pemilik sebuah file. Perintah ini bekerja tanpa repositori karena membaca catatan paket yang sudah terpasang.',
        lesson: '061-rpm-dan-repositori',
      },
      {
        id: 'rhel-packages-q3',
        prompt:
          'Pembaruan paket gagal karena verifikasi tanda tangan GPG, dan seseorang menyarankan mengubah gpgcheck=0 di file .repo. Apa respons yang paling tepat?',
        options: [
          'Jangan matikan gpgcheck; periksa kunci GPG yang belum diimpor atau repo yang salah',
          'Matikan gpgcheck karena verifikasi tanda tangan tidak penting untuk paket internal',
          'Hapus repositori tersebut lalu pasang paket dari repositori pihak ketiga',
          'Jalankan dnf clean all lalu ulangi pembaruan dengan gpgcheck=0 sementara',
        ],
        answer: 0,
        explanation:
          'gpgcheck memastikan paket berasal dari sumber tepercaya dan tidak diubah. Error verifikasi biasanya berarti kunci GPG belum diimpor atau repositori salah konfigurasi, bukan izin untuk menonaktifkan pemeriksaan.',
        lesson: '061-rpm-dan-repositori',
      },
      {
        id: 'rhel-packages-q4',
        prompt:
          'Anda ingin membalik transaksi DNF nomor 12, tetapi paketnya sudah tidak tersedia di repositori. Apa yang perlu dipahami?',
        options: [
          'dnf history undo 12 selalu berhasil selama dijalankan sebagai root',
          'dnf history undo 12 hanya menampilkan rencana tanpa mengubah paket',
          'dnf history undo 12 bisa gagal jika paket hilang dari repo atau dependensi berubah',
          'dnf history undo 12 menghapus riwayat transaksi tanpa mengubah paket terpasang',
        ],
        answer: 2,
        explanation:
          'history undo berusaha membalik transaksi dengan memasang atau menghapus paket, tetapi bergantung pada ketersediaan paket di repositori dan keadaan dependensi. Snapshot atau backup tetap diperlukan untuk pemulihan.',
        lesson: '060-manajemen-paket-dnf',
      },
      {
        id: 'rhel-packages-q5',
        prompt:
          'Apa perbedaan dnf history rollback 12 dibanding dnf history undo 12?',
        options: [
          'rollback mengembalikan kondisi sebelum transaksi 12 dan semua transaksi sesudahnya',
          'rollback hanya membalik transaksi 12 saja tanpa menyentuh transaksi yang lebih baru',
          'rollback menghapus seluruh riwayat transaksi lalu mengosongkan cache metadata DNF',
          'rollback mengunduh ulang semua paket dari repositori lalu memasang ulang transaksi 12',
        ],
        answer: 0,
        explanation:
          'undo membalik satu transaksi saja, sedangkan rollback mengembalikan sistem ke kondisi sebelum nomor transaksi yang disebut sehingga transaksi sesudahnya ikut dibatalkan.',
        lesson: '062-grup-modul-dan-riwayat-dnf',
      },
    ],
  },
  'rhel-filesystems': {
    chapterId: 'rhel-filesystems',
    title: 'Mengakses Filesystem Linux',
    questions: [
      {
        id: 'rhel-filesystems-q1',
        prompt:
          'Mengapa entri /etc/fstab sebaiknya memakai UUID alih-alih nama perangkat seperti /dev/sdb1?',
        options: [
          'Karena fstab tidak mendukung nama perangkat sama sekali',
          'Karena UUID tetap stabil saat urutan disk berubah setelah disk ditambah atau dihapus',
          'Karena UUID membuat filesystem lebih cepat diakses',
          'Karena UUID diperlukan agar filesystem bisa di-mount meski masih terpasang',
        ],
        answer: 1,
        explanation:
          'Nama perangkat seperti /dev/sdb bisa berpindah saat disk ditambah atau dihapus, sedangkan UUID melekat pada filesystem. UUID harus disalin dari blkid, bukan ditulis dari ingatan.',
        lesson: '066-mount-fstab-dan-ruang-disk',
      },
      {
        id: 'rhel-filesystems-q2',
        prompt:
          'Filesystem apa yang menjadi default di RHEL 9 dan tidak bisa diperkecil ukurannya?',
        options: ['ext4', 'ext3', 'vfat', 'XFS'],
        answer: 3,
        explanation:
          'XFS adalah default RHEL 9. XFS bisa diperbesar saat mounted dengan xfs_growfs, tetapi tidak mendukung penyusutan. Jika perlu memperkecil, ext4 adalah pilihan dengan konsekuensi harus unmount.',
        lesson: '065-partisi-dan-filesystem',
      },
      {
        id: 'rhel-filesystems-q3',
        prompt:
          'Setelah menambahkan baris baru ke /etc/fstab, perintah apa yang paling tepat untuk menguji konfigurasi sebelum reboot?',
        options: [
          'sudo mount -a',
          'sudo mount -o remount /',
          'sudo umount -l /data',
          'sudo xfs_repair /dev/sdb1',
        ],
        answer: 0,
        explanation:
          'mount -a mencoba memasang semua entri fstab yang belum terpasang dan akan melaporkan error. Jika selesai tanpa error, konfigurasi fstab valid dan boot tidak akan masuk mode darurat karena entri tersebut.',
        lesson: '066-mount-fstab-dan-ruang-disk',
      },
      {
        id: 'rhel-filesystems-q4',
        prompt:
          'df -h menunjukkan masih ada ruang byte, tetapi pembuatan file baru gagal. Pemeriksaan apa yang paling relevan dilakukan berikutnya?',
        options: [
          'swapon --show untuk memeriksa swap',
          'lsblk untuk memeriksa nomor partisi',
          'df -i untuk memeriksa pemakaian inode',
          'du -sh /var/log/* untuk mencari file besar',
        ],
        answer: 2,
        explanation:
          'Filesystem bisa penuh karena inode habis meskipun ruang byte masih tersedia, misalnya akibat banyak file kecil. df -i menampilkan pemakaian inode.',
        lesson: '066-mount-fstab-dan-ruang-disk',
      },
      {
        id: 'rhel-filesystems-q5',
        prompt:
          'Direktori /data hanya berisi file arsip dan tidak perlu menjalankan biner. Opsi mount apa yang tepat untuk membatasinya?',
        options: [
          'defaults,exec,suid,dev untuk menjaga kompatibilitas aplikasi arsip lama',
          'defaults,nodev,nosuid,noexec untuk menolak perangkat, setuid, dan eksekusi',
          'defaults,ro,exec,suid agar file tetap bisa dijalankan pengguna',
          'defaults,noatime,nodev,suid agar waktu akses tidak diperbarui',
        ],
        answer: 1,
        explanation:
          'Untuk direktori data yang hanya berisi file, nodev, nosuid, dan noexec mengurangi risiko, sedangkan noexec melarang eksekusi biner atau skrip dari filesystem tersebut.',
        lesson: '067-swap-dan-opsi-mount-aman',
      },
    ],
  },
  'rhel-support': {
    chapterId: 'rhel-support',
    title: 'Menganalisis Server dan Mendapatkan Dukungan',
    questions: [
      {
        id: 'rhel-support-q1',
        prompt: 'Apa fungsi utama sos report saat menangani masalah server?',
        options: [
          'Memperbaiki konfigurasi layanan yang gagal secara otomatis saat dijalankan',
          'Mengumpulkan konfigurasi, log, dan paket dalam arsip untuk analisis atau dukungan',
          'Menghapus data sensitif dari sistem sebelum tiket dukungan dibuat',
          'Menjalankan ulang semua layanan yang berstatus failed setelah reboot',
        ],
        answer: 1,
        explanation:
          'sos report mengumpulkan konfigurasi, log, dan informasi paket ke arsip di /var/tmp. Alat ini tidak memperbaiki apa pun; isinya menjadi bukti untuk analisis dan dukungan.',
        lesson: '071-triage-dan-dukungan-red-hat',
      },
      {
        id: 'rhel-support-q2',
        prompt: 'Perintah journalctl -p err -b menampilkan apa?',
        options: [
          'Semua log dari semua boot yang berisi kata error',
          'Lima puluh baris log terakhir untuk unit yang gagal',
          'Pesan log tingkat error dan lebih berat sejak boot saat ini',
          'Log kernel yang tersimpan di /var/log/dmesg',
        ],
        answer: 2,
        explanation:
          '-p err memfilter prioritas error dan lebih berat, sedangkan -b membatasi pada boot saat ini. Ini mempercepat pencarian pesan penting setelah perubahan atau reboot.',
        lesson: '070-quick-health-check-server',
      },
      {
        id: 'rhel-support-q3',
        prompt:
          'uptime menunjukkan load average 12.0 pada server dengan 4 CPU. Apa langkah pemeriksaan yang paling masuk akal?',
        options: [
          'Periksa proses di top atau ps dan cek tekanan I/O karena load jauh di atas jumlah CPU',
          'Menganggap server normal karena load average tidak berkaitan langsung dengan jumlah CPU',
          'Langsung menjalankan kill -9 pada proses dengan memori terbesar',
          'Mengabaikan load dan fokus pada df karena masalahnya pasti ruang disk',
        ],
        answer: 0,
        explanation:
          'Load average perlu dibandingkan dengan jumlah CPU dari nproc. Nilai jauh di atas jumlah CPU dalam waktu lama menandakan antrean proses atau tekanan I/O, sehingga perlu ditelusuri lewat top, ps, atau pengukuran I/O.',
        lesson: '070-quick-health-check-server',
      },
      {
        id: 'rhel-support-q4',
        prompt:
          'Sebuah proses di top berstatus D dan tidak merespons sinyal kill. Apa arti status tersebut?',
        options: [
          'Proses zombie yang sudah selesai tetapi belum dibersihkan induknya',
          'Proses yang dihentikan sementara oleh pengguna dengan Ctrl+Z',
          'Proses anak yang menunggu input dari terminal',
          'Proses yang tidak dapat diinterupsi karena sedang menunggu I/O',
        ],
        answer: 3,
        explanation:
          'State D adalah uninterruptible sleep; proses biasanya menunggu operasi I/O dan tidak bisa dihentikan dengan sinyal. State Z adalah zombie, sedangkan proses berhenti oleh Ctrl+Z berstatus T.',
        lesson: '070-quick-health-check-server',
      },
      {
        id: 'rhel-support-q5',
        prompt:
          'Mengapa baseline kesehatan server sebaiknya diambil pada jam yang konsisten?',
        options: [
          'Agar ukuran file laporan selalu sama panjang di setiap jadwal pemeriksaan',
          'Agar semua server memakai jadwal reboot dan patch yang identik setiap hari',
          'Agar hasil hari ini bisa dibandingkan dengan baseline pada beban kerja yang sama',
          'Agar swap dan cache selalu kosong sebelum pemeriksaan dimulai',
        ],
        answer: 2,
        explanation:
          'Baseline hanya berguna jika dibandingkan pada kondisi sebanding; pemeriksaan pagi sebelum beban puncak tidak bisa dibandingkan dengan pemeriksaan malam yang sibuk.',
        lesson: '072-baseline-kesehatan-berkala',
      },
    ],
  },
  'rhel-review-1': {
    chapterId: 'rhel-review-1',
    title: 'Review Komprehensif 1',
    questions: [
      {
        id: 'rhel-review-1-q1',
        prompt:
          'Tim aplikasi membutuhkan direktori bersama /srv/appdata milik grup appteam, dan file baru di dalamnya harus otomatis bergrup appteam. Pengaturan apa yang dicari di checkpoint?',
        options: [
          'Sticky bit pada direktori dengan chmod 1777 dan grup appteam',
          'Setgid bit pada direktori dengan chmod g+s dan kepemilikan grup appteam',
          'ACL default hanya untuk pemilik direktori dan tidak berlaku untuk grup',
          'Izin 0777 tanpa memperhatikan kepemilikan grup appteam',
        ],
        answer: 1,
        explanation:
          'Setgid pada direktori membuat file baru mewarisi grup direktori. Kepemilikan grup appteam dan setgid dapat diverifikasi dengan ls -ld yang menampilkan grup appteam dan bit setgid.',
        lesson: '075-review-1-command-line-dan-sistem',
      },
      {
        id: 'rhel-review-1-q2',
        prompt:
          'Layanan web berjalan dan mendengarkan port 80, tetapi tidak bisa diakses dari host lain. Di RHEL 9 dengan firewalld, langkah mana yang membuka akses HTTP secara permanen?',
        options: [
          'firewall-cmd --reload saja tanpa menambah layanan ke konfigurasi',
          'systemctl restart firewalld lalu ulangi pengujian curl dari host klien',
          'firewall-cmd --add-service=http tanpa opsi --permanent lalu reload',
          'firewall-cmd --add-service=http --permanent lalu firewall-cmd --reload',
        ],
        answer: 3,
        explanation:
          'Perubahan permanen ditulis ke konfigurasi dengan --permanent, tetapi baru berlaku setelah --reload. Tanpa --permanent, aturan hilang saat reload atau reboot.',
        lesson: '076-review-1-layanan-jaringan-paket',
      },
      {
        id: 'rhel-review-1-q3',
        prompt:
          'Anda mengonfigurasi alamat statis 192.0.2.50/24 dengan nmcli dan ingin perubahan bertahan setelah reboot. Apa yang perlu dipastikan?',
        options: [
          'Profil memakai ipv4.method manual dan connection.autoconnect bernilai yes',
          'Alamat ditambahkan langsung dengan ip addr add agar cepat berlaku',
          'Profil dibuat tanpa nama agar otomatis aktif',
          'DNS dikosongkan sehingga koneksi tidak menunggu timeout',
        ],
        answer: 0,
        explanation:
          'ipv4.method manual memastikan alamat statis dipakai, dan connection.autoconnect yes membuat profil aktif kembali saat boot. ip addr add bersifat sementara dan hilang setelah reboot.',
        lesson: '076-review-1-layanan-jaringan-paket',
      },
      {
        id: 'rhel-review-1-q4',
        prompt:
          'Pada lab paket dan filesystem, pasangan pemeriksaan mana yang paling tepat untuk memastikan /srv/data terpasang permanen dengan benar?',
        options: [
          'rpm -qa | grep xfs dan lsblk tanpa memeriksa isi /etc/fstab',
          'mount | grep /srv/data saja setelah sistem selesai reboot',
          'UUID di blkid sama dengan di /etc/fstab dan mount -a tanpa error',
          'df -hT /srv/data dan menghapus entri fstab setelah mount berhasil',
        ],
        answer: 2,
        explanation:
          'Pemeriksaan permanen mencakup kecocokan UUID antara blkid dan fstab, serta mount -a yang berhasil. lsblk -f dan df -hT membantu memverifikasi filesystem XFS dan titik mount.',
        lesson: '076-review-1-layanan-jaringan-paket',
      },
      {
        id: 'rhel-review-1-q5',
        prompt:
          'Apa langkah pertama yang disarankan sebelum mengerjakan tugas praktik RHEL yang dibatasi waktu?',
        options: [
          'Langsung mengubah konfigurasi layanan lalu memeriksa error di akhir',
          'Mengaktifkan semua layanan yang belum jalan agar tidak ada yang terlewat',
          'Menghapus konfigurasi lama agar kondisi server bersih sejak awal',
          'Membaca kebutuhan, memeriksa keadaan awal, dan mencatat rollback perubahan',
        ],
        answer: 3,
        explanation:
          'Tugas praktik sering gagal karena salah membaca kebutuhan atau melompati keadaan awal; catat kondisi awal dan siapkan rollback sebelum mengubah apa pun.',
        lesson: '077-strategi-tugas-praktik-rhel',
      },
    ],
  },
  'rhel-productivity': {
    chapterId: 'rhel-productivity',
    title: 'Meningkatkan Produktivitas Command Line',
    questions: [
      {
        id: 'rhel-productivity-q1',
        prompt:
          'Apa tujuan baris set -euo pipefail di awal skrip Bash?',
        options: [
          'Menampilkan setiap perintah sebelum dijalankan untuk keperluan debug skrip',
          'Menghentikan skrip saat gagal, menolak variabel kosong, dan deteksi gagal pipeline',
          'Mengizinkan skrip dijalankan tanpa chmod +x dari direktori mana pun',
          'Menjalankan skrip di subshell terpisah agar variabel tidak bocor ke shell',
        ],
        answer: 1,
        explanation:
          'set -e menghentikan skrip saat perintah gagal, set -u menganggap variabel kosong sebagai error, dan -o pipefail membuat pipeline gagal bila salah satu perintahnya gagal. Tanpa ini, skrip bisa lanjut diam-diam setelah kegagalan.',
        lesson: '080-scripting-bash-untuk-admin',
      },
      {
        id: 'rhel-productivity-q2',
        prompt:
          'Mengapa find /tmp -name "*.tmp" -mtime +7 -print0 | xargs -0 rm -v lebih aman daripada tanpa -0 ketika nama file mengandung spasi?',
        options: [
          'Karena -print0 membuat pencarian file di disk berjalan jauh lebih cepat',
          'Karena -0 membuat rm meminta konfirmasi sebelum menghapus setiap file',
          'Karena xargs tanpa -0 tidak bisa membaca input apa pun dari pipeline',
          'Karena pemisah NUL menjaga batas nama file sehingga spasi tidak memecah argumen',
        ],
        answer: 3,
        explanation:
          'Tanpa -0, xargs memisahkan input berdasarkan spasi dan baris baru, sehingga nama file berspasi terpecah menjadi beberapa argumen. Pasangan find -print0 dan xargs -0 memakai pemisah NUL yang aman.',
        lesson: '081-teks-regex-dan-alias',
      },
      {
        id: 'rhel-productivity-q3',
        prompt:
          'Sebelum mengubah /etc/ssh/sshd_config dengan sed, langkah uji apa yang disarankan agar perubahan tidak langsung merusak file?',
        options: [
          'Uji hasil dengan sed -n dan pola p sebelum memakai -i.bak saat menerapkan',
          'Langsung gunakan sed -i tanpa cadangan karena perubahan mudah diingat kembali',
          'Salin file dengan cp sebelum menjalankan sed agar isi aslinya terlihat',
          'Gunakan awk -i inplace tanpa memeriksa hasil penggantian di layar',
        ],
        answer: 0,
        explanation:
          'sed -n dengan p menampilkan baris hasil tanpa menulis file. Saat menerapkan, -i.bak membuat cadangan sehingga perubahan bisa dibandingkan dan dikembalikan bila salah.',
        lesson: '081-teks-regex-dan-alias',
      },
      {
        id: 'rhel-productivity-q4',
        prompt:
          'Dalam skrip, apa arti ekspresi HOST="${HOSTNAME:-$(hostname -s)}"?',
        options: [
          'HOST selalu kosong karena HOSTNAME tidak pernah diset di skrip',
          'Skrip gagal berjalan karena sintaks ${...:-...} tidak valid di Bash',
          'HOST memakai HOSTNAME bila ada, jika tidak memakai hasil hostname -s',
          'HOST menyimpan exit code terakhir dari perintah hostname -s',
        ],
        answer: 2,
        explanation:
          'Bentuk ${VAR:-default} memberikan nilai default ketika variabel tidak diset atau kosong. Di sini $(hostname -s) menjadi default, dan command substitution dijalankan bila default dibutuhkan.',
        lesson: '080-scripting-bash-untuk-admin',
      },
      {
        id: 'rhel-productivity-q5',
        prompt:
          'Mengapa skrip admin yang memakai file lock sebaiknya memasang trap cleanup EXIT?',
        options: [
          'Agar file sementara dan lock tetap dibersihkan saat skrip selesai atau keluar',
          'Agar skrip bisa dijalankan tanpa shebang dan tanpa izin eksekusi file',
          'Agar exit code skrip selalu bernilai nol meskipun perintah terakhir gagal',
          'Agar getopts menerima opsi tambahan yang tidak didefinisikan di skrip',
        ],
        answer: 0,
        explanation:
          'trap pada EXIT memastikan pembersihan berjalan baik saat skrip selesai normal maupun keluar karena error atau sinyal, asalkan exit code asli disimpan lebih dulu.',
        lesson: '082-skrip-admin-yang-aman',
      },
    ],
  },
  'rhel-scheduling': {
    chapterId: 'rhel-scheduling',
    title: 'Menjadwalkan Tugas Mendatang',
    questions: [
      {
        id: 'rhel-scheduling-q1',
        prompt:
          'Apa perbedaan baris crontab di /etc/cron.d dibanding crontab pengguna yang dibuka dengan crontab -e?',
        options: [
          'Baris di /etc/cron.d hanya memiliki empat kolom waktu',
          'Baris di /etc/cron.d tidak mendukung symbol seperti */5',
          'Baris di /etc/cron.d menambahkan kolom pengguna setelah kolom waktu',
          'Baris di /etc/cron.d tidak memerlukan perintah, cukup path skrip',
        ],
        answer: 2,
        explanation:
          'Crontab pengguna berisi lima kolom waktu lalu perintah, sedangkan /etc/crontab dan /etc/cron.d menambahkan kolom pengguna setelah kolom waktu karena tidak terikat pada satu akun.',
        lesson: '085-cron-dan-at',
      },
      {
        id: 'rhel-scheduling-q2',
        prompt:
          'Sebuah skrip backup berjalan normal saat dijalankan manual, tetapi gagal ketika dijadwalkan cron. Penyebab paling umum apa yang perlu diperiksa?',
        options: [
          'Cron tidak mendukung eksekusi skrip Bash yang memakai shebang',
          'PATH di cron terbatas sehingga perintah di /usr/local/bin tidak ditemukan',
          'Cron selalu berjalan dengan hak akses root sehingga izin file diabaikan',
          'Cron menghapus output skrip sehingga kesalahan tidak terlihat',
        ],
        answer: 1,
        explanation:
          'Cron tidak memuat ~/.bashrc atau /etc/profile, sehingga PATH sering hanya /usr/bin:/bin. Tentukan PATH di crontab, gunakan path absolut, dan arahkan output ke log.',
        lesson: '085-cron-dan-at',
      },
      {
        id: 'rhel-scheduling-q3',
        prompt:
          'Anda menjadwalkan reboot sekali jalan dua jam dari sekarang dengan at. Perintah apa yang dipakai untuk melihat dan membatalkan job tersebut?',
        options: [
          'systemctl list-timers dan systemctl stop atd untuk membatalkan',
          'crontab -l untuk melihat dan crontab -r untuk membatalkan job',
          'journalctl -u atd lalu at --cancel untuk membatalkan job',
          'atq untuk melihat nomor job dan atrm untuk menghapusnya',
        ],
        answer: 3,
        explanation:
          'atq menampilkan daftar job at beserta nomornya, dan atrm diikuti nomor job menghapus job tersebut. Job dibuat misalnya dengan echo perintah | at now + 2 hours.',
        lesson: '085-cron-dan-at',
      },
      {
        id: 'rhel-scheduling-q4',
        prompt:
          'Apa fungsi Persistent=true pada unit systemd timer yang dijadwalkan harian?',
        options: [
          'Menjalankan tugas terlewat saat sistem mati begitu sistem menyala kembali',
          'Membuat timer tetap berjalan meskipun unit service mengalami kegagalan',
          'Menyimpan log timer ke file terpisah di direktori /var/log',
          'Mengulang tugas setiap kali sistem reboot tanpa memperhatikan jadwal',
        ],
        answer: 0,
        explanation:
          'Persistent=true menjalankan tugas yang terlewat selama sistem tidak menyala, sehingga jadwal harian tidak hilang karena downtime. Perilaku ini mirip anacron.',
        lesson: '086-systemd-timer',
      },
      {
        id: 'rhel-scheduling-q5',
        prompt:
          'Sebuah skrip backup cron dijadwalkan tiap 10 menit tetapi kadang berjalan 15 menit. Bagaimana mencegah dua eksekusi tumpang tindih?',
        options: [
          'Mengandalkan systemd untuk menghentikan proses lama sebelum cron mulai lagi',
          'Memakai flock pada file lock agar eksekusi berikutnya dilewati bila masih berjalan',
          'Menaikkan prioritas proses dengan nice agar backup selesai lebih cepat',
          'Menghentikan cron lalu menjalankan backup manual setiap kali dibutuhkan',
        ],
        answer: 1,
        explanation:
          'flock pada file descriptor menolak eksekusi kedua saat proses sebelumnya belum selesai, sehingga dua proses tidak menulis arsip yang sama.',
        lesson: '087-monitoring-tugas-terjadwal',
      },
    ],
  },
};
