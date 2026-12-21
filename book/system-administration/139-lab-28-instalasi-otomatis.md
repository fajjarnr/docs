# Lab 28: Instalasi Otomatis dengan Kickstart

## Skenario

Anda diminta memasang satu VM RHEL 9 tanpa menjawab pertanyaan installer. Sistem harus bernama `node28.lab.example.com`, memiliki user `labadmin` di grup `wheel`, memakai SELinux enforcing, firewall yang hanya membuka SSH, LVM sederhana, paket `vim-enhanced`, dan catatan pasca-instal di `/etc/install-info`. Instalasi dijalankan dari ISO dengan `inst.ks=`.

## Tujuan dan kriteria keberhasilan

- Instalasi selesai tanpa interaksi setelah baris boot ditambahkan, lalu sistem reboot ke login.
- `hostnamectl --static` menunjukkan `node28.lab.example.com`.
- `id labadmin` menunjukkan grup `wheel`; user tersebut bisa memakai `sudo`.
- `getenforce` bernilai `Enforcing`; `sudo firewall-cmd --list-services` hanya berisi `ssh`.
- `rpm -q vim-enhanced` menunjukkan paket terpasang.
- `/etc/install-info` dan `/root/ks-post.log` ada; log tidak menunjukkan error.
- `/root/original-ks.cfg` dan `/root/anaconda-ks.cfg` tersedia sebagai bukti konfigurasi.
- Laporan berisi satu kendala yang muncul (atau pernyataan tidak ada), penyebab, perbaikan, dan hasil verifikasi.

## Sumber daya dan peringatan

Siapkan VM lab baru dengan disk kosong minimal 15 GB, ISO RHEL 9, akses konsol VM, dan snapshot sebelum instalasi. Anda juga memerlukan server HTTP untuk Kickstart, misalnya host lab di `192.0.2.1` seperti pada Guided Exercise 28.

**PERINGATAN:** direktif `clearpart --all` dan `part` memformat disk target. Lakukan hanya di VM lab yang sudah di-snapshot, pastikan lewat `lsblk` di installer bahwa disk target bukan disk host, dan jangan menjalankan prosedur ini di mesin produksi. Konsol VM harus tersedia karena kegagalan Kickstart dapat membuat sistem tidak bisa diakses lewat SSH.

> [!CAUTION]
> `clearpart --all`, `part`, dan `ignoredisk --only-use` dapat menghapus seluruh data atau menyembunyikan disk dari installer. Batasi `clearpart` dengan `--drives=` sesuai disk VM target, periksa `lsblk` di konsol installer, dan jangan pernah menjalankan Kickstart ini di mesin produksi atau disk yang masih berisi data.

## Tugas

1. Tulis Kickstart sendiri untuk kebutuhan di atas, boleh mengadaptasi file latihan sebelumnya. Sertakan setidaknya satu baris `repo --name=... --baseurl=...` yang menunjuk mirror lab yang bisa dijangkau installer. Jika lingkungan hanya menyediakan DVD, dokumentasikan bahwa sumber paket adalah media instalasi dan buktikan `vim-enhanced` terpasang dari sana.
2. Validasi dengan `ksvalidator -v RHEL9` sampai exit 0.
3. Sajikan file lewat HTTP di host lab dan pastikan dapat diambil dari jaringan VM. Periksa juga firewall host mengizinkan HTTP.
4. Boot VM target dari ISO. Pada menu boot, sunting baris kernel dan tambahkan `inst.ks=http://192.0.2.1/ks28.cfg ip=dhcp` (sesuaikan URL). Amati konsol sampai instalasi selesai dan sistem reboot. Catat setiap pesan error.
5. Verifikasi seluruh kriteria keberhasilan di sistem hasil instalasi. Jalankan `sudo dnf repolist` untuk memastikan sumber repo sesuai.
6. Kumpulkan bukti dalam satu arsip:

```bash
sudo tar -czf /root/evidence-28.tar.gz \
  /root/ks-post.log /root/original-ks.cfg /root/anaconda-ks.cfg \
  /var/log/anaconda /etc/install-info
sudo chown labadmin:labadmin /root/evidence-28.tar.gz
```

Simpan output verifikasi (`hostnamectl`, `id labadmin`, `getenforce`, `firewall-cmd --list-services`, `rpm -q vim-enhanced`) ke `/home/labadmin/bukti-28.txt`, lalu tulis `/home/labadmin/LAPORAN-28.md` berisi ringkasan, kendala, perbaikan, dan hasil. Salin arsip ke direktori home.
7. Setelah bukti lengkap, matikan VM target. Hapus Kickstart dari web root host bila sudah tidak dipakai, dan nonaktifkan `httpd` bila hanya dipakai untuk lab ini.

## Verifikasi, petunjuk, dan pembersihan

**Kriteria verifikasi:** instalasi berjalan otomatis dan mencapai login; Kickstart final tervalidasi dan tersimpan bersama laporan; hostname, user, sudo, SELinux, firewall, dan paket sesuai; log `%post` dan Anaconda terbaca tanpa error yang belum dijelaskan; laporan menyebut penyebab dan perbaikan minimal satu masalah nyata bila ada.

Contoh output (nilai dapat berbeda):

```text
$ ksvalidator -v RHEL9 ks28.cfg
$ echo "exit:$?"
exit:0
$ rpm -q vim-enhanced
vim-enhanced-9.1.083-1.el9.x86_64
$ getenforce
Enforcing
```

**Troubleshooting:** jika Anaconda berhenti di menu interaktif dan tidak menemukan Kickstart, periksa URL, firewall host, dan jaringan VM; tambahkan `ip=dhcp` pada baris boot. Jika `repo` gagal, uji URL dari VM memakai `curl` di konsol installer. Jika `%post` gagal, baca `/root/ks-post.log` dan `/var/log/anaconda/anaconda.log`. Untuk melihat disk yang dikenali installer, buka terminal kedua di konsol installer dan jalankan `lsblk`. Bila partisi gagal karena nama disk salah, perbaiki `--drives` dan `--ondisk`, validasi ulang, lalu ulangi dengan snapshot.

**Tugas lanjutan:** tambahkan `%post` kedua yang membuat `/etc/motd` bertuliskan nama server dan tanggal instalasi, lalu buktikan isinya setelah reboot. Jangan menambahkan pendaftaran langganan atau kredensial di Kickstart.

Pelajaran terkait: [Registrasi Pasca-Instal dan Kickstart](/system-administration/136-registrasi-pasca-instal-dan-kickstart), [Kickstart Lanjutan dan Validasi](/system-administration/137-kickstart-lanjutan-dan-validasi), dan [Guided Exercise 28: Menyusun Kickstart](/system-administration/138-guided-exercise-28-kickstart).
