# Guided Exercise 13: Memasang dan Memverifikasi Paket

Latihan ini memperlihatkan siklus lengkap satu paket: mencari, membaca informasi, memasang, memeriksa file dan integritasnya, lalu melacak transaksi DNF. Paket contoh adalah `tree`, utilitas kecil yang menampilkan struktur direktori. Jika `tree` sudah terpasang, pilih paket kecil lain yang belum terpasang.

## Tujuan dan persiapan

Setelah latihan ini Anda dapat memasang paket dengan DNF, membaca database RPM, dan menemukan transaksi pemasangannya. Lakukan di VM RHEL 9 dengan akses `sudo` dan repositori aktif.

Pastikan Anda sudah memahami operasi DNF di [Manajemen Paket dengan DNF](/system-administration/060-manajemen-paket-dnf) dan query RPM di [RPM dan Repositori](/system-administration/061-rpm-dan-repositori). Periksa repositori serta status paket sebelum mulai:

```bash
dnf repolist
rpm -q tree
```

Jika `rpm -q tree` menjawab `package tree is not installed`, kondisi ideal untuk latihan.

## Langkah

1. Cari dan baca informasi paket.

```bash
dnf search tree
dnf info tree
```

Perhatikan versi, ukuran, dan baris `Repository`. Pastikan repo yang menawarkan paket adalah repo resmi atau repo yang Anda percayai.

Contoh output (nilai dapat berbeda):

```text
$ dnf info tree
Name         : tree
Version      : 1.8.0
Release      : 10.el9
Architecture : x86_64
Repository   : rhel-9-for-x86_64-appstream-rpms
Size         : 52 k
```

2. Pasang paket.

```bash
sudo dnf install tree
```

DNF menampilkan daftar paket yang akan dipasang beserta dependensinya. Baca daftar itu, lalu jawab `y`. Jika paket sudah terpasang, DNF melaporkan `Nothing to do`.

3. Periksa file dan kepemilikannya.

```bash
rpm -ql tree
rpm -qf "$(which tree)"
rpm -qi tree
```

`rpm -ql` mendaftar file milik paket, `rpm -qf` memastikan biner `tree` memang berasal dari paket ini, dan `rpm -qi` menampilkan versi serta waktu instalasi.

4. Uji paket dan verifikasi integritasnya.

```bash
tree --version
tree -L 1 /etc
sudo rpm -V tree
```

`tree -L 1 /etc` menampilkan satu tingkat isi `/etc`. `rpm -V tree` tidak menampilkan apa pun jika semua file cocok dengan catatan RPM. Baris dengan kode seperti `S.5....T.` menunjukkan file berubah; untuk paket baru, hasil kosong adalah yang diharapkan.

> [!TIP]
> Jalankan `rpm -V` sebelum menghapus paket uji. Hasil kosong membuktikan file biner dan dokumentasi masih cocok dengan database RPM, bukan sekadar paket terpasang.

5. Lihat riwayat transaksi.

```bash
dnf history list | head
dnf history info last
```

Catat nomor transaksi pemasangan `tree`. `dnf history info last` menampilkan perintah, waktu, dan daftar paket dari transaksi terbaru.

6. Hapus paket dan periksa ulang.

```bash
sudo dnf remove tree
rpm -q tree
dnf history list | head
```

DNF menampilkan paket yang akan dihapus. Setelah selesai, `rpm -q tree` melaporkan paket tidak terpasang, dan transaksi baru tercatat di riwayat.

## Checkpoint dan verifikasi

Latihan dianggap berhasil jika:

- `dnf info tree` menunjukkan repositori asal sebelum pemasangan.
- `rpm -qf "$(which tree)"` menunjuk ke `tree` sebelum paket dihapus.
- `sudo rpm -V tree` tidak melaporkan perubahan saat paket baru terpasang.
- `dnf history info last` mencatat pemasangan dan penghapusan dengan nomor transaksi.

## Jika tersendat

Jika `dnf install` gagal karena repositori tidak bisa diakses, periksa `dnf repolist` dan `subscription-manager status`. Jika `rpm -V` melaporkan file berubah setelah Anda mengedit konfigurasi, itu wajar untuk file konfigurasi. Jangan mematikan `gpgcheck` untuk melewati error tanda tangan; perbaiki kunci atau repositorinya.

Pelajaran terkait: [Manajemen Paket dengan DNF](/system-administration/060-manajemen-paket-dnf) dan [RPM dan Repositori](/system-administration/061-rpm-dan-repositori).
