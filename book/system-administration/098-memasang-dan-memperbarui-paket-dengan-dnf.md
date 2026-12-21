# Memasang dan Memperbarui Paket dengan DNF

DNF adalah manajer paket RHEL 9 yang mengambil metadata dari repositori, menyelesaikan dependensi, lalu memanggil RPM untuk memasang file. Pelajaran ini membahas operasi sehari-hari: mencari dan memasang paket, menghapus dengan aman, memperbarui sistem, membaca riwayat transaksi, serta memakai grup dan module stream.

## Mencari, memasang, dan menghapus paket

Gunakan `dnf search` dan `dnf info` untuk melihat paket sebelum memasang. DNF selalu menampilkan daftar transaksi dan dependensi yang akan diubah:

```bash
dnf search nginx
dnf info nginx
sudo dnf install nginx
sudo dnf remove nginx
```

Baca daftar paket sebelum menjawab `y`. `dnf remove` dapat ikut mencopot dependensi yang tidak lagi dibutuhkan aplikasi lain. Sebelum menghapus, pastikan tidak ada layanan atau pengguna yang bergantung pada paket tersebut.

Jika hanya nama file atau perintah yang Anda ketahui, gunakan `dnf provides`:

```bash
dnf provides */semanage
```

## Memperbarui sistem dengan aman

Perbarui sistem secara berkala, tetapi tinjau dampaknya terlebih dahulu. `dnf check-update` keluar dengan kode 100 bila ada pembaruan dan 0 bila tidak ada. Opsi `--assumeno` menampilkan ringkasan tanpa menerapkan perubahan:

```bash
dnf check-update || true
sudo dnf update --assumeno
```

Setelah yakin, terapkan pembaruan. Pembaruan kernel tidak aktif sebelum reboot, dan layanan yang memakai library yang diperbarui mungkin perlu restart:

```bash
sudo dnf update
sudo dnf needs-restarting -r
sudo dnf needs-restarting -s
```

`needs-restarting` disediakan paket `dnf-plugins-core`. Rencanakan jendela reboot untuk pembaruan kernel, glibc, atau systemd. Jangan menjalankan `dnf update` di server produksi tanpa persetujuan, snapshot, dan rencana pemulihan.

> [!WARNING]
> `dnf update` dan `dnf remove` mengubah paket sistem. Simpan daftar paket dengan `rpm -qa | sort > ~/paket-sebelum.txt` dan ambil snapshot VM sebelum perubahan besar.

## Riwayat transaksi

Setiap transaksi DNF tercatat dan bisa ditinjau atau dibalik:

```bash
dnf history
dnf history info last
sudo dnf history undo <nomor-transaksi>
```

Nomor transaksi berbeda di setiap server. `history undo` membalik satu transaksi, sedangkan `history rollback` membatalkan semua transaksi sesudah nomor yang dipilih. Keduanya bisa gagal jika paket lama sudah tidak tersedia di repositori. Perlakukan riwayat sebagai alat bantu, bukan pengganti snapshot.

## Grup paket dan module stream

Package group memasang sekumpulan paket yang sering dipakai bersama. `group info` menunjukkan paket wajib dan opsional sebelum dipasang:

```bash
dnf group list
dnf group info "Development Tools"
sudo dnf group install "Development Tools"
```

AppStream juga menyediakan module stream untuk beberapa versi komponen yang sama, misalnya Node.js:

```bash
dnf module list nodejs
sudo dnf module enable nodejs:20
sudo dnf module install nodejs
```

Sesuaikan nomor stream dengan versi yang tersedia di repositori Anda. Mengganti stream pada server yang sudah berjalan dapat menurunkan atau mengganti paket terpasang, jadi uji di VM dan catat pilihan stream di dokumentasi.

## Pemeriksaan paket setelah transaksi

Setelah pemasangan, konfirmasi dengan query RPM:

```bash
rpm -q nginx
rpm -qi nginx | head -5
rpm -V nginx
```

Contoh output (nilai dapat berbeda):

```text
$ rpm -q nginx
nginx-1.20.1-16.el9.x86_64
$ sudo dnf needs-restarting -r
Core libraries or services have been updated since boot-up:
  * kernel
Reboot is required to fully utilize these updates.
```

## Checklist

- [ ] Daftar transaksi dan dependensi dibaca sebelum `install`, `remove`, atau `update`.
- [ ] Daftar paket disimpan dan snapshot tersedia sebelum perubahan besar.
- [ ] Reboot direncanakan untuk pembaruan kernel dan layanan inti.
- [ ] Riwayat transaksi dipahami tanpa dianggap pengganti backup.
- [ ] Stream modul dicatat dan diuji sebelum diubah di produksi.

Pelajaran terkait: [Menjelaskan dan Memeriksa Paket RPM](/system-administration/096-menjelaskan-dan-memeriksa-paket-rpm), [Guided Exercise: DNF](/system-administration/099-guided-exercise-dnf), dan [Mengaktifkan Repositori Software DNF](/system-administration/100-mengaktifkan-repositori-software-dnf).
