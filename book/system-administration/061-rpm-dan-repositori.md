# RPM dan Repositori

Selain DNF, administrator RHEL 9 perlu bisa membaca database RPM dan mengelola repositori. RPM menjawab pertanyaan seperti paket apa yang terpasang, berkas apa yang dimilikinya, dan apakah berkasnya berubah. Lesson ini membahas query RPM, verifikasi integritas, repositori di `/etc/yum.repos.d/`, BaseOS dan AppStream, serta kunci GPG.

## Query database RPM

Database RPM dapat ditanyakan tanpa repositori. Query yang sering dipakai:

```bash
rpm -qa | grep openssh
rpm -qi openssh-server
rpm -ql openssh-server
rpm -qf /etc/ssh/sshd_config
rpm -qc openssh-server
```

`rpm -qa` mendaftar semua paket. `-qi` menampilkan info paket, termasuk versi, arsitektur, dan waktu instalasi. `-ql` menampilkan berkas milik paket, `-qf` mencari paket pemilik sebuah berkas, dan `-qc` hanya menampilkan berkas konfigurasi.

## Verifikasi integritas

`rpm -V` membandingkan checksum, ukuran, izin, dan kepemilikan berkas dengan catatan di database:

```bash
rpm -V openssh-server
```

Keluaran berupa kode seperti `S.5....T.` pada berkas yang berubah. Perubahan pada berkas konfigurasi memang wajar. Perubahan pada biner di `/usr/bin` patut dicurigai. Verifikasi ini bukan antivirus; ia hanya menunjukkan bahwa berkas berbeda dari yang dipasang paket.

## Repositori di /etc/yum.repos.d

Konfigurasi repositori berada di `/etc/yum.repos.d/`, berupa berkas `.repo` dengan blok `[nama]`, `baseurl`, `enabled`, dan `gpgcheck`. Periksa repositori aktif:

```bash
dnf repolist
dnf repolist --all
dnf config-manager --enable nama-repo
```

`dnf config-manager` disediakan paket `dnf-plugins-core` jika belum ada. Pada RHEL 9, server berlangganan memakai `subscription-manager` untuk mendaftar ke Red Hat dan mengaktifkan repositori:

```bash
subscription-manager status
subscription-manager repos --list-enabled
subscription-manager repos --enable rhel-9-for-x86_64-appstream-rpms
dnf clean all
dnf makecache
```

Jika repositori tidak bisa diakses, DNF gagal sebelum transaksi dimulai. Periksa status langganan, konektivitas, dan apakah `baseurl` cocok dengan arsitektur serta rilis yang terpasang.

## BaseOS, AppStream, dan module stream

Repositori standar RHEL 9 dibagi menjadi dua utama. BaseOS berisi paket inti sistem operasi dengan dukungan jangka panjang, seperti kernel, glibc, dan utilitas dasar. AppStream berisi paket aplikasi, bahasa pemrograman, dan beberapa versi dari komponen yang sama dalam bentuk module stream. Module stream memungkinkan versi berbeda dari paket yang sama, misalnya PHP atau Node.js tertentu:

```bash
dnf module list nodejs
dnf module enable nodejs:20
dnf module install nodejs
```

Sesuaikan nomor stream dengan versi yang tersedia di repositori Anda. Jangan mengganti stream module tanpa memahami dampaknya ke paket yang sudah terpasang. Beberapa stream tidak bisa dikembalikan dengan mudah. Catat stream aktif dalam dokumentasi server Anda.

## GPG signing dan repositori tambahan

Paket dalam repositori resmi ditandatangani dengan kunci GPG. DNF memverifikasi tanda tangan sebelum memasang, selama `gpgcheck=1` dan `gpgkey` menunjuk ke kunci yang benar. Jangan mematikan `gpgcheck` untuk melewati error. Cari tahu apakah kunci belum diimpor atau repositori memang tidak bertanda tangan.

```bash
rpm --import /etc/pki/rpm-gpg/RPM-GPG-KEY-redhat-release
rpm -qa gpg-pubkey*
```

Untuk repositori lokal, buat berkas `.repo` dengan `gpgcheck=1` dan kunci publik yang sesuai. Repositori yang tidak ditandatangani bisa dipakai, tetapi Anda kehilangan verifikasi asal paket. Jangan mencampur paket dari repositori pihak ketiga tanpa memeriksa kompatibilitasnya; simpan hanya repositori yang Anda percayai.
