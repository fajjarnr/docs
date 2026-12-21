# Lab 16: Menyiapkan Server Baru

Lab ini mensimulasikan penyiapan server peran internal dari kondisi kosong. Anda tidak diberi urutan perintah lengkap; tetapkan langkah sendiri dan buktikan hasilnya. Kerjakan di VM RHEL 9 dengan snapshot dan akses konsol cadangan. Pola penyiapan server dan verifikasi setiap langkah ada di [Guided Exercise 16: Latihan Terpadu Dasar RHEL](/system-administration/078-guided-exercise-16-review-1) dan [Triage dan Dukungan Red Hat](/system-administration/071-triage-dan-dukungan-red-hat).

## Skenario dan objektif

Tim aplikasi membutuhkan server yang melayani halaman status internal, memiliki grup `deployteam` dengan dua anggota `deploy1` dan `deploy2`, serta direktori bersama `/srv/deploy` yang bisa ditulis anggota grup tetapi tidak oleh user lain. Halaman web harus bisa diakses dari host lain di jaringan lab melalui port 80.

Syarat keberhasilan:

- `deployteam` ada dan `deploy1`, `deploy2` terdaftar sebagai anggota.
- `/srv/deploy` dimiliki grup `deployteam`, memakai setgid, dan anggota bisa membuat file; user di luar grup ditolak.
- File baru di `/srv/deploy` otomatis bergrup `deployteam`.
- Layanan web aktif dan enabled, halaman status dapat diakses dari host lain.
- Port 80 mendengarkan dan layanan `http` terbuka permanen di firewall.
- `sshd` tetap aktif dan Anda masih bisa login dengan akun biasa serta kunci yang sudah ada.

## Prasyarat dan sumber daya

- VM RHEL 9 dengan akses `sudo`.
- Repositori paket tersedia untuk memasang `httpd` bila belum ada.
- Satu host lain di jaringan yang sama untuk uji `curl http://IP-VM/`.
- Snapshot VM sebelum mulai, karena Anda akan mengubah firewall dan layanan.

> [!WARNING]
> Perubahan firewall dan layanan bisa memutus akses SSH Anda ke VM. Pastikan Anda punya akses konsol atau snapshot sebelum mengubah `firewalld`, dan jangan menutup port 22 yang sedang dipakai.

## Tugas

1. Periksa keadaan awal sistem: layanan web yang terpasang, status `firewalld`, user dan grup yang sudah ada, serta status `sshd`. Simpan ringkasannya.
2. Siapkan grup, dua user, dan direktori `/srv/deploy` dengan izin yang memenuhi syarat. Uji akses dari `deploy1`, `deploy2`, dan satu user lain.
3. Siapkan halaman status sederhana. Isinya harus memuat nama host dan waktu pembuatan halaman, misalnya dari `hostname` dan `date`. Aktifkan layanan web dan pastikan ia berjalan.
4. Buat aturan firewall permanen untuk HTTP, muat ulang, lalu verifikasi port dan akses dari host lain.

Contoh output (nilai dapat berbeda):

```text
$ sudo systemctl is-enabled httpd; sudo systemctl is-active httpd
enabled
active
$ sudo firewall-cmd --list-services
cockpit dhcpv6-client http ssh
$ curl -fsS http://localhost/
Halaman status lab01 - 2026-12-21 10:45 WIB
```

5. Pastikan akses SSH Anda tidak rusak. Jangan mengubah konfigurasi `sshd` kecuali perlu, dan jangan menutup port 22 di firewall.
6. Tulis file bukti `/root/lab16-bukti.txt` yang memuat keluaran `id deploy1`, `ls -ld /srv/deploy`, status enabled/active layanan web, daftar layanan firewall, hasil `ss -tlnp` untuk port 80, dan hasil `curl` lokal.

## Kriteria verifikasi

- `getent group deployteam` menampilkan `deploy1` dan `deploy2`.
- `ls -ld /srv/deploy` menunjukkan grup `deployteam` dan bit setgid.
- Uji tulis sebagai anggota berhasil dan sebagai user di luar grup gagal.
- `systemctl is-enabled` dan `systemctl is-active` untuk layanan web bernilai `enabled` dan `active`.
- Dari host lain, `curl -fsS http://IP-VM/` menampilkan halaman status.
- `sudo firewall-cmd --list-all` memuat `http` tanpa aturan yang memblokir SSH.
- `snapshot` atau pencatatan perubahan tersedia bila Anda perlu kembali ke keadaan awal.

## Cleanup

Setelah penilaian selesai, hentikan dan nonaktifkan layanan web bila tidak dipakai lagi, hapus aturan firewall HTTP permanen lalu reload, dan hapus `/root/lab16-bukti.txt` bila tidak diperlukan. Kembalikan VM ke snapshot bila lab berikutnya membutuhkan kondisi bersih.

## Tugas tantangan

Tambahkan satu halaman di `/var/www/html/status/` yang hanya bisa diakses dari subnet laboratorium Anda menggunakan aturan `firewalld` rich rule, lalu buktikan akses dari host lab dan penolakan dari alamat lain. Pastikan aturan tersebut tidak mengganggu akses HTTP umum yang sudah ada.

Pelajaran terkait: [Lab 15: Triage dan Laporan Insiden](/system-administration/074-lab-15-triage-insiden), [Review 1: Layanan, Jaringan, Paket, dan Storage](/system-administration/076-review-1-layanan-jaringan-paket), dan [Firewalld: Zone dan Service](/system-administration/130-firewalld-zone-dan-service).
