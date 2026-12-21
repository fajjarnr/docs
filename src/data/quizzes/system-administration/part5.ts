import type { ChapterQuiz } from '../types';

export const sysadminQuizzesPart5: Record<string, ChapterQuiz> = {
  'rhel-nas': {
    chapterId: 'rhel-nas',
    title: 'Mengakses Network-Attached Storage',
    questions: [
      {
        id: 'rhel-nas-q1',
        prompt: 'Opsi apa pada /etc/exports yang memetakan root klien menjadi user nobody di server NFS?',
        options: ['no_root_squash', 'all_squash', 'root_squash', 'anonuid'],
        answer: 2,
        explanation:
          'root_squash mencegah root klien bertindak sebagai root di server NFS dengan memetakan identitasnya menjadi nobody. no_root_squash memberi kendali penuh dan tidak disarankan tanpa alasan kuat.',
        lesson: '120-nfs-server-dan-client',
      },
      {
        id: 'rhel-nas-q2',
        prompt: 'Perintah apa yang membaca ulang /etc/exports dan mengekspor ulang share NFS tanpa me-restart layanan?',
        options: [
          'sudo exportfs -rv',
          'sudo systemctl restart nfs-server',
          'showmount -e localhost',
          'sudo mount -a',
        ],
        answer: 0,
        explanation:
          'exportfs -rv membaca ulang konfigurasi ekspor dan memperbarui semua entri. Restart layanan tidak diperlukan, dan showmount hanya menampilkan daftar ekspor.',
        lesson: '120-nfs-server-dan-client',
      },
      {
        id: 'rhel-nas-q3',
        prompt: 'Opsi mount NFS mana yang tepat di /etc/fstab agar mount ditunda sampai jaringan siap saat boot?',
        options: ['noauto', 'ro', 'sync', '_netdev'],
        answer: 3,
        explanation:
          '_netdev menandai mount sebagai bergantung pada jaringan sehingga systemd menunggu jaringan siap. noauto justru mencegah mount otomatis saat boot.',
        lesson: '121-samba-dan-troubleshooting-nas',
      },
      {
        id: 'rhel-nas-q4',
        prompt: 'Perintah apa yang menambahkan user sistem yang sudah ada ke basis data Samba beserta password SMB-nya?',
        options: ['useradd -a', 'smbpasswd -a', 'passwd --add', 'smbclient -a'],
        answer: 1,
        explanation:
          'smbpasswd -a menambahkan user yang sudah ada di sistem ke basis data Samba. Perintah ini berbeda dari passwd dan useradd yang mengurus akun Linux.',
        lesson: '121-samba-dan-troubleshooting-nas',
      },
      {
        id: 'rhel-nas-q5',
        prompt: 'Apa tujuan opsi conv=fsync saat menguji throughput NFS dengan dd?',
        options: [
          'Memaksa data ditulis ke penyimpanan sehingga cache tidak menipu',
          'Mengubah mode mount NFS menjadi read-only sementara',
          'Membatasi ukuran file uji agar tidak melebihi ruang disk',
          'Menghapus file uji secara otomatis setelah pengukuran',
        ],
        answer: 0,
        explanation:
          'conv=fsync memaksa data turun ke penyimpanan sehingga angka throughput tidak tertipu cache. Pengujian dilakukan di direktori uji, bukan data produksi.',
        lesson: '122-keamanan-dan-performa-nas',
      },
    ],
  },
  'rhel-boot': {
    chapterId: 'rhel-boot',
    title: 'Mengontrol Proses Boot',
    questions: [
      {
        id: 'rhel-boot-q1',
        prompt: 'Perintah apa yang mengubah target systemd default secara permanen untuk boot berikutnya?',
        options: [
          'systemctl isolate multi-user.target',
          'systemctl get-default',
          'systemctl enable multi-user.target',
          'systemctl set-default multi-user.target',
        ],
        answer: 3,
        explanation:
          'systemctl set-default mengubah symlink /etc/systemd/system/default.target sehingga target baru dipakai saat boot. systemctl isolate hanya berpindah target pada sesi berjalan.',
        lesson: '125-grub-systemd-target-dan-boot',
      },
      {
        id: 'rhel-boot-q2',
        prompt: 'Perintah apa yang menambahkan parameter quiet ke semua entri kernel secara permanen?',
        options: [
          'grub2-mkconfig -o /boot/grub2/grub.cfg',
          'grubby --update-kernel=ALL --args="quiet"',
          'grub2-editenv list',
          'dracut -f',
        ],
        answer: 1,
        explanation:
          'grubby --update-kernel=ALL --args="quiet" memperbarui semua entri kernel dan menyesuaikan konfigurasi GRUB. grub2-mkconfig hanya meregenerasi file dari konfigurasi yang sudah ada.',
        lesson: '127-parameter-kernel-dan-initramfs',
      },
      {
        id: 'rhel-boot-q3',
        prompt: 'Setelah mengganti password root lewat rd.break, perintah apa yang wajib dijalankan agar SELinux memberi label ulang filesystem saat boot berikutnya?',
        options: ['touch /.autorelabel', 'restorecon -Rv /', 'semanage fcontext -a', 'setenforce 0'],
        answer: 0,
        explanation:
          'touch /.autorelabel meminta SELinux melakukan relabel penuh saat boot berikutnya. Tanpa itu, file password bisa berlabel salah dan login gagal ketika SELinux enforcing.',
        lesson: '126-memulihkan-boot-dan-root-password',
      },
      {
        id: 'rhel-boot-q4',
        prompt: 'Di mana lokasi file grub.cfg yang harus diperbarui pada sistem RHEL 9 yang boot dengan UEFI?',
        options: [
          '/boot/grub2/grub.cfg',
          '/etc/default/grub',
          '/boot/efi/EFI/redhat/grub.cfg',
          '/boot/grub/grub.conf',
        ],
        answer: 0,
        explanation:
          'Di RHEL 9, grub2-mkconfig menulis ke /boot/grub2/grub.cfg untuk BIOS maupun UEFI. File /boot/efi/EFI/redhat/grub.cfg hanya stub UEFI yang mengarahkan ke path tersebut dan tidak boleh ditimpa.',
        lesson: '126-memulihkan-boot-dan-root-password',
      },
      {
        id: 'rhel-boot-q5',
        prompt: 'Di mana modul khusus seperti megaraid_sas sebaiknya ditambahkan agar masuk ke initramfs?',
        options: [
          'Di baris kernel pada /boot/grub2/grub.cfg secara langsung',
          'Di command line grubby dengan --add-drivers',
          'Di file drop-in /etc/dracut.conf.d dengan add_drivers+=',
          'Di /etc/default/grub sebagai variabel GRUB_CMDLINE_LINUX',
        ],
        answer: 2,
        explanation:
          'Modul khusus ditambahkan lewat file drop-in /etc/dracut.conf.d dengan baris add_drivers+= lalu jalankan dracut -f. Setelah itu pastikan modul muncul di lsinitrd.',
        lesson: '127-parameter-kernel-dan-initramfs',
      },
    ],
  },
  'rhel-network-security': {
    chapterId: 'rhel-network-security',
    title: 'Mengelola Keamanan Jaringan',
    questions: [
      {
        id: 'rhel-network-security-q1',
        prompt: 'Perubahan runtime firewalld sudah terlanjur dibuat dan Anda ingin menyimpannya agar bertahan setelah reboot. Perintah apa yang dipakai?',
        options: [
          'firewall-cmd --reload',
          'firewall-cmd --runtime-to-permanent',
          'firewall-cmd --complete-reload',
          'firewall-cmd --permanent --list-all',
        ],
        answer: 1,
        explanation:
          'runtime-to-permanent menyalin konfigurasi runtime saat ini ke konfigurasi permanen. --reload justru membuang perubahan runtime yang belum disimpan.',
        lesson: '130-firewalld-zone-dan-service',
      },
      {
        id: 'rhel-network-security-q2',
        prompt: 'Apa yang terjadi pada perubahan firewalld yang hanya dibuat di runtime ketika Anda menjalankan firewall-cmd --reload?',
        options: [
          'Perubahan runtime otomatis disimpan menjadi permanen',
          'Perubahan runtime tetap berlaku sampai reboot berikutnya',
          'Perubahan runtime digabung dengan konfigurasi permanen',
          'Perubahan runtime hilang dan konfigurasi permanen dimuat ulang',
        ],
        answer: 3,
        explanation:
          'Reload membuang perubahan runtime yang belum disimpan lalu memuat konfigurasi permanen. Gunakan --permanent atau --runtime-to-permanent bila perubahan harus bertahan.',
        lesson: '130-firewalld-zone-dan-service',
      },
      {
        id: 'rhel-network-security-q3',
        prompt: 'Apa dampak mengaktifkan panic mode pada firewalld?',
        options: [
          'Semua lalu lintas masuk dan keluar diblokir, termasuk SSH',
          'Hanya port SSH yang dibuka sementara',
          'Firewalld dimatikan sampai reboot berikutnya',
          'Semua aturan permanen dihapus dari /etc/firewalld',
        ],
        answer: 0,
        explanation:
          'Panic mode memblokir seluruh lalu lintas masuk dan keluar. Jangan mengaktifkannya dari sesi SSH tanpa akses konsol cadangan karena koneksi akan langsung putus.',
        lesson: '131-rich-rule-dan-hardening-jaringan',
      },
      {
        id: 'rhel-network-security-q4',
        prompt: 'Perintah apa yang menampilkan ruleset nftables yang dihasilkan oleh aturan firewalld?',
        options: [
          'firewall-cmd --list-all',
          'iptables -L',
          'sudo nft list ruleset',
          'ss -tulpn',
        ],
        answer: 2,
        explanation:
          'Firewalld di RHEL 9 memakai nftables sebagai backend, dan nft list ruleset memperlihatkan ruleset aktual. Jangan mencampur perubahan manual nft dengan firewalld karena firewalld dapat menimpanya saat reload.',
        lesson: '131-rich-rule-dan-hardening-jaringan',
      },
      {
        id: 'rhel-network-security-q5',
        prompt: 'Mengapa pengujian port dari server itu sendiri tidak cukup untuk membuktikan aturan firewalld bekerja?',
        options: [
          'Karena nc dan curl tidak dapat dijalankan tanpa akses root',
          'Karena loopback melewati aturan masuk sehingga hasilnya menipu',
          'Karena firewalld hanya memfilter paket dari host kedua',
          'Karena aturan permanen baru aktif setelah reboot',
        ],
        answer: 1,
        explanation:
          'Pengujian dari server sendiri melewati loopback dan tidak membuktikan aturan masuk. Selalu uji dari host kedua lalu catat perintah dan hasilnya.',
        lesson: '132-audit-firewall-dan-port',
      },
    ],
  },
  'rhel-install': {
    chapterId: 'rhel-install',
    title: 'Menginstal Red Hat Enterprise Linux',
    questions: [
      {
        id: 'rhel-install-q1',
        prompt: 'Perintah apa yang dipakai untuk memverifikasi checksum ISO RHEL 9 sebelum media instalasi dibuat?',
        options: [
          'lsblk',
          'dnf repoquery',
          'firewall-cmd --list-services',
          'sha256sum rhel-9.x-x86_64-dvd.iso',
        ],
        answer: 3,
        explanation:
          'sha256sum menghasilkan checksum ISO yang dibandingkan dengan nilai resmi Red Hat. Memverifikasi checksum mencegah instalasi dari media yang rusak atau dimodifikasi.',
        lesson: '135-memilih-dan-memulai-instalasi',
      },
      {
        id: 'rhel-install-q2',
        prompt: 'Mengapa ukuran volume XFS harus direncanakan dengan matang saat instalasi RHEL 9?',
        options: [
          'XFS tidak mendukung logical volume manager',
          'XFS tidak dapat diperkecil',
          'XFS hanya bisa dipasang dalam mode read-only',
          'XFS tidak mendukung SELinux',
        ],
        answer: 1,
        explanation:
          'XFS mendukung pertumbuhan volume tetapi tidak bisa diperkecil. Karena itu, perencanaan ukuran dan pemisahan partisi seperti /var atau /home lebih penting daripada mengandalkan penyusutan.',
        lesson: '135-memilih-dan-memulai-instalasi',
      },
      {
        id: 'rhel-install-q3',
        prompt: 'Setelah registrasi, perintah apa yang memeriksa apakah langganan RHEL sudah aktif?',
        options: [
          'dnf repolist',
          'systemctl status subscription',
          'subscription-manager status',
          'rpm -qa | grep redhat-release',
        ],
        answer: 2,
        explanation:
          'subscription-manager status menunjukkan status langganan beserta repositori yang tersedia. Tanpa langganan aktif, dnf tidak dapat memperbarui paket dari repositori resmi.',
        lesson: '136-registrasi-pasca-instal-dan-kickstart',
      },
      {
        id: 'rhel-install-q4',
        prompt: 'Perintah apa yang memeriksa sintaks file Kickstart sebelum digunakan untuk instalasi otomatis?',
        options: [
          'ksvalidator /path/ks.cfg',
          'kdumpctl validate',
          'anaconda --check /path/ks.cfg',
          'dnf group list',
        ],
        answer: 0,
        explanation:
          'ksvalidator dari paket pykickstart memeriksa sintaks file Kickstart. Alat ini tidak memastikan password atau URL benar, jadi tetap uji file di VM lebih dulu.',
        lesson: '136-registrasi-pasca-instal-dan-kickstart',
      },
      {
        id: 'rhel-install-q5',
        prompt: 'Apa fungsi opsi --erroronfail pada bagian %post Kickstart?',
        options: [
          'Menghentikan instalasi bila perintah dalam %post gagal',
          'Menjalankan perintah %post di luar chroot sistem target',
          'Menyimpan log %post ke /root/ks-post.log secara otomatis',
          'Menghapus paket yang gagal dipasang setelah instalasi',
        ],
        answer: 0,
        explanation:
          '--erroronfail membuat Anaconda melaporkan kegagalan %post, bukan menelannya diam-diam. Opsi --log menyimpan log ke /root/ks-post.log.',
        lesson: '137-kickstart-lanjutan-dan-validasi',
      },
    ],
  },
  'rhel-containers': {
    chapterId: 'rhel-containers',
    title: 'Menjalankan Container',
    questions: [
      {
        id: 'rhel-containers-q1',
        prompt: 'Apa fungsi opsi :Z pada volume Podman seperti -v /srv/webdata:/usr/share/nginx/html:Z?',
        options: [
          'Membuat volume tersedia untuk semua container dengan label bersama',
          'Menjadikan volume read-only di dalam container',
          'Memberi label SELinux privat pada path host untuk satu container',
          'Menyalin isi path host ke dalam layer image',
        ],
        answer: 2,
        explanation:
          ':Z menerapkan label SELinux privat yang hanya cocok untuk satu container. Tanpa label yang benar, SELinux enforcing akan menolak container mengakses file host.',
        lesson: '140-podman-dasar-dan-image',
      },
      {
        id: 'rhel-containers-q2',
        prompt: 'Perintah apa yang menampilkan log container bernama web secara langsung saat container berjalan di latar?',
        options: [
          'podman logs -f web',
          'podman ps -a',
          'podman inspect web',
          'podman history web',
        ],
        answer: 0,
        explanation:
          'podman logs -f web mengikuti keluaran container secara real time. podman inspect menampilkan metadata konfigurasi, bukan log aplikasi.',
        lesson: '140-podman-dasar-dan-image',
      },
      {
        id: 'rhel-containers-q3',
        prompt: 'Di mana lokasi file Quadlet .container untuk layanan container milik user biasa?',
        options: [
          '/etc/systemd/system/web.container',
          '~/.config/containers/systemd/web.container',
          '/etc/containers/systemd/web.service',
          '~/.config/systemd/user/web.container',
        ],
        answer: 1,
        explanation:
          'Quadlet user membaca file .container dari ~/.config/containers/systemd/. Setelah daemon-reload, file tersebut menghasilkan unit systemd user seperti web.service.',
        lesson: '141-build-image-dan-systemd-container',
      },
      {
        id: 'rhel-containers-q4',
        prompt: 'Apa tujuan menjalankan loginctl enable-linger untuk user yang menjalankan container lewat Quadlet?',
        options: [
          'Menjalankan semua container sebagai root di setiap sesi user',
          'Menghapus semua container saat user logout dari sistem',
          'Membuka port di bawah 1024 secara otomatis untuk user',
          'Menjaga layanan user tetap berjalan saat boot tanpa login',
        ],
        answer: 3,
        explanation:
          'enable-linger memungkinkan layanan systemd user menyala saat boot dan tetap berjalan tanpa sesi login. Tanpa linger, layanan user bisa berhenti ketika sesi berakhir.',
        lesson: '141-build-image-dan-systemd-container',
      },
      {
        id: 'rhel-containers-q5',
        prompt: 'Mengapa container rootless tidak bisa mempublikasikan port 80 secara default?',
        options: [
          'Podman rootless tidak mendukung opsi -p sama sekali',
          'Port di bawah 1024 selalu diblokir oleh SELinux di RHEL 9',
          'Rootless tidak boleh memakai port di bawah 1024 tanpa hak khusus',
          'Image UBI tidak menyediakan layanan pada port 80',
        ],
        answer: 2,
        explanation:
          'Mode rootless tidak dapat mempublikasikan port di bawah 1024 secara default. Pilih port tinggi seperti 8080 atau letakkan reverse proxy di depan container.',
        lesson: '142-jaringan-volume-dan-keamanan-podman',
      },
    ],
  },
  'rhel-review-2': {
    chapterId: 'rhel-review-2',
    title: 'Review Komprehensif 2',
    questions: [
      {
        id: 'rhel-review-2-q1',
        prompt: 'Setelah semanage fcontext menambahkan aturan konteks untuk /srv/data, perintah apa yang menerapkan aturan tersebut ke file yang ada?',
        options: [
          'restorecon -Rv /srv/data',
          'semanage fcontext -a -t httpd_sys_content_t "/srv/data(/.*)?"',
          'chmod -R 777 /srv/data',
          'setenforce 0',
        ],
        answer: 0,
        explanation:
          'semanage fcontext hanya mendefinisikan aturan persisten, sedangkan restorecon menerapkan label sesuai aturan itu ke file yang sudah ada. Mematikan SELinux bukan perbaikan.',
        lesson: '145-review-2-keamanan-dan-storage',
      },
      {
        id: 'rhel-review-2-q2',
        prompt: 'Sistem sempat gagal boot lalu berhasil masuk kembali. Perintah apa yang menampilkan pesan error dari boot sebelumnya?',
        options: [
          'journalctl -b',
          'journalctl -xe',
          'journalctl -b -1 -p err',
          'dmesg',
        ],
        answer: 2,
        explanation:
          'journalctl -b -1 membaca log dari boot sebelumnya, dan -p err membatasi ke level error. journalctl -b hanya menampilkan boot saat ini.',
        lesson: '145-review-2-keamanan-dan-storage',
      },
      {
        id: 'rhel-review-2-q3',
        prompt: 'Server harus membuka port 8443 untuk semua host, tetapi SSH hanya untuk subnet 192.0.2.0/24. Aturan permanen mana yang tepat untuk membatasi SSH?',
        options: [
          'Membuka service ssh untuk zone public di semua sumber',
          'Menghapus service ssh dari zone public tanpa menambah aturan lain',
          'Mematikan firewalld agar aturan jaringan lain berlaku',
          'Rich rule di public dengan source 192.0.2.0/24 dan service ssh accept',
        ],
        answer: 3,
        explanation:
          'Rich rule dengan source address membatasi akses SSH hanya dari subnet yang ditentukan, sementara port 8443 tetap dibuka lewat --add-port. Aturan harus dibuat permanen lalu diuji dari dua klien.',
        lesson: '146-review-2-instalasi-dan-container',
      },
      {
        id: 'rhel-review-2-q4',
        prompt: 'Container yang dijalankan dengan podman run -d berhenti setelah reboot. Apa penyebab yang paling mungkin dan bagaimana solusinya?',
        options: [
          'Image tidak memiliki tag latest sehingga dimuat ulang saat boot',
          'Container dijalankan di luar systemd, gunakan Quadlet dan enable-linger',
          'Port 8080 tidak boleh dipakai container tanpa akses root penuh',
          'Volume host harus diformat ulang setiap kali sistem boot',
        ],
        answer: 1,
        explanation:
          'Container dari podman run -d terikat pada sesi dan tidak dikelola systemd. Agar persisten, buat file Quadlet, aktifkan layanan user, dan jalankan loginctl enable-linger agar menyala saat boot.',
        lesson: '146-review-2-instalasi-dan-container',
      },
      {
        id: 'rhel-review-2-q5',
        prompt: 'Apa langkah pertama yang disarankan saat menghadapi lab terpadu yang tidak menyebutkan sumber masalah?',
        options: [
          'Langsung mematikan SELinux dan firewalld untuk mempersempit masalah',
          'Mengubah konfigurasi firewall agar layanan bisa diakses',
          'Menjalankan perintah baca-saja untuk mengumpulkan bukti kondisi sekarang',
          'Mereboot server agar konfigurasi dimuat ulang',
        ],
        answer: 2,
        explanation:
          'Kumpulkan bukti dulu dengan perintah baca-saja seperti findmnt, systemctl status, ls -Zd, dan ss -tulpn. Setelah itu tulis satu hipotesis dan ubah satu hal sekecil mungkin.',
        lesson: '147-strategi-lab-terpadu',
      },
    ],
  },
};
