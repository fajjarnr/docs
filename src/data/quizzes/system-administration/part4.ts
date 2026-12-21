import type { ChapterQuiz } from '../types';

export const sysadminQuizzesPart4: Record<string, ChapterQuiz> = {
  'rhel-logs': {
    chapterId: 'rhel-logs',
    title: 'Menganalisis dan Menyimpan Log',
    questions: [
      {
        id: 'rhel-logs-q1',
        prompt: 'Perintah mana yang menampilkan log service sshd hanya sejak boot terakhir?',
        options: [
          'journalctl --since yesterday -u sshd',
          'journalctl -f -u sshd',
          'journalctl -b -u sshd',
          'journalctl -n 50 -u sshd',
        ],
        answer: 2,
        explanation:
          'Opsi -b membatasi output journalctl pada boot saat ini, sedangkan -u sshd memfilter hanya unit sshd.',
        lesson: '090-journald-dan-journalctl',
      },
      {
        id: 'rhel-logs-q2',
        prompt: 'Agar log journald tetap tersimpan setelah reboot, apa yang perlu dilakukan di RHEL 9?',
        options: [
          'Membuat direktori /var/log/journal lalu memuat ulang systemd-journald',
          'Mengubah nilai Storage menjadi volatile di journald.conf',
          'Menghapus direktori /run/log/journal kemudian menjalankan journalctl --vacuum',
          'Menambahkan opsi Persistent=no pada unit systemd-journald',
        ],
        answer: 0,
        explanation:
          'journald menyimpan log di memori secara default. Jika /var/log/journal ada, journald menulis log persisten ke disk setelah dimuat ulang.',
        lesson: '090-journald-dan-journalctl',
      },
      {
        id: 'rhel-logs-q3',
        prompt: 'Aturan rsyslog mana yang tepat untuk menulis semua pesan fasilitas authpriv ke /var/log/secure?',
        options: [
          'authpriv.*  stop',
          'authpriv.*  /var/log/messages',
          '*.info;authpriv.none  /var/log/secure',
          'authpriv.*  /var/log/secure',
        ],
        answer: 3,
        explanation:
          'Format selector fasilitas.prioritas diikuti tujuan file. authpriv.* berarti semua prioritas fasilitas authpriv dikirim ke /var/log/secure.',
        lesson: '091-rsyslog-dan-logrotate',
      },
      {
        id: 'rhel-logs-q4',
        prompt: 'Direktif logrotate mana yang mencegah rotasi gagal ketika file log belum ada?',
        options: [
          'create',
          'missingok',
          'notifempty',
          'copytruncate',
        ],
        answer: 1,
        explanation:
          'missingok membuat logrotate melewati file yang tidak ada tanpa mencatat error, berguna untuk log service yang belum pernah berjalan.',
        lesson: '091-rsyslog-dan-logrotate',
      },
      {
        id: 'rhel-logs-q5',
        prompt: 'Opsi journalctl mana yang menampilkan timestamp ISO lengkap dengan offset untuk korelasi log?',
        options: [
          '-o json',
          '-o short-iso',
          '-o cat',
          '-o verbose',
        ],
        answer: 1,
        explanation:
          'Opsi -o short-iso menampilkan timestamp ISO lengkap dengan offset zona waktu sehingga dapat dibandingkan dengan file rsyslog.',
        lesson: '092-korelasi-dan-analisis-log',
      },
    ],
  },
  'rhel-archives': {
    chapterId: 'rhel-archives',
    title: 'Mengarsipkan dan Mentransfer File',
    questions: [
      {
        id: 'rhel-archives-q1',
        prompt: 'Perintah mana yang membuat arsip terkompresi gzip bernama backup.tar.gz dari direktori /etc?',
        options: [
          'tar -xzf backup.tar.gz /etc',
          'tar -czf backup.tar.gz /etc',
          'tar -cjf backup.tar.gz /etc',
          'tar -tzf backup.tar.gz /etc',
        ],
        answer: 1,
        explanation:
          'Opsi -c membuat arsip, -z memakai kompresi gzip, dan -f menentukan nama file arsip.',
        lesson: '095-tar-dan-kompresi',
      },
      {
        id: 'rhel-archives-q2',
        prompt: 'Apa fungsi perintah tar -tf archive.tar.gz?',
        options: [
          'Mengekstrak arsip ke direktori saat ini',
          'Membuat arsip baru dengan kompresi gzip',
          'Menguji integritas data di dalam arsip',
          'Menampilkan daftar isi arsip tanpa mengekstraknya',
        ],
        answer: 3,
        explanation:
          'Opsi -t menampilkan daftar anggota arsip. Opsi -f menunjuk file arsip, sehingga isi tidak diekstrak ke disk.',
        lesson: '095-tar-dan-kompresi',
      },
      {
        id: 'rhel-archives-q3',
        prompt: 'Opsi rsync mana yang menghapus file di tujuan yang sudah tidak ada di sumber?',
        options: [
          '--delete',
          '--dry-run',
          '--archive',
          '--partial',
        ],
        answer: 0,
        explanation:
          '--delete membuat rsync menyinkronkan tujuan persis seperti sumber, termasuk menghapus file yang tidak ada di sumber. Gunakan --dry-run lebih dulu untuk memeriksa dampaknya.',
        lesson: '096-transfer-file-aman',
      },
      {
        id: 'rhel-archives-q4',
        prompt: 'Bagaimana cara memverifikasi file terhadap daftar checksum SHA-256 yang tersimpan di checksums.sha256?',
        options: [
          'sha256sum checksums.sha256',
          'sha256sum -b checksums.sha256',
          'sha256sum -c checksums.sha256',
          'sha256sum --verify checksums.sha256',
        ],
        answer: 2,
        explanation:
          'Opsi -c membaca daftar checksum dan membandingkannya dengan file di disk, lalu melaporkan OK atau FAILED untuk setiap entri.',
        lesson: '096-transfer-file-aman',
      },
      {
        id: 'rhel-archives-q5',
        prompt: 'Setelah mengekstrak arsip ke /restore-test, perintah mana yang membandingkan hasil restore dengan data asli /srv/app?',
        options: [
          'diff -r /srv/app /restore-test/app',
          'rsync -a /srv/app /restore-test/app',
          'cp -a /srv/app /restore-test/app',
          'tar -xzf /srv/app /restore-test/app',
        ],
        answer: 0,
        explanation:
          'diff -r membandingkan isi direktori secara rekursif dan melaporkan perbedaan antara data asli dan hasil restore.',
        lesson: '097-backup-verifikasi-dan-restore',
      },
    ],
  },
  'rhel-performance': {
    chapterId: 'rhel-performance',
    title: 'Menyetel Performa Sistem',
    questions: [
      {
        id: 'rhel-performance-q1',
        prompt: 'Selain proses yang memakai CPU, apa lagi yang ikut dihitung dalam load average Linux?',
        options: [
          'Hanya proses yang menunggu input pengguna',
          'Hanya proses yang berjalan di kernel mode',
          'Proses dalam status uninterruptible sleep menunggu I/O',
          'Semua proses zombie yang belum di-wait induknya',
        ],
        answer: 2,
        explanation:
          'Load average menghitung proses runnable ditambah proses dalam status D (uninterruptible sleep), sehingga beban I/O juga menaikkan angka load.',
        lesson: '100-load-dan-priority',
      },
      {
        id: 'rhel-performance-q2',
        prompt: 'Nilai nice yang memberikan prioritas CPU paling tinggi adalah:',
        options: [
          '-20',
          '19',
          '0',
          '10',
        ],
        answer: 0,
        explanation:
          'Rentang nice adalah -20 sampai 19. Semakin kecil nilainya, semakin tinggi prioritas proses, dan hanya root yang dapat menurunkan nice di bawah 0.',
        lesson: '100-load-dan-priority',
      },
      {
        id: 'rhel-performance-q3',
        prompt: 'Perintah mana yang mengaktifkan profil tuned throughput-performance?',
        options: [
          'tuned-adm active throughput-performance',
          'tuned-adm list throughput-performance',
          'tuned-adm recommend throughput-performance',
          'tuned-adm profile throughput-performance',
        ],
        answer: 3,
        explanation:
          'tuned-adm profile memilih dan menerapkan profil. tuned-adm active hanya menampilkan profil yang sedang aktif.',
        lesson: '101-tuned-dan-tuning-sistem',
      },
      {
        id: 'rhel-performance-q4',
        prompt: 'Perintah mana yang menaikkan batas jumlah file terbuka untuk shell saat ini?',
        options: [
          'ulimit -u 4096',
          'ulimit -n 4096',
          'sysctl -w fs.file-max=4096',
          'ulimit -a 4096',
        ],
        answer: 1,
        explanation:
          'ulimit -n mengatur batas open files pada shell saat ini. Agar permanen, atur di /etc/security/limits.conf atau direktori limits.d.',
        lesson: '101-tuned-dan-tuning-sistem',
      },
      {
        id: 'rhel-performance-q5',
        prompt: 'Nilai wa yang tinggi pada output vmstat menunjukkan apa?',
        options: [
          'CPU sibuk menghitung instruksi pengguna',
          'Antrean proses menunggu giliran CPU',
          'CPU banyak menunggu operasi I/O',
          'Memori fisik hampir habis terpakai',
        ],
        answer: 2,
        explanation:
          'wa adalah persentase waktu CPU yang menunggu I/O. Nilai tinggi berarti bottleneck ada di storage, bukan di perhitungan CPU.',
        lesson: '102-mengukur-performa',
      },
    ],
  },
  'rhel-selinux': {
    chapterId: 'rhel-selinux',
    title: 'Mengelola Keamanan SELinux',
    questions: [
      {
        id: 'rhel-selinux-q1',
        prompt: 'Mode SELinux mana yang mencatat pelanggaran ke log tetapi tidak memblokir akses?',
        options: [
          'enforcing',
          'permissive',
          'disabled',
          'targeted',
        ],
        answer: 1,
        explanation:
          'Mode permissive hanya mencatat denial AVC tanpa menolak akses, berguna untuk mendiagnosis kebijakan sebelum masuk mode enforcing.',
        lesson: '105-selinux-mode-dan-context',
      },
      {
        id: 'rhel-selinux-q2',
        prompt: 'Perintah mana yang memulihkan konteks SELinux default secara rekursif pada /var/www/html?',
        options: [
          'chcon -R -t httpd_sys_content_t /var/www/html',
          'semanage fcontext -a -t httpd_sys_content_t /var/www/html',
          'setenforce 1 /var/www/html',
          'restorecon -Rv /var/www/html',
        ],
        answer: 3,
        explanation:
          'restorecon mengembalikan konteks file sesuai kebijakan default. chcon hanya mengubah sementara dan bisa hilang setelah relabel.',
        lesson: '105-selinux-mode-dan-context',
      },
      {
        id: 'rhel-selinux-q3',
        prompt: 'Perintah mana yang mengaktifkan boolean SELinux secara permanen lintas reboot?',
        options: [
          'setsebool -P httpd_can_network_connect on',
          'setsebool httpd_can_network_connect on',
          'getsebool -a httpd_can_network_connect',
          'semanage boolean -l httpd_can_network_connect',
        ],
        answer: 0,
        explanation:
          'Opsi -P menulis perubahan boolean ke kebijakan di disk sehingga tetap berlaku setelah reboot. Tanpa -P, perubahan hanya berlaku sampai reboot.',
        lesson: '106-selinux-policy-dan-troubleshooting',
      },
      {
        id: 'rhel-selinux-q4',
        prompt: 'Alat mana yang menganalisis log audit dan memberikan penjelasan denial AVC beserta saran perbaikan?',
        options: [
          'ausearch -m avc -ts today',
          'auditctl -l -k selinux_avc',
          'journalctl -u selinux -p err',
          'sealert -a /var/log/audit/audit.log',
        ],
        answer: 3,
        explanation:
          'sealert dari paket setroubleshoot-server menerjemahkan denial AVC menjadi penjelasan yang mudah dibaca dan saran perbaikan.',
        lesson: '106-selinux-policy-dan-troubleshooting',
      },
      {
        id: 'rhel-selinux-q5',
        prompt: 'Tipe context SELinux mana yang paling tepat untuk direktori unggahan yang ditulis oleh httpd?',
        options: [
          'httpd_sys_content_t',
          'http_port_t',
          'unconfined_t',
          'httpd_sys_rw_content_t',
        ],
        answer: 3,
        explanation:
          'httpd_sys_rw_content_t memberi izin baca tulis hanya pada direktori yang perlu ditulis httpd, misalnya folder unggahan atau cache.',
        lesson: '107-kebijakan-selinux-layanan',
      },
    ],
  },
  'rhel-storage-basic': {
    chapterId: 'rhel-storage-basic',
    title: 'Mengelola Storage Dasar',
    questions: [
      {
        id: 'rhel-storage-basic-q1',
        prompt: 'Urutan perintah yang benar untuk membuat swap pada partisi /dev/sdb1 adalah:',
        options: [
          'mkswap /dev/sdb1 lalu swapon /dev/sdb1',
          'swapon /dev/sdb1 lalu mkswap /dev/sdb1',
          'mkfs.xfs /dev/sdb1 lalu swapon /dev/sdb1',
          'partprobe /dev/sdb1 lalu mkswap /dev/sdb1',
        ],
        answer: 0,
        explanation:
          'mkswap menuliskan tanda tangan swap pada partisi, kemudian swapon mengaktifkannya. Untuk permanen, tambahkan entri di /etc/fstab.',
        lesson: '110-partisi-disk-dan-swap',
      },
      {
        id: 'rhel-storage-basic-q2',
        prompt: 'Entri /etc/fstab mana yang tepat untuk mengaktifkan swap berdasarkan UUID?',
        options: [
          'UUID=abcd-1234 /swap xfs defaults 0 0',
          'UUID=abcd-1234 none ext4 sw 0 0',
          'UUID=abcd-1234 none swap defaults 0 0',
          'UUID=abcd-1234 swap none defaults 0 0',
        ],
        answer: 2,
        explanation:
          'Kolom mount point untuk swap diisi none, filesystem swap, dan opsi defaults. UUID dapat dilihat dengan blkid atau lsblk -f.',
        lesson: '110-partisi-disk-dan-swap',
      },
      {
        id: 'rhel-storage-basic-q3',
        prompt: 'Urutan perintah yang benar untuk membuat physical volume, volume group, dan logical volume adalah:',
        options: [
          'vgcreate, pvcreate, lvcreate',
          'lvcreate, pvcreate, vgcreate',
          'pvcreate, lvcreate, vgcreate',
          'pvcreate, vgcreate, lvcreate',
        ],
        answer: 3,
        explanation:
          'pvcreate menandai partisi sebagai physical volume, vgcreate menggabungkannya menjadi volume group, lalu lvcreate membuat logical volume di dalam group tersebut.',
        lesson: '111-lvm-dan-xfs',
      },
      {
        id: 'rhel-storage-basic-q4',
        prompt: 'Setelah lvextend memperbesar logical volume berisi XFS, perintah apa yang memperluas filesystem-nya?',
        options: [
          'resize2fs /dev/vg0/lv0',
          'xfs_growfs /mountpoint',
          'mkfs.xfs /dev/vg0/lv0',
          'lvextend -r /mountpoint',
        ],
        answer: 1,
        explanation:
          'XFS diperluas saat mount dengan xfs_growfs yang menerima mount point sebagai argumen. resize2fs hanya untuk ext4 dan mkfs.xfs akan memformat ulang.',
        lesson: '111-lvm-dan-xfs',
      },
      {
        id: 'rhel-storage-basic-q5',
        prompt: 'Mengapa snapshot XFS harus di-mount dengan opsi nouuid?',
        options: [
          'Karena lvcreate selalu membuat UUID baru pada snapshot',
          'Karena snapshot mewarisi UUID yang sama dengan volume asli',
          'Karena opsi nouuid menonaktifkan pemeriksaan integritas XFS',
          'Karena mount read-only XFS wajib memakai opsi nouuid',
        ],
        answer: 1,
        explanation:
          'Snapshot XFS mewarisi UUID volume asli, sehingga opsi nouuid mencegah konflik UUID saat di-mount read-only.',
        lesson: '112-snapshot-lvm-dan-migrasi',
      },
    ],
  },
  'rhel-storage-stack': {
    chapterId: 'rhel-storage-stack',
    title: 'Mengelola Storage Stack',
    questions: [
      {
        id: 'rhel-storage-stack-q1',
        prompt: 'Perintah mana yang memformat partisi /dev/sdb1 sebagai volume LUKS?',
        options: [
          'cryptsetup luksOpen /dev/sdb1 data',
          'cryptsetup luksFormat /dev/sdb1',
          'cryptsetup luksClose data',
          'cryptsetup status data',
        ],
        answer: 1,
        explanation:
          'luksFormat menuliskan header LUKS dan mengatur passphrase pada perangkat. Tindakan ini menimpa data yang ada sehingga harus dilakukan dengan hati-hati.',
        lesson: '115-enkripsi-luks',
      },
      {
        id: 'rhel-storage-stack-q2',
        prompt: 'File mana yang menyimpan definisi mapping volume LUKS agar dibuka saat boot?',
        options: [
          '/etc/crypttab',
          '/etc/fstab',
          '/etc/lvm/lvm.conf',
          '/etc/cryptsetup.conf',
        ],
        answer: 0,
        explanation:
          '/etc/crypttab mendefinisikan nama mapping, perangkat LUKS, dan sumber kunci. Setelah mapping terbuka, filesystem di dalamnya didaftarkan di /etc/fstab.',
        lesson: '115-enkripsi-luks',
      },
      {
        id: 'rhel-storage-stack-q3',
        prompt: 'Perintah mana yang membuat filesystem bernama fs1 di dalam pool Stratis bernama pool1?',
        options: [
          'stratis pool create fs1 pool1',
          'stratis fs create pool1',
          'stratis fs create pool1 fs1',
          'stratis filesystem add pool1 fs1',
        ],
        answer: 2,
        explanation:
          'Sintaks Stratis adalah stratis fs create diikuti nama pool lalu nama filesystem. Service stratisd harus berjalan lebih dulu.',
        lesson: '116-stratis-dan-vdo',
      },
      {
        id: 'rhel-storage-stack-q4',
        prompt: 'Fitur utama yang ditawarkan VDO pada storage block adalah:',
        options: [
          'Enkripsi perangkat dengan LUKS dan passphrase',
          'Sinkronisasi file antar server melalui jaringan',
          'Snapshot filesystem tanpa salinan penuh',
          'Deduplikasi dan kompresi data untuk menghemat ruang',
        ],
        answer: 3,
        explanation:
          'VDO menyediakan deduplikasi, kompresi, dan thin provisioning di lapisan block sehingga ruang fisik yang terpakai lebih kecil dari ukuran logis.',
        lesson: '116-stratis-dan-vdo',
      },
      {
        id: 'rhel-storage-stack-q5',
        prompt: 'Perintah mana yang mencadangkan header LUKS dari /dev/vdb1 ke file /root/luks-vdb1.header?',
        options: [
          'cryptsetup luksHeaderRestore /dev/vdb1 --header-backup-file /root/luks-vdb1.header',
          'cryptsetup luksDump /dev/vdb1 --header-backup-file /root/luks-vdb1.header',
          'cryptsetup luksHeaderBackup /dev/vdb1 --header-backup-file /root/luks-vdb1.header',
          'cryptsetup luksAddKey /dev/vdb1 --header-backup-file /root/luks-vdb1.header',
        ],
        answer: 2,
        explanation:
          'luksHeaderBackup menyimpan salinan metadata dan slot kunci LUKS ke file cadangan yang harus dijaga terpisah dari server.',
        lesson: '117-perawatan-storage-berlapis',
      },
    ],
  },
};
