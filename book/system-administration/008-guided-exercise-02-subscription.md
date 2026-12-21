# Guided Exercise 02: Subscription dan Repositori

Latihan ini menghubungkan status langganan, daftar repositori, asal paket, dan repositori lokal sederhana. Kerjakan di VM lab dengan snapshot. Jangan menjalankan perubahan repositori di server produksi.

## Tujuan dan persiapan

Anda akan memeriksa langganan, membaca daftar repo, mengetahui dari repo mana suatu paket berasal, lalu membuat repo lab lokal yang hanya aktif saat diminta. Siapkan akses `sudo` dan koneksi ke repo yang sudah aktif. Di Rocky atau AlmaLinux, lewati perintah `subscription-manager` karena layanan itu tidak ada. Pastikan direktori `/var/local` dapat ditulis oleh root.

## Langkah 1: periksa langganan dan repo aktif

Jalankan:

```bash
sudo subscription-manager status
sudo subscription-manager identity
dnf repolist --enabled
```

Catat apakah status menunjukkan langganan aktif, serta nama repo BaseOS dan AppStream. Di Rocky atau AlmaLinux, cukup jalankan `dnf repolist --enabled` dan periksa `/etc/yum.repos.d/`. Jangan melepas atau mendaftarkan ulang sistem pada langkah ini.

## Langkah 2: periksa asal paket

Pilih paket kecil yang tersedia, misalnya `tree`:

```bash
dnf info tree
```

Perhatikan baris yang menunjukkan repositori asal, biasanya `From repo` atau `Repository`. Nama repo harus cocok dengan salah satu repo aktif dari langkah sebelumnya. Jika paket tidak ditemukan, pilih paket lain yang ada di daftar repo dan catat namanya.

Contoh output (nilai dapat berbeda):

```text
Name         : tree
Version      : 1.8.0
Release      : 6.el9
From repo    : rhel-9-for-x86_64-appstream-rpms
```

Di sisi lain, `dnf repolist --enabled` menampilkan repo aktif seperti berikut:

```text
repo id                          repo name
rhel-9-for-x86_64-baseos-rpms    Red Hat Enterprise Linux 9 for x86_64 - BaseOS (RPMs)
rhel-9-for-x86_64-appstream-rpms Red Hat Enterprise Linux 9 for x86_64 - AppStream (RPMs)
```

Jika ragu tentang status langganan atau definisi repo, kembali ke [Registrasi, Subscription, dan Repositori](/system-administration/006-registrasi-dan-repositori).

## Langkah 3: siapkan repo lab lokal

Pastikan alat pembuat metadata dan pengunduh paket tersedia:

```bash
sudo dnf install createrepo_c dnf-plugins-core
```

Buat direktori, unduh satu paket, lalu bangun metadata:

```bash
sudo mkdir -p /var/local/lab-repo
sudo dnf download --destdir /var/local/lab-repo tree
sudo createrepo_c /var/local/lab-repo
```

Buat definisi repo. Periksa kunci GPG di `/etc/pki/rpm-gpg/` dan sesuaikan path `gpgkey` dengan distribusi Anda.

```bash
sudo tee /etc/yum.repos.d/lab-local.repo >/dev/null <<'EOF'
[lab-local]
name=Repo Lab Lokal
baseurl=file:///var/local/lab-repo
enabled=0
gpgcheck=1
gpgkey=file:///etc/pki/rpm-gpg/RPM-GPG-KEY-redhat-release
EOF
```

Repo sengaja `enabled=0` agar tidak mengganggu pembaruan normal.

## Verifikasi dan troubleshooting

Pastikan repo terdaftar tetapi nonaktif, lalu akses hanya untuk satu perintah:

```bash
dnf repolist --all | grep lab-local
sudo dnf --disablerepo='*' --enablerepo=lab-local repoquery tree
```

Output pertama harus memuat `lab-local` dan biasanya menunjukkan status disabled. Output kedua harus menampilkan paket dari repo lokal. Setelah itu, `dnf repolist` tanpa opsi tambahan tidak boleh memuat `lab-local`.

Jika `dnf download` tidak dikenal, pasang `dnf-plugins-core` dan coba lagi. Jika repo resmi kosong di RHEL, periksa kembali status langganan dan identitas sistem; jangan menambahkan repo tidak resmi. Jika muncul `repomd.xml` tidak ditemukan, ulangi `createrepo_c` dan periksa path `baseurl`. Jika verifikasi GPG gagal, perbaiki path `gpgkey`, jangan mematikan `gpgcheck` di sistem nyata. Untuk membersihkan latihan, hapus `/etc/yum.repos.d/lab-local.repo` dan `/var/local/lab-repo` setelah memastikan keduanya hanya berisi data latihan.

> [!WARNING]
> Jangan mematikan `gpgcheck` untuk melewati kegagalan verifikasi GPG, dan jangan menjalankan perubahan repositori di server produksi. Uji definisi repo baru di VM lab dengan snapshot.

Lanjutkan latihan ini dengan [Lab 02: Registrasi dan Verifikasi Repositori](/system-administration/009-lab-02-registrasi-sistem). Konsep BaseOS dan AppStream dijelaskan di [Arsitektur dan Siklus Rilis RHEL](/system-administration/005-arsitektur-dan-siklus-rhel).

Pelajaran terkait: [Registrasi, Subscription, dan Repositori](/system-administration/006-registrasi-dan-repositori), [Lab 02: Registrasi dan Verifikasi Repositori](/system-administration/009-lab-02-registrasi-sistem), dan [Arsitektur dan Siklus Rilis RHEL](/system-administration/005-arsitektur-dan-siklus-rhel).
