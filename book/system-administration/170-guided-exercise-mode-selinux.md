# Guided Exercise: Mode SELinux

Latihan ini menggabungkan dua pengalaman: melihat beda perilaku enforcing dan permissive pada file berlabel salah, lalu mengubah mode lewat berkas konfigurasi dan membuktikan hasilnya setelah reboot. Kerjakan di VM RHEL 9 bersnapshot supaya percobaan konfigurasi bisa dibatalkan.

Di lingkungan kelas RH134, jalankan `lab start selinux-opsmode` sebelum bekerja dan `lab finish selinux-opsmode` setelah selesai agar artefak tidak mengganggu latihan berikutnya. Di VM mandiri, kedua perintah itu digantikan snapshot dan pemeriksaan manual.

## Tujuan dan persiapan

Anda akan memakai `getenforce`, `sestatus`, `grep`, `vim`, `setenforce`, `ausearch`, dan `curl`. Siapkan httpd tanpa menonaktifkan SELinux:

```bash
getenforce
sudo sestatus | grep -E 'Current mode|Mode from config file'
rpm -q httpd >/dev/null || sudo dnf install -y httpd
sudo systemctl enable --now httpd
systemctl is-active httpd
```

Catat nilai awal `getenforce` dan baris `SELINUX` di konfigurasi sebelum mengubah apa pun.

## Langkah 1: Rekam konfigurasi awal

Periksa nilai yang akan dipakai saat boot berikutnya:

```bash
sudo grep '^SELINUX' /etc/selinux/config
```

```text
SELINUX=enforcing
SELINUXTYPE=targeted
```

## Langkah 2: Siapkan file berlabel salah

Buat file di `/tmp`, pindahkan ke direktori konten httpd, lalu bandingkan labelnya:

```bash
mkdir -p /tmp/selinux-mode
echo "uji mode" > /tmp/selinux-mode/mode.html
ls -Z /tmp/selinux-mode/mode.html
sudo mv /tmp/selinux-mode/mode.html /var/www/html/mode.html
ls -Z /var/www/html/mode.html
```

```text
unconfined_u:object_r:user_tmp_t:s0 /var/www/html/mode.html
```

`mv` dalam satu filesystem mempertahankan label `user_tmp_t`, sementara httpd memerlukan `httpd_sys_content_t` untuk membaca konten.

## Langkah 3: Buktikan penolakan di enforcing

Uji akses dan baca AVC-nya:

```bash
getenforce
curl -s -o /dev/null -w "%{http_code}\n" http://localhost/mode.html
sudo ausearch -m avc -ts recent | grep -E 'comm="httpd".*mode.html' | tail -n 1
```

```text
Enforcing
403
type=AVC msg=audit(...): avc: denied { read } for pid=2310 comm="httpd" name="mode.html" scontext=system_u:system_r:httpd_t:s0 tcontext=unconfined_u:object_r:user_tmp_t:s0 tclass=file permissive=0
```

Kode `403` dan target `user_tmp_t` menunjukkan penolakan karena label, bukan karena izin Unix.

## Langkah 4: Ubah ke permissive dan ubah konfigurasi

Ubah mode runtime, lalu ubah pula nilai di `/etc/selinux/config` agar percobaan konfigurasi terekam:

```bash
sudo setenforce 0
getenforce
sudo vim /etc/selinux/config
sudo grep '^SELINUX' /etc/selinux/config
curl -s -o /dev/null -w "%{http_code}\n" http://localhost/mode.html
sudo ausearch -m avc -ts recent | grep -E 'comm="httpd".*mode.html' | tail -n 1
```

```text
Permissive
SELINUX=permissive
SELINUXTYPE=targeted
200
... avc: denied { read } ... name="mode.html" ... permissive=1
```

Di permissive, akses berhasil tetapi pelanggaran tetap tercatat. Jangan biarkan keadaan ini lebih lama dari yang dibutuhkan.

## Langkah 5: Kembalikan enforcing

Ubah kembali berkas konfigurasi dan mode runtime:

```bash
sudo vim /etc/selinux/config
sudo grep '^SELINUX' /etc/selinux/config
sudo setenforce 1
getenforce
curl -s -o /dev/null -w "%{http_code}\n" http://localhost/mode.html
```

```text
SELINUX=enforcing
SELINUXTYPE=targeted
Enforcing
403
```

Perubahan di konfigurasi baru berlaku penuh setelah reboot. `setenforce` hanya mengubah keadaan sekarang.

## Langkah 6: Reboot dan verifikasi persistensi

Boot ulang VM, masuk lagi, lalu periksa mode yang terbaca:

```bash
sudo systemctl reboot
```

Setelah VM menyala:

```bash
getenforce
sestatus | grep -E 'Current mode|Mode from config file'
sudo grep '^SELINUX' /etc/selinux/config
```

Hasil yang diharapkan: `Enforcing` pada ketiga pemeriksaan. Ini membuktikan konfigurasi persistente terbaca saat boot, bukan sekadar perubahan runtime.

## Kriteria verifikasi

- AVC pertama menunjukkan `scontext` `httpd_t` dan target `user_tmp_t`.
- Pada enforcing, permintaan menghasilkan `403`; pada permissive, `200` dan AVC tetap tercatat.
- `grep '^SELINUX'` menampilkan `permissive` setelah langkah 4 dan `enforcing` setelah langkah 5.
- `getenforce` kembali `Enforcing` setelah reboot.
- Tidak ada mode permissive yang ditinggalkan di akhir latihan.

## Pembersihan dan pemulihan

Hapus file uji dan kembalikan lingkungan:

```bash
getenforce
sudo rm -f /var/www/html/mode.html
rmdir /tmp/selinux-mode 2>/dev/null || true
curl -s -o /dev/null -w "%{http_code}\n" http://localhost/mode.html
```

Kode terakhir seharusnya `404`. Jika httpd baru dipasang untuk latihan ini, hentikan dengan `sudo systemctl disable --now httpd`. Bila ragu dengan hasil reboot, kembalikan VM dari snapshot.

Pelajaran terkait: [Mengubah Mode Enforcement SELinux](/system-administration/169-mengubah-mode-enforcement-selinux), [Mengontrol Context File SELinux](/system-administration/171-mengontrol-context-file-selinux), dan [Menyelidiki dan Menyelesaikan Masalah SELinux](/system-administration/175-menyelidiki-dan-menyelesaikan-masalah-selinux).
