# Arsitektur dan Siklus Rilis RHEL

Sebelum mengubah konfigurasi, Anda perlu memahami bagaimana RHEL disusun dan bagaimana pembaruannya dirilis. Pengetahuan ini menjelaskan mengapa versi paket tertentu tersedia, mengapa dukungan punya batas waktu, dan mengapa dua sistem RHEL 9 bisa berbeda isinya.

## Lapisan sistem RHEL

Sistem RHEL tersusun dari kernel Linux, userspace GNU, pustaka sistem, dan kumpulan paket yang dikelola RPM. Proses init yang mengelola layanan adalah `systemd`, dan layanan dijalankan serta diperiksa dengan `systemctl`. Di atas lapisan itu, paket aplikasi menyediakan web server, database, bahasa pemrograman, dan alat administrasi.

Identitas sistem dapat diperiksa dari beberapa sumber. `cat /etc/os-release` membaca metadata rilis, `uname -r` menampilkan versi kernel, dan `rpm -E '%{rhel}'` menanyakan keluarga rilis versi RPM. Di RHEL 9, hasil perintah terakhir adalah `9`.

```bash
cat /etc/os-release
uname -r
rpm -E '%{rhel}'
```

Contoh output (nilai dapat berbeda):

```text
NAME="Red Hat Enterprise Linux"
VERSION="9.5 (Plow)"
ID="rhel"
VERSION_ID="9.5"
5.14.0-503.el9.x86_64
9
```

Rincian registrasi dan repositori dibahas di [Registrasi, Subscription, dan Repositori](/system-administration/006-registrasi-dan-repositori), sedangkan perencanaan dukungan dibahas di [Memilih Edisi dan Merencanakan Dukungan RHEL](/system-administration/007-edisi-dan-dukungan-rhel).

## Versi mayor, minor, dan dukungan

RHEL memakai dua lapis nomor versi. Versi mayor, misalnya 9, menentukan keluarga dan umur dukungan. Versi minor, misalnya 9.5, adalah rilis kumulatif yang membawa pembaruan keamanan, perbaikan bug, dan kadang fitur baru yang sudah stabil. Satu versi mayor menerima pembaruan minor berkala hingga masuk masa pemeliharaan.

RHEL 9 masuk fase dukungan penuh selama sekitar lima tahun, lalu fase pemeliharaan dengan cakupan lebih terbatas. Setelah masa dukungan berakhir, tidak ada lagi patch keamanan baru. Karena itu administrator mencatat tanggal akhir dukungan dan merencanakan migrasi lebih awal, bukan setelah sistem berhenti diperbarui.

Pembaruan minor bersifat kumulatif. Menaikkan 9.4 ke 9.5 membawa semua perbaikan di antaranya. Sebagian besar perubahan kompatibel, tetapi catatan rilis tetap dibaca sebelum memperbarui server produksi, terutama untuk layanan kritis.

## BaseOS dan AppStream

Repositori RHEL 9 dipisahkan menjadi dua lapisan. BaseOS berisi paket yang membentuk sistem operasi dasar: kernel, glibc, systemd, dan utilitas inti. Paket di sini relatif stabil. AppStream berisi paket aplikasi dan runtime: bahasa pemrograman, database, web server, dan alat pengembangan.

Sebagian paket AppStream memiliki beberapa aliran versi. Anda memilih aliran dengan alasan eksplisit, lalu sistem mengikuti aliran itu. Ini berbeda dengan distribusi rolling release yang terus mengejar versi terbaru. Di klien, Anda melihat repositori sebagai berikut:

```bash
dnf repolist
dnf repolist --all
```

Perintah pertama menampilkan repositori aktif. Yang kedua menyertakan repositori yang tersedia tetapi belum diaktifkan.

## Mengapa versi penting

Versi menentukan repositori mana yang boleh dipakai, paket apa yang tersedia, dan bentuk perintah yang berlaku. Saran untuk RHEL 8 sering tidak cocok di RHEL 9, misalnya nama paket, lokasi konfigurasi, atau cara `dnf` menangani modul. Sebelum menerapkan panduan dari internet, bandingkan versi sistem dan versi paket dengan isi panduan.

## Checklist

> [!TIP]
> Sebelum mengikuti panduan dari internet, cocokkan versi mayor, versi minor, dan nama paket dengan sistem Anda. Panduan untuk RHEL 8 belum tentu berlaku di RHEL 9.

- [ ] Periksa versi mayor, minor, dan kernel dengan `os-release`, `uname -r`, dan RPM macro.
- [ ] Ketahui repositori BaseOS dan AppStream yang aktif di sistem Anda.
- [ ] Catat masa dukungan versi yang dipakai dan rencanakan pembaruannya.
- [ ] Baca catatan rilis sebelum pembaruan minor di produksi.

Pelajaran terkait: [Menyiapkan Lab RHEL 9](/system-administration/001-lab-rhel-9), [Registrasi, Subscription, dan Repositori](/system-administration/006-registrasi-dan-repositori), dan [Memilih Edisi dan Merencanakan Dukungan RHEL](/system-administration/007-edisi-dan-dukungan-rhel).
