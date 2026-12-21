# Lab: Paket Software

Anda diminta menyiapkan server web uji dari repo resmi, membuktikan identitas dan integritas paketnya, lalu mencoba jalur pemasangan dari file RPM lokal. Di akhir lab, server dikembalikan ke kondisi semula dan semua bukti dikumpulkan dalam satu laporan.

## Tujuan

- Memasang paket dari repositori resmi dan mencatat transaksinya.
- Memeriksa versi, isi, pemilik, dan integritas paket dengan perintah `rpm`.
- Memasang paket dari berkas RPM lokal tanpa repo.
- Menjalankan layanan uji dan memverifikasi port yang mendengarkan.
- Menyusun laporan dan prosedur rollback.

## Persiapan

Siapkan VM RHEL 9 yang terdaftar dengan BaseOS dan AppStream aktif serta akses `sudo`. Ambil snapshot bernama `sebelum-lab-paket` karena lab memasang paket dan mengubah layanan. Siapkan direktori kerja:

```bash
mkdir -p ~/lab-paket
df -hT / /var
dnf repolist --enabled
```

Jika `nginx` sudah terpasang atau port 80 dipakai layanan lain, pilih server web pengganti yang tersedia di repo atau koordinasikan dengan pengajar.

## Langkah 1: Catat kondisi awal

```bash
rpm -q nginx || true
dnf info nginx
rpm -qa | sort > ~/lab-paket/paket-awal.txt
```

Simpan pula baris `Repository` dari `dnf info nginx` sebagai bukti asal paket. Catat versi dan ukuran unduhan sebelum transaksi dijalankan.

## Langkah 2: Pasang dan verifikasi paket

```bash
sudo dnf install nginx
rpm -q nginx
rpm -qi nginx | head -12
rpm -ql nginx | head -15
rpm -V nginx
```

Baca ringkasan transaksi sebelum menjawab `y`. Jika `rpm -V nginx` tidak mencetak apa pun, berkas-berkasnya masih cocok dengan database RPM. Catat nomor transaksi:

```bash
dnf history list | head -5
dnf history info last
```

Nomor transaksi ini dipakai dalam laporan karena `dnf history undo <nomor>` menjadi salah satu jalur rollback selain penghapusan manual.

## Langkah 3: Uji layanan

```bash
sudo nginx -t
sudo systemctl enable --now nginx
systemctl is-active nginx
ss -tulpn | grep ':80'
curl -sI http://localhost | head -1
```

Contoh keluaran (nilai dapat berbeda):

```text
active
tcp   LISTEN 0  511  0.0.0.0:80  0.0.0.0:*  users:(("nginx",pid=...,fd=...))
HTTP/1.1 200 OK
```

Jika `curl` gagal, periksa `systemctl status nginx` dan `sudo journalctl -u nginx -n 30 --no-pager`. Pengujian dilakukan dari localhost, jadi port 80 sengaja tidak dibuka di firewalld.

## Langkah 4: Pasang paket dari berkas RPM lokal

Sebelum memasang, baca metadata berkasnya. Opsi `-p` memeriksa paket yang belum terpasang, sehingga `Install Date` masih bertanda `(not installed)`:

```bash
rpm -q -p ~/lab-paket/rhcsa-script-1.0.0-1.noarch.rpm -i
```

Contoh keluaran (nilai dapat berbeda):

```text
Name        : rhcsa-script
Version     : 1.0.0
Release     : 1
Architecture: noarch
Install Date: (not installed)
Group       : System
Size        : 593
License     : GPL
Signature   : (none)
Source RPM  : rhcsa-script-1.0.0-1.src.rpm
Build Date  : Wed 23 Mar 2022 08:24:21 AM EDT
Build Host  : localhost
Packager    : Bernardo Gargallo
URL         : http://example.com
Summary     : RHCSA Practice Script
Description :
A RHCSA practice script.
The package changes the motd.
```

Perhatikan kolom `Signature`. Nilai `(none)` berarti berkas tidak bertanda tangan, jadi kepercayaan harus datang dari sumber berkas itu. Pasang dengan DNF agar dependensi tetap dihitung:

```bash
sudo dnf install ~/lab-paket/rhcsa-script-1.0.0-1.noarch.rpm
rpm -q rhcsa-script
```

Pada ringkasan transaksi, kolom `Repository` untuk paket ini berbunyi `@commandline`, bukan nama repo. Itu penanda bahwa paket datang dari argumen baris perintah. Jika berkas RPM bertanda tangan, impor kunci publiknya lebih dulu dengan `sudo rpm --import <lokasi-kunci>`; tanpa kunci, DNF menolak paketnya.

## Langkah 5: Periksa pembaruan tanpa menerapkan

```bash
dnf check-update || true
sudo dnf update --assumeno
```

Catat apakah pembaruan tersedia dan bagaimana Anda memutuskan. Lab ini tidak meminta pembaruan menyeluruh, jadi cukup dokumentasikan hasilnya.

## Skenario tambahan: repositori pembaruan errata

Selain jalur AppStream di atas, lab ini juga dapat memasang paket dari repositori pembaruan errata. Buat berkas `/etc/yum.repos.d/errata.repo` dengan isi:

```ini
[errata]
name=Red Hat Updates
baseurl=http://content.example.com/rhel9.3/x86_64/rhcsa-practice/errata
enabled=1
gpgcheck=0
```

Nilai `gpgcheck=0` menonaktifkan pemeriksaan tanda tangan GPG untuk repositori ini, jadi kepercayaan bergantung pada sumber repositorinya. Daftarkan dulu paket yang tersedia, lalu pasang versi terbarunya:

```bash
dnf list rht-system
sudo dnf install rht-system
```

Kolom `Repository` pada hasil `dnf list rht-system` harus menunjukkan `errata`, bukan AppStream. Sesuaikan `baseurl` dengan alamat repositori errata yang tersedia di lingkungan Anda.

## Langkah 6: Tulis laporan dan rollback

Tulis `~/lab-paket/laporan.txt` yang memuat repo asal, nomor transaksi, hasil verifikasi RPM, status layanan, port, hasil `check-update`, asal `@commandline` untuk paket lokal, dan rencana rollback:

```text
Repo asal   : rhel-9-for-x86_64-appstream-rpms
Paket       : nginx-1.20.1-16.el9.x86_64
Transaksi   : 12 (install), 13 (remove)
Verifikasi  : rpm -V tanpa keluaran
Layanan     : active, port 80 LISTEN
Pembaruan   : dicatat, tidak diterapkan
Paket lokal : rhcsa-script-1.0.0-1.noarch, Repository @commandline
Rollback    : systemctl disable --now nginx; dnf remove nginx; restore snapshot
```

Sebagai latihan penghapusan karena alasan kebijakan, paket `cups` dapat dicopot untuk mencegah server terhubung ke printer jaringan. Periksa dulu dampaknya dengan `dnf list cups` dan catat berapa paket yang ikut terhapus sebelum menjawab `y`.

## Kriteria verifikasi

- `rpm -q nginx` menampilkan versi `.el9` setelah pemasangan.
- `rpm -V nginx` bersih.
- `ss -tulpn | grep ':80'` menunjukkan `nginx` mendengarkan dan `curl -sI http://localhost` mengembalikan status HTTP.
- `rpm -q -p <berkas.rpm> -i` menampilkan metadata paket lokal sebelum dipasang.
- `rpm -q rhcsa-script` berhasil dan transaksinya tercatat sebagai `@commandline`.
- `~/lab-paket/laporan.txt` memuat repo asal, nomor transaksi, hasil verifikasi, dan rencana rollback.
- `test -s ~/lab-paket/laporan.txt && echo lengkap` mencetak `lengkap`.

## Pembersihan dan pemulihan

```bash
sudo systemctl disable --now nginx
sudo dnf remove nginx rhcsa-script
rpm -q nginx || true
sudo dnf remove rht-system
sudo rm -f /etc/yum.repos.d/errata.repo
```

Kegagalan `rpm -q nginx` adalah bukti paket sudah hilang. Jika ada perubahan lain, pulihkan snapshot `sebelum-lab-paket`. Hapus `~/lab-paket` hanya bila laporan tidak perlu disimpan.

> [!WARNING]
> `dnf remove` mencopot paket beserta dependensi yang tidak lagi dipakai. Jangan menghapus paket yang sudah ada sebelum lab, dan pastikan layanan yang bergantung pada `nginx` tidak dipakai bersama.

Pelajaran terkait: [Memasang dan Memperbarui Paket dengan DNF](/system-administration/098-memasang-dan-memperbarui-paket-dengan-dnf), [Menjelaskan dan Memeriksa Paket RPM](/system-administration/096-menjelaskan-dan-memeriksa-paket-rpm), dan [Mengaktifkan Repositori Software DNF](/system-administration/100-mengaktifkan-repositori-software-dnf).
