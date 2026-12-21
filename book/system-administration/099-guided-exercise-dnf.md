# Guided Exercise: DNF

Latihan ini mengikuti siklus satu paket dari pencarian sampai penghapusan. Anda akan memasang `tree`, memverifikasi asal dan isinya dengan RPM, membaca riwayat transaksi, lalu membersihkan paket uji. Jika `tree` sudah terpasang, pilih paket kecil lain yang belum ada.

## Tujuan dan persiapan

Setelah latihan ini Anda dapat memasang paket dengan DNF, memeriksa bukti pemasangan, dan menemukan transaksinya di riwayat. Siapkan VM RHEL 9 yang terdaftar dengan repositori aktif dan akses `sudo`. Pahami operasi dasar di [Memasang dan Memperbarui Paket dengan DNF](/system-administration/098-memasang-dan-memperbarui-paket-dengan-dnf).

```bash
dnf repolist
rpm -q tree
```

Jika `rpm -q tree` menjawab `package tree is not installed`, kondisi awal sudah sesuai.

## Langkah 1: Tinjau paket sebelum memasang

```bash
dnf info tree
```

Catat versi, ukuran, dan baris `Repository`. Pastikan repo asal adalah repo resmi atau repo tepercaya yang Anda kenali.

Contoh output (nilai dapat berbeda):

```text
Name         : tree
Version      : 1.8.0
Release      : 10.el9
Architecture : x86_64
Repository   : rhel-9-for-x86_64-appstream-rpms
```

## Langkah 2: Pasang paket

```bash
sudo dnf install tree
```

DNF menampilkan paket yang akan dipasang beserta dependensinya. Baca ringkasan transaksi, lalu jawab `y`. Jika paket sudah terpasang, DNF melaporkan `Nothing to do`.

## Langkah 3: Verifikasi file dan integritas

```bash
rpm -q tree
rpm -ql tree
rpm -qf "$(command -v tree)"
rpm -qi tree | head -6
sudo rpm -V tree
```

`rpm -qf` harus menunjuk ke paket `tree`, dan `rpm -V tree` tidak menampilkan apa pun bila file masih utuh. Uji perintahnya:

```bash
tree --version
tree -L 1 /etc
```

## Langkah 4: Temukan transaksi dan hapus paket

```bash
dnf history list | head -5
dnf history info last
sudo dnf remove tree
rpm -q tree
```

Catat nomor transaksi pemasangan. Setelah `dnf remove`, `rpm -q tree` akan keluar dengan kode bukan nol dan pesan `package tree is not installed`; itu bukti pembersihan yang diharapkan. Transaksi penghapusan juga muncul di `dnf history list`.

## Kriteria verifikasi

- `dnf info tree` sebelum pemasangan menunjukkan repositori asal.
- `rpm -qf "$(command -v tree)"` menunjuk paket `tree` saat terpasang.
- `sudo rpm -V tree` bersih sebelum paket dihapus.
- `dnf history info last` sebelum penghapusan menampilkan transaksi pemasangan; setelahnya menampilkan transaksi penghapusan.

## Pembersihan dan pemulihan

Paket uji sudah dihapus. Hapus riwayat catatan sementara bila ada. Jangan menghapus transaksi DNF atau mengedit database RPM secara manual. Jika `tree` ternyata sudah terpasang sebelum latihan, jangan menghapusnya; pilih paket lain dan ulangi langkah yang sama.

Pelajaran terkait: [Memasang dan Memperbarui Paket dengan DNF](/system-administration/098-memasang-dan-memperbarui-paket-dengan-dnf), [Menjelaskan dan Memeriksa Paket RPM](/system-administration/096-menjelaskan-dan-memeriksa-paket-rpm), dan [Lab: Paket Software](/system-administration/102-lab-paket-software).
