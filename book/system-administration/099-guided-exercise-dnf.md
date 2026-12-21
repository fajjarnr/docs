# Guided Exercise: DNF

Latihan ini mengikuti siklus paket dari pencarian, pemasangan beserta dependensinya, penghapusan yang dibatalkan, pemasangan grup, hingga pembalikan transaksi lewat riwayat. Anda akan memakai `tree` untuk siklus dasar dan grup `Security Tools` untuk memperlihatkan pemasangan banyak paket sekaligus.

## Tujuan dan persiapan

Setelah latihan ini Anda dapat mencari paket, memasang dan menghapusnya dengan DNF, memeriksa bukti pemasangan lewat RPM, memasang grup paket, serta menemukan dan membalik transaksi di riwayat. Siapkan VM RHEL 9 yang terdaftar dengan repositori aktif dan akses `sudo`. Pahami operasi dasar di [Memasang dan Memperbarui Paket dengan DNF](/system-administration/098-memasang-dan-memperbarui-paket-dengan-dnf).

```bash
dnf repolist
rpm -q tree
```

Jika `rpm -q tree` menjawab `package tree is not installed`, kondisi awal sudah sesuai.

## Langkah 1: Tinjau paket sebelum memasang

```bash
dnf search tree
dnf info tree
```

Catat versi, ukuran, dan baris `Repository`. Pastikan repo asal adalah repo resmi atau repo tepercaya yang Anda kenali. `dnf search` hanya mencocokkan nama dan ringkasan; gunakan `dnf search all` bila kata kunci mungkin hanya ada di deskripsi. Bila yang Anda ketahui hanya sebuah jalur berkas, pakai `dnf provides`.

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

DNF menampilkan paket yang akan dipasang beserta dependensinya, total ukuran unduhan, dan ukuran setelah terpasang. Baca ringkasan transaksi, lalu jawab `y`. Jika paket sudah terpasang, DNF melaporkan `Nothing to do`.

## Langkah 3: Verifikasi file dan integritas

```bash
rpm -q tree
rpm -ql tree
rpm -qf "$(command -v tree)"
rpm -qi tree | head -6
sudo rpm -V tree
tree --version
tree -L 1 /etc
```

`rpm -qf` harus menunjuk ke paket `tree`, dan `rpm -V tree` tidak menampilkan apa pun bila berkas masih utuh.

## Langkah 4: Lihat penghapusan sebelum mengapply

Sebelum menghapus apa pun, minta DNF menampilkan rencananya lalu jawab `n` agar transaksi dibatalkan:

```bash
sudo dnf remove tree
```

Perhatikan bahwa penghapusan sebuah paket juga mencantumkan paket yang bergantung padanya. Jawaban `n` menghasilkan `Operation aborted`. Kebiasaan ini penting karena daftar penghapusan bisa jauh lebih panjang dari yang dibayangkan.

## Langkah 5: Pasang grup paket

```bash
dnf group list
dnf group info "Security Tools"
sudo dnf group install "Security Tools"
```

`dnf group info` menampilkan deskripsi grup serta paket `Default Packages` dan `Optional Packages`. Untuk grup `Security Tools`, paket defaultnya adalah `scap-security-guide` sementara pilihan lain seperti `aide`, `openscap`, dan `tpm2-tools` tidak dipasang kecuali diminta. `dnf group install` memasang paket default beserta dependensinya, dalam contoh ini antara lain `openscap`, `openscap-scanner`, dan `xmlsec1`.

## Langkah 6: Telusuri riwayat dan balik transaksi

```bash
dnf history
dnf history info last
sudo dnf history undo <nomor-transaksi-pemasangan-tree>
rpm -q tree
```

`dnf history` menampilkan kolom ID, baris perintah, waktu, aksi, dan jumlah paket yang diubah. `dnf history info` memperlihatkan rincian waktu mulai dan selesai, hash rpmdb, user, kode kembalian, releasever, baris perintah, serta daftar paket yang diubah. `history undo` membalik satu transaksi; pakai ID transaksi pemasangan `tree` yang Anda catat dari `dnf history`. Setelah itu `rpm -q tree` harus melaporkan bahwa paket tidak terpasang.

Nomor transaksi berbeda di setiap sistem, jadi jangan menyalin ID dari contoh. Bila paket lama sudah tidak tersedia di repositori, `history undo` bisa gagal; dalam hal itu hapus paket dengan `dnf remove` biasa.

## Kriteria verifikasi

- `dnf info tree` sebelum pemasangan menunjukkan repositori asal.
- `rpm -qf "$(command -v tree)"` menunjuk paket `tree` saat terpasang.
- `sudo rpm -V tree` bersih sebelum paket dihapus.
- Rencana `dnf remove tree` dibaca lalu dibatalkan dengan `n`.
- Grup `Security Tools` berhasil dipasang dengan paket default dan dependensinya.
- `dnf history info last` menampilkan transaksi pemasangan grup, dan `history undo` berhasil membalik transaksi `tree`.

## Pembersihan dan pemulihan

Paket uji sudah dihapus. Jangan menghapus transaksi DNF atau mengedit database RPM secara manual. Bila `tree` ternyata sudah terpasang sebelum latihan, jangan menghapusnya; pilih paket lain dan ulangi langkah yang sama. Grup yang dipasang pada langkah kelima bisa dilepas dengan `sudo dnf group remove "Security Tools"` bila tidak diperlukan.

Pelajaran terkait: [Memasang dan Memperbarui Paket dengan DNF](/system-administration/098-memasang-dan-memperbarui-paket-dengan-dnf), [Menjelaskan dan Memeriksa Paket RPM](/system-administration/096-menjelaskan-dan-memeriksa-paket-rpm), dan [Lab: Paket Software](/system-administration/102-lab-paket-software).
