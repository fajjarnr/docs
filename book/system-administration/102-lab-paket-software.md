# Lab: Paket Software

Anda diminta menyiapkan server web uji dengan paket dari repositori resmi, membuktikan asal dan integritasnya, lalu mengembalikan server ke kondisi semula. Lab ini menggabungkan query RPM, transaksi DNF, dan verifikasi layanan.

## Tujuan

- Memasang paket dari repositori resmi dan mencatat transaksinya.
- Membuktikan versi, file, pemilik, dan integritas paket dengan RPM.
- Menjalankan layanan uji dan memverifikasi port yang mendengarkan.
- Menyusun laporan dan prosedur rollback.

## Persiapan

Siapkan VM RHEL 9 yang terdaftar dengan repo BaseOS dan AppStream aktif serta akses `sudo`. Ambil snapshot VM bernama `sebelum-lab-paket` karena lab memasang paket dan mengaktifkan layanan. Buat direktori kerja:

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

Simpan juga output `dnf info nginx` untuk membuktikan repo asal. Catat versi dan ukuran paket.

## Langkah 2: Pasang dan verifikasi paket

```bash
sudo dnf install nginx
rpm -q nginx
rpm -qi nginx | head -8
rpm -ql nginx | head -15
rpm -V nginx
```

Baca ringkasan transaksi sebelum menjawab `y`. Jika `rpm -V nginx` tidak menampilkan apa pun, file paket cocok dengan database RPM. Catat nomor transaksi:

```bash
dnf history list | head -5
dnf history info last
```

## Langkah 3: Uji layanan

```bash
sudo nginx -t
sudo systemctl enable --now nginx
systemctl is-active nginx
ss -tulpn | grep ':80'
curl -sI http://localhost | head -1
```

Contoh output (nilai dapat berbeda):

```text
active
tcp   LISTEN 0  511  0.0.0.0:80  0.0.0.0:*  users:(("nginx",pid=...,fd=...))
HTTP/1.1 200 OK
```

Jika `curl` gagal, periksa `systemctl status nginx` dan `sudo journalctl -u nginx -n 30 --no-pager`. Jangan membuka port 80 di firewalld untuk lab ini karena pengujian dilakukan dari localhost.

## Langkah 4: Periksa pembaruan tanpa menerapkan

```bash
dnf check-update || true
sudo dnf update --assumeno
```

Catat apakah ada pembaruan dan bagaimana Anda memutuskan. Jangan menerapkan seluruh pembaruan jika lab tidak memintanya; cukup dokumentasikan hasilnya.

## Langkah 5: Tulis laporan dan rollback

Tulis laporan di `~/lab-paket/laporan.txt` berisi repo asal, nomor transaksi pemasangan, hasil verifikasi RPM, status layanan, port, hasil `check-update`, dan rencana rollback. Contoh:

```text
Repo asal   : rhel-9-for-x86_64-appstream-rpms
Paket       : nginx-1.20.1-16.el9.x86_64
Transaksi   : 12 (install), 13 (remove)
Verifikasi  : rpm -V tanpa keluaran
Layanan     : active, port 80 LISTEN
Rollback    : systemctl disable --now nginx; dnf remove nginx; restore snapshot
```

## Kriteria verifikasi

- `rpm -q nginx` menampilkan versi `.el9` saat terpasang.
- `rpm -V nginx` bersih.
- `ss -tulpn | grep ':80'` menunjukkan `nginx` mendengarkan dan `curl -sI http://localhost` mengembalikan status HTTP.
- `~/lab-paket/laporan.txt` memuat repo asal, nomor transaksi, hasil verifikasi, dan rencana rollback.
- `test -s ~/lab-paket/laporan.txt && echo lengkap` mencetak `lengkap`.

## Pembersihan dan pemulihan

Hentikan dan hapus paket uji, lalu verifikasi:

```bash
sudo systemctl disable --now nginx
sudo dnf remove nginx
rpm -q nginx || true
```

`rpm -q nginx` yang gagal adalah bukti paket sudah tidak ada. Jika ada perubahan lain atau Anda ingin kondisi persis seperti awal, pulihkan snapshot `sebelum-lab-paket`. Hapus `~/lab-paket` hanya bila laporan tidak perlu disimpan.

> [!WARNING]
> `dnf remove` mencopot paket beserta dependensi yang tidak lagi diperlukan. Jangan menghapus paket yang sudah ada sebelum lab dimulai, dan pastikan layanan yang bergantung pada `nginx` tidak sedang dipakai bersama.

Pelajaran terkait: [Memasang dan Memperbarui Paket dengan DNF](/system-administration/098-memasang-dan-memperbarui-paket-dengan-dnf), [Menjelaskan dan Memeriksa Paket RPM](/system-administration/096-menjelaskan-dan-memeriksa-paket-rpm), dan [Mengaktifkan Repositori Software DNF](/system-administration/100-mengaktifkan-repositori-software-dnf).
