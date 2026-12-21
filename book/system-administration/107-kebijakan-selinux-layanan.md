# Merancang Kebijakan SELinux untuk Layanan

Setelah tahu cara membaca penolakan, langkah berikutnya adalah merancang label dan boolean dengan sengaja. Tujuannya bukan membuat SELinux diam, melainkan memberi layanan izin sekecil mungkin agar ia berjalan. Pelajaran ini membahas proses merancang kebijakan untuk aplikasi baru di RHEL 9.

## Memetakan kebutuhan layanan sebelum mengubah apa pun

Mulai dari daftar fakta, bukan dari pesan error. Catat direktori yang dibaca dan ditulis layanan, port TCP yang di-bind, koneksi keluar yang dibutuhkan, serta perilaku opsional seperti menulis log ke direktori sendiri. Untuk layanan web, tipe standar sudah tersedia:

- `httpd_sys_content_t` untuk konten yang hanya dibaca.
- `httpd_sys_rw_content_t` untuk direktori unggahan atau cache yang ditulis httpd.
- `http_port_t` untuk port yang boleh di-bind httpd.
- Boolean `httpd_can_network_connect` hanya jika httpd benar-benar menghubungi layanan lain.

Jalankan layanan dalam mode enforcing sejak awal di lab. Jangan mulai dengan permissive lalu menutup semua temuan sekaligus, karena Anda tidak akan tahu izin mana yang benar-benar dipakai.

## Memilih context paling sempit

Untuk direktori konten baru seperti `/srv/www`, daftarkan aturan permanen lalu terapkan:

```bash
sudo semanage fcontext -a -t httpd_sys_content_t "/srv/www(/.*)?"
sudo restorecon -Rv /srv/www
ls -Z /srv/www
sudo matchpathcon /srv/www/index.html
```

Pisahkan direktori baca dan tulis. Jika layanan perlu mengunggah file, beri `httpd_sys_rw_content_t` hanya pada folder unggahan, bukan seluruh pohon konten. Jangan memakai tipe serba boleh seperti `unconfined_t` atau memberi label `tmp_t` pada direktori aplikasi. Jika aplikasi memiliki tipe sendiri dari paketnya, gunakan tipe itu dan baca aturan yang menyertai paket.

## Port dan boolean dengan alasan yang jelas

Port nonstandar perlu label sebelum layanan bisa bind. Periksa dulu apakah port itu sudah dilabeli agar tidak bentrok:

```bash
sudo semanage port -l | grep -w 8080
sudo semanage port -a -t http_port_t -p tcp 8080
sudo ss -Ztlnp | grep 8080
```

Contoh output (nilai dapat berbeda):

```text
$ sudo semanage port -l | grep http_port_t
http_port_t                    tcp      80, 81, 443, 488, 8080, 8008, 8009, 8443, 9000
$ sudo ss -Ztlnp | grep 8080
LISTEN 0 511 0.0.0.0:8080 0.0.0.0:* users:(("httpd",pid=2214,fd=4)) "system_u:system_r:httpd_t:s0"
```

Aktifkan boolean hanya untuk fitur yang memang dipakai. Cari nama boolean yang relevan, lalu catat alasan perubahan:

```bash
getsebool -a | grep httpd_can_network_connect
sudo setsebool -P httpd_can_network_connect on
```

Opsi `-P` membuat nilai bertahan setelah reboot. Jika kelak fitur itu tidak diperlukan, matikan kembali dengan `off`. Boolean yang dibiarkan aktif demi kenyamanan akan memperluas izin semua proses httpd.

## Audit dan kebijakan kustom sebagai pilihan terakhir

Setelah perubahan, uji ulang akses dan baca AVC yang tersisa dengan `ausearch` atau `sealert`. Perbaiki satu penolakan per siklus: context dengan `restorecon`, port dengan `semanage port`, perilaku opsional dengan boolean.

Jika penolakan tetap muncul untuk aplikasi khusus yang tidak punya tipe bawaan, kebijakan kustom dapat dibuat. Alat `audit2allow` hanya membantu menyusun draf:

```bash
sudo ausearch -m avc -ts recent | audit2allow -M myapp
less myapp.te
sudo semodule -i myapp.pp
```

Baca file `.te` sebelum memasang. Tolak aturan yang terlalu luas, misalnya izin membaca seluruh `user_home_t` atau menulis ke `etc_t`. Kebijakan kustom harus melalui tinjauan dan pengujian yang sama seperti perubahan konfigurasi lain. Alur diagnosis AVC dan peringatan `sealert` dijelaskan di [Policy, Boolean, dan Troubleshooting SELinux](/system-administration/106-selinux-policy-dan-troubleshooting).

> [!CAUTION]
> Jangan memasang kebijakan hasil `audit2allow` secara menyeluruh untuk menutupi semua AVC. Aturan yang terlalu luas dapat memberi layanan akses ke data sensitif. Mulailah dari label, port, dan boolean; gunakan `semodule` hanya setelah `.te` ditinjau.

> [!WARNING]
> Jangan menyelesaikan masalah akses dengan `chmod -R 777` pada direktori layanan. Izin longgar tidak memperbaiki type context dan membuka data ke semua user lokal.

## Referensi cepat

| Kebutuhan | Perintah utama | Catatan |
| --- | --- | --- |
| Melihat mode dan policy | `getenforce`, `sestatus` | Mode runtime dan konfigurasi |
| Membaca label file | `ls -Z`, `matchpathcon` | Bandingkan type target |
| Membaca label proses | `ps -Z`, `ss -Ztlnp` | Pastikan domain layanan |
| Melihat aturan label | `semanage fcontext -l` | Aturan permanen kebijakan |
| Menerapkan ulang label | `restorecon -RFv` | Mengikuti aturan terdaftar |
| Mengelola label port | `semanage port -l`, `-a`, `-d` | Port nonstandar layanan |
| Mengelola boolean | `getsebool`, `setsebool -P` | `-P` agar bertahan reboot |
| Menelusuri penolakan | `ausearch -m avc`, `sealert -a` | Baca AVC sebelum mengubah |
| Kebijakan kustom | `audit2allow -M`, `semodule -i` | Pilihan terakhir, tinjau `.te` |

Tipe context yang umum untuk layanan web:

| Tipe atau boolean | Kegunaan |
| --- | --- |
| `httpd_sys_content_t` | Konten yang hanya dibaca httpd |
| `httpd_sys_rw_content_t` | Direktori unggahan atau cache yang ditulis httpd |
| `http_port_t` | Port TCP yang boleh di-bind httpd |
| `httpd_can_network_connect` | httpd boleh menghubungi layanan jaringan lain |
| `httpd_enable_homedirs` | httpd boleh membaca direktori home yang diizinkan |

## Ringkasan

- Petakan path, port, dan koneksi layanan sebelum menyentuh kebijakan.
- Gunakan tipe paling sempit dan pisahkan direktori baca dari direktori tulis.
- Labeli port nonstandar dengan `semanage port` dan boolean dengan `setsebool -P` hanya bila perlu.
- Uji dalam enforcing, baca AVC, dan jaga agar aturan tetap bisa dipertanggungjawabkan.

Pelajaran terkait: [Mode dan Context SELinux](/system-administration/105-selinux-mode-dan-context), [Policy, Boolean, dan Troubleshooting SELinux](/system-administration/106-selinux-policy-dan-troubleshooting), dan [Lab 22: Menjalankan Layanan di Port Nonstandar](/system-administration/109-lab-22-layanan-selinux).
