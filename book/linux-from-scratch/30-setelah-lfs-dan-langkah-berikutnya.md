# Setelah boot: LFS selesai, lalu apa?

Sistem LFS sudah bisa boot dan login. Bab 11 buku LFS menjelaskan bahwa ini adalah titik awal, bukan akhir. Sistem masih sangat dasar dan lingkungan kerjanya minim. Bab ini merangkum sumber daya dan arah pengembangan setelah LFS.

## Sumber daya resmi setelah LFS

Buku 11.4 mencantumkan beberapa sumber penting:

- **LFS Security Advisories.** Daftar kerentanan yang ditemukan pada buku LFS setelah terbit. Periksa halaman ini secara berkala karena perbaikan bisa berupa versi paket baru atau patch.
- **Open Source Security Mailing List (`oss-security`).** Diskusi kerentanan dan praktik keamanan di proyek open source.
- **LFS Hints.** Kumpulan dokumen edukatif dari komunitas LFS, misalnya tips partisi atau konfigurasi kernel.
- **Mailing list LFS.** Tempat bertanya dan mengikuti perkembangan proyek.
- **The Linux Documentation Project (TLDP).** Koleksi HOWTO dan panduan Linux.
- **Build logs LFS 12.4.** Log resmi test suite untuk membandingkan kegagalan.

Buku juga menyebut **LFS Counter** pada bagian Get Counted, tempat Anda bisa mendaftarkan sistem LFS yang berhasil dibangun. Ini opsional.

## Bekerja di lingkungan LFS dasar

Setelah boot pertama, sistem memiliki toolchain dan utilitas dasar, tetapi belum ada browser, SSH server, DHCP client, atau package manager. Ada tiga cara umum untuk melanjutkan:

### 1. Bekerja dari host LFS melalui chroot

Cara ini memberi akses ke semua aplikasi host, termasuk browser dan clipboard, sambil membangun paket untuk sistem LFS. Anda tetap perlu me-mount virtual filesystem sebelum masuk chroot. Buku menyediakan skrip `mount-virt.sh` yang bisa dijalankan dari host untuk me-mount `/dev`, `/dev/pts`, `/proc`, `/sys`, `/run`, dan `/dev/shm` secara aman.

Buku juga menyarankan alias di `~/.bashrc` host untuk masuk chroot dengan cepat:

```bash
alias lfs='sudo /usr/sbin/chroot /mnt/lfs /usr/bin/env -i HOME=/root TERM="$TERM" PS1="\u:\w\$ " PATH=/usr/bin:/usr/sbin /bin/bash --login'
```

Alias harus ditulis dalam satu baris saat dipakai. Perhatikan lokasi sumber: jangan mencampur sumber BLFS dengan arsip LFS di `/sources`; simpan di lokasi yang mudah diakses dari chroot.

### 2. Bekerja jarak jauh melalui SSH

Cara ini nyaman jika Anda punya komputer lain. Anda memasang `sshd` di LFS (biasanya lewat chroot atau BLFS), lalu login dari host. Untuk mengunduh sumber langsung di LFS, Anda perlu paket seperti `libtasn1`, `p11-kit`, `make-ca`, dan `wget`, atau unggah arsip dengan `scp`.

### 3. Bekerja langsung di command line LFS

Cara paling murni: login di konsol LFS dan bangun paket tambahan satu per satu. Lingkungannya minim, jadi siapkan cara mengunduh sumber, misalnya `wget` yang dibangun lewat BLFS, atau transfer file dari host.

## Memilih arah: workstation atau server

Buku 11.5 membagi tujuan sistem menjadi dua kategori besar:

- **Server.** Biasanya menyediakan layanan seperti web server dan database server. Paket yang dibutuhkan relatif sedikit dan fokus pada layanan jaringan serta keamanan.
- **Workstation.** Membutuhkan lingkungan grafis seperti Xorg, Wayland, LXDE, XFCE, KDE, atau GNOME, ditambah aplikasi seperti browser, email client, dan office suite. Jumlah paketnya ratusan.

Kategori ini tidak saling eksklusif. Anda bisa membangun server dulu, lalu menambah aplikasi workstation. Yang penting: pilih satu jalur yang jelas agar tidak membangun ratusan paket tanpa tujuan.

## Beyond Linux From Scratch (BLFS)

BLFS adalah buku lanjutan yang mengajarkan cara memasang aplikasi dan layanan tambahan di atas LFS: package management tambahan, jaringan lanjutan, server web, database, SSH, desktop, dan pengembangan. BLFS mengikuti urutan dependensi yang sudah diuji. Baca versi BLFS yang sesuai dengan LFS 12.4 agar kompatibel.

Sebelum memakai BLFS, baca bagian "Getting Started" BLFS yang menjelaskan tentang package management, pengaturan direktori, dan konvensi build.

## Topik yang relevan setelah LFS

- **Manajemen paket.** Pilih dan pasang skema pencatatan atau package manager sederhana.
- **Hardening.** Advisory, least privilege, firewall, dan audit layanan.
- **Kernel dan modul.** Sesuaikan konfigurasi kernel, hapus modul yang tidak dipakai, pelajari `dmesg` dan pengelolaan firmware.
- **Init system.** Pelajari SysVinit lebih dalam, atau bangun sistem dengan systemd melalui BLFS.
- **Reproducible build.** Pelajari Nix dan build terisolasi untuk memahami batas pendekatan manual.
- **Container dan sistem minimal.** Root filesystem LFS kecil cocok untuk memahami cara kerja container.
- **Sistem tertanam.** LFS Embedded dan cross-compilation untuk perangkat dengan sumber daya terbatas.
- **Keamanan lanjutan.** SELinux, AppArmor, auditd, dan manajemen patch terstruktur.

## Ringkasan

LFS selesai saat sistem bisa boot dan login, tetapi sistem itu masih dasar. Sumber daya seperti LFS Security Advisories, mailing list, dan Hints membantu perawatan. Gunakan chroot host, SSH, atau konsol LFS untuk membangun paket tambahan, lalu pilih jalur server atau workstation. BLFS adalah langkah paling langsung untuk memasang aplikasi dan layanan.

Daftar periksa singkat:

- [ ] Saya tahu cara memeriksa LFS Security Advisories.
- [ ] Saya punya metode untuk mengunduh sumber ke sistem LFS.
- [ ] Saya memilih jalur yang jelas: server, workstation, atau keduanya secara bertahap.
- [ ] Saya membaca bagian awal BLFS yang sesuai versi LFS 12.4.
- [ ] Saya memakai skrip mount virtual filesystem bila bekerja lewat chroot host.
