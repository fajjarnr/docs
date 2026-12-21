# Mengaktifkan Repositori Software DNF

DNF hanya dapat memasang paket dari repositori yang dikonfigurasi dan aktif. Pelajaran ini membahas sumber repositori di RHEL 9, isi file `.repo`, cara mengaktifkan atau menonaktifkan repo dengan `subscription-manager` dan `dnf config-manager`, serta membuat repositori lokal dengan tanda tangan yang benar.

## Dari mana DNF mengambil paket

Repositori adalah kumpulan paket RPM beserta metadata (`repodata`) berisi daftar paket, dependensi, dan checksum. DNF mengunduh metadata itu ke cache lokal, menghitung transaksi, lalu mengunduh paket yang dibutuhkan. Perintah `dnf repolist` menampilkan repo yang aktif:

```bash
dnf repolist
dnf repolist --all
ls /etc/yum.repos.d/
```

Jika repo tidak dapat diakses, DNF gagal sebelum transaksi dimulai. Periksa status registrasi, konektivitas, dan URL repo sebelum menebak masalah paket.

## BaseOS, AppStream, dan file .repo

RHEL 9 membagi konten resmi menjadi dua repo utama. BaseOS memuat paket inti dengan dukungan jangka panjang, sedangkan AppStream memuat aplikasi, bahasa pemrograman, dan module stream. Keduanya harus aktif pada sistem berlangganan.

Definisi repo berada di `/etc/yum.repos.d/` dalam file berekstensi `.repo`. Setiap blok memiliki ID di dalam kurung siku dan beberapa kunci umum:

```ini
[rhel-9-baseos]
name=RHEL 9 BaseOS
baseurl=https://<host-repositori>/rhel9/baseos/os/
enabled=1
gpgcheck=1
gpgkey=file:///etc/pki/rpm-gpg/RPM-GPG-KEY-redhat-release
```

Sistem berlangganan biasanya memakai file yang dikelola `subscription-manager`, sehingga perubahan permanen sebaiknya lewat perintah langganan, bukan mengedit file secara manual. Untuk repo lokal atau repo internal, file `.repo` dikelola langsung oleh administrator.

## Mengaktifkan dan menonaktifkan repo

Aktifkan repo langganan dengan `subscription-manager`:

```bash
sudo subscription-manager repos --list-enabled
sudo subscription-manager repos --enable rhel-9-for-x86_64-appstream-rpms
```

Untuk repo yang dikelola lewat file `.repo`, gunakan `dnf config-manager` dari paket `dnf-plugins-core`:

```bash
sudo dnf config-manager --enable <repo-id>
sudo dnf config-manager --disable <repo-id>
dnf config-manager --dump | head -20
```

`--disable` tidak menghapus file repo; repo hanya dilewati selama transaksi. Menambahkan definisi repo dari URL file `.repo` dapat dilakukan dengan `sudo dnf config-manager --add-repo <url-file.repo>`.

> [!WARNING]
> Jangan menonaktifkan repo BaseOS atau AppStream di server produksi karena pembaruan keamanan dan dependensi akan gagal. Jangan menambahkan repo pihak ketiga tanpa persetujuan keamanan organisasi.

## Repositori lokal dan verifikasi GPG

Repo lokal berguna untuk paket internal atau lab tanpa internet. Letakkan paket RPM di direktori, buat metadata dengan `createrepo_c`, lalu definisikan repo:

```bash
sudo dnf install createrepo_c
sudo mkdir -p /var/local-repo
sudo cp ~/paket/*.rpm /var/local-repo/
sudo createrepo_c /var/local-repo
```

Contoh file `/etc/yum.repos.d/local.repo` untuk lab terisolasi:

```ini
[local-lab]
name=Local Lab Repository
baseurl=file:///var/local-repo
enabled=1
gpgcheck=0
```

`gpgcheck=0` hanya layak untuk lab internal yang benar-benar terisolasi. Untuk produksi, tanda tangani paket dengan kunci organisasi, distribusikan kunci publik, dan biarkan `gpgcheck=1`. Setelah mengubah repo, segarkan metadata:

```bash
sudo dnf clean all
sudo dnf makecache
dnf repolist --enabled
```

Gunakan `dnf repoquery` atau `dnf info <paket>` untuk memeriksa dari repo mana paket berasal. Jika paket berasal dari repo tak dikenal, telusuri pemilik dan alasannya sebelum dipasang.

> [!TIP]
> Simpan hanya repo yang masih dipakai. Nonaktifkan atau hapus file `.repo` yang usang, lalu jalankan `dnf clean all` dan `dnf makecache` agar metadata tidak membingungkan.

## Checklist

- [ ] `dnf repolist` menampilkan repo yang benar dan dapat diakses.
- [ ] Perubahan repo langganan dilakukan lewat `subscription-manager`, bukan mengedit file secara membabi buta.
- [ ] Repo yang dinonaktifkan tidak menghapus file definisinya.
- [ ] Repo lokal memiliki metadata `repodata` yang dibuat ulang setelah paket berubah.
- [ ] Verifikasi GPG tetap aktif di luar lab terisolasi.

Pelajaran terkait: [Mendaftarkan Sistem untuk Dukungan Red Hat](/system-administration/094-mendaftarkan-sistem-untuk-dukungan-red-hat), [Memasang dan Memperbarui Paket dengan DNF](/system-administration/098-memasang-dan-memperbarui-paket-dengan-dnf), dan [Guided Exercise: Repositori DNF](/system-administration/101-guided-exercise-repositori-dnf).
