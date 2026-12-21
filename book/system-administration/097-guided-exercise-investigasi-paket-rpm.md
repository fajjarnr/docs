# Guided Exercise: Investigasi Paket RPM

Latihan ini memberikan gambaran penuh dari sebuah paket pihak ketiga: metadata, daftar berkas, skrip instalasi, ekstraksi isi, pemasangan lokal, dan bukti bahwa paket benar-benar terpasang. Sebagai pembanding, Anda juga memeriksa paket sistem yang sudah ada tanpa mengubahnya.

## Tujuan dan persiapan

Setelah latihan ini Anda dapat memeriksa berkas `.rpm` sebelum memasangnya, mengekstrak isinya tanpa instalasi, memasang paket lokal dengan `rpm -ivh`, dan menjawab pertanyaan operasional tentang paket terpasang lewat query RPM. Siapkan VM RHEL 9 dengan akses user biasa dan `sudo`, serta berkas `rhcsa-script-1.0.0-1.noarch.rpm` di direktori home. Bila paket contoh tidak tersedia, gunakan berkas RPM lokal lain yang Anda kenal asalnya.

```bash
rpm -q openssh-server
mkdir -p ~/latihan-rpm
```

## Langkah 1: Baca identitas paket terpasang

```bash
rpm -qi openssh-server
rpm -q --provides openssh-server
rpm -q --scripts openssh-server
```

Catat nama, versi, rilis, arsitektur, waktu instalasi, dan penyedia biner `sshd`. Pastikan versi yang tampil berasal dari rilis `el9`. Perhatikan juga skrip yang dijalankan paket, misalnya pembuatan grup dan user `sshd`.

## Langkah 2: Telusuri file dan pemiliknya

```bash
rpm -ql openssh-server | head -20
rpm -qc openssh-server
rpm -qd openssh-server
rpm -qf /etc/ssh/sshd_config
rpm -qf "$(command -v sshd)"
```

`rpm -qc` menampilkan berkas konfigurasi, `-qd` menampilkan dokumentasi, dan `rpm -qf` membuktikan path mana yang dimiliki `openssh-server`. Simpan hasilnya, termasuk bila berkas konfigurasi sudah diubah pada pelajaran SSH.

## Langkah 3: Periksa paket yang belum terpasang

Opsi `-p` membaca berkas RPM lokal, bukan database sistem:

```bash
rpm -q -p rhcsa-script-1.0.0-1.noarch.rpm -i
rpm -q -p rhcsa-script-1.0.0-1.noarch.rpm -l
rpm -q -p rhcsa-script-1.0.0-1.noarch.rpm --scripts
```

Informasi yang ditampilkan mencakup nama, versi, rilis, arsitektur, ukuran, lisensi, `Signature`, `Source RPM`, tanggal dan host build, `Packager`, `URL`, ringkasan, serta deskripsi. `Install Date` akan bertuliskan `(not installed)` karena paket belum dipasang. Daftar isinya memperlihatkan `/opt/rhcsa-script/mymotd`, yaitu berkas pesan yang akan mengubah MOTD (message of the day) yang tampil saat user login. Skrip pra-instal memulihkan `/etc/motd.orig` bila ada saat paket dihapus.

## Langkah 4: Ekstrak isi tanpa pemasangan

```bash
rpm2cpio rhcsa-script-1.0.0-1.noarch.rpm | cpio -tv
rpm2cpio rhcsa-script-1.0.0-1.noarch.rpm | cpio -idv
ls -lR opt
```

`cpio -tv` hanya mendaftarkan isi, sedangkan `-idv` mengekstraknya dan membuat direktori induk di direktori kerja saat ini. Perintah `ls -lR opt` membuktikan berkas hasil ekstraksi sama dengan yang diumumkan paket.

## Langkah 5: Pasang paket lokal dan uji hasilnya

```bash
sudo rpm -ivh rhcsa-script-1.0.0-1.noarch.rpm
rpm -q rhcsa-script
```

Keluaran pemasangan menampilkan tahap `Verifying`, `Preparing`, lalu `Updating / installing`. Setelah itu, keluar dan login lagi untuk melihat MOTD baru. Bila Anda memakai paket contoh lain, sesuaikan pengujian dengan efek yang dijelaskan di metadata paketnya.

## Langkah 6: Verifikasi integritas dan tulis laporan

```bash
sudo rpm -V openssh-server
echo "exit code: $?"
rpm -qa 'gpg-pubkey*'
```

Bila tidak ada baris keluaran, semua berkas cocok dengan database RPM. Bila muncul baris seperti `S.5....T. /etc/ssh/sshd_config`, catat nama filenya dan pahami bahwa perubahan pada berkas konfigurasi adalah wajar. Jangan mengubah berkas sistem untuk menghilangkan keluaran verifikasi.

Tulis ringkasan ke berkas laporan milik user, sehingga tidak memerlukan `sudo`:

```bash
cat > ~/latihan-rpm/laporan.txt <<'EOF'
Paket     :
Versi     :
Pemilik   :
Konfigurasi:
Skrip     :
Verifikasi:
Catatan   :
EOF
```

Isi setiap kolom dengan hasil perintah sebelumnya, lalu tampilkan kembali dengan `cat ~/latihan-rpm/laporan.txt`.

## Kriteria verifikasi

- `rpm -qf "$(command -v sshd)"` menampilkan paket pemilik biner.
- `rpm -qc openssh-server` menampilkan `/etc/ssh/sshd_config`.
- `rpm -q -p ... -l` dan `cpio -tv` menunjukkan daftar berkas paket lokal yang sama.
- Paket lokal berhasil dipasang dengan `rpm -ivh` dan dikenali oleh `rpm -q`.
- Laporan memuat identitas paket, berkas konfigurasi, skrip, dan hasil `rpm -V`.
- `test -s ~/latihan-rpm/laporan.txt && echo lengkap` mencetak `lengkap`.

## Pembersihan dan pemulihan

Latihan ini mengubah paket saat langkah pemasangan lokal. Lepaskan paket uji dengan `sudo rpm -e rhcsa-script` bila sudah tidak diperlukan. Bila Anda sempat mengedit berkas konfigurasi untuk menguji verifikasi, pulihkan dari backup atau pasang ulang paket dengan `sudo dnf reinstall openssh-server` setelah yakin aman. Hapus direktori kerja dengan `rm -r ~/latihan-rpm` bila laporan tidak diperlukan lagi.

Pelajaran terkait: [Menjelaskan dan Memeriksa Paket RPM](/system-administration/096-menjelaskan-dan-memeriksa-paket-rpm), [Memasang dan Memperbarui Paket dengan DNF](/system-administration/098-memasang-dan-memperbarui-paket-dengan-dnf), dan [Mengaktifkan Repositori Software DNF](/system-administration/100-mengaktifkan-repositori-software-dnf).
