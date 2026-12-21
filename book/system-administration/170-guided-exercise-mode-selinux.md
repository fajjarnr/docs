# Guided Exercise: Mode SELinux

Latihan ini memperlihatkan perbedaan enforcing dan permissive. Anda akan menyajikan file berlabel salah melalui httpd, membuktikan penolakan di enforcing, mengubah sementara ke permissive, lalu kembali ke enforcing. Kerjakan di VM lab RHEL 9 dengan snapshot.

## Tujuan dan persiapan

Gunakan `getenforce`, `sestatus`, `setenforce`, `ausearch`, dan `curl`. Siapkan httpd tanpa menonaktifkan SELinux:

```bash
getenforce
sudo sestatus | grep -E 'Current mode|Mode from config file'
rpm -q httpd >/dev/null || sudo dnf install -y httpd
sudo systemctl enable --now httpd
```

## Langkah 1: Siapkan file uji berlabel salah

Buat file di `/tmp`, pindahkan ke direktori konten httpd, lalu periksa labelnya:

```bash
mkdir -p /tmp/selinux-mode
echo "uji mode" > /tmp/selinux-mode/mode.html
ls -Z /tmp/selinux-mode/mode.html
sudo mv /tmp/selinux-mode/mode.html /var/www/html/mode.html
ls -Z /var/www/html/mode.html
```

Contoh output (nilai dapat berbeda):

```text
unconfined_u:object_r:user_tmp_t:s0 /var/www/html/mode.html
```

Perpindahan mempertahankan label `user_tmp_t`, sementara httpd membutuhkan `httpd_sys_content_t` untuk membaca konten.

## Langkah 2: Buktikan penolakan di enforcing

Pastikan enforcing, lalu uji akses dan baca penolakannya:

```bash
getenforce
curl -s -o /dev/null -w "%{http_code}\n" http://localhost/mode.html
sudo ausearch -m avc -ts recent | grep -E 'comm="httpd".*mode.html' | tail -n 1
```

Contoh output (nilai dapat berbeda):

```text
Enforcing
403
type=AVC msg=audit(...): avc: denied { read } for pid=2310 comm="httpd" name="mode.html" scontext=system_u:system_r:httpd_t:s0 tcontext=unconfined_u:object_r:user_tmp_t:s0 tclass=file permissive=0
```

Kode `403` dan target `user_tmp_t` menunjukkan penolakan label, bukan izin Unix.

## Langkah 3: Ubah sementara ke permissive

Ubah mode, uji ulang, lalu amati AVC:

```bash
sudo setenforce 0
getenforce
curl -s -o /dev/null -w "%{http_code}\n" http://localhost/mode.html
sudo ausearch -m avc -ts recent | grep -E 'comm="httpd".*mode.html' | tail -n 1
```

Contoh output (nilai dapat berbeda):

```text
Permissive
200
... avc: denied { read } ... name="mode.html" ... permissive=1
```

Di mode permissive, akses berhasil tetapi pelanggaran tetap tercatat; jangan biarkan kondisi ini.

## Langkah 4: Kembalikan enforcing

Segera kembali ke enforcing dan buktikan penolakan muncul lagi:

```bash
sudo setenforce 1
getenforce
curl -s -o /dev/null -w "%{http_code}\n" http://localhost/mode.html
```

Hasil yang diharapkan: `Enforcing` dan `403`.

## Kriteria verifikasi

- AVC pertama menunjukkan `scontext` `httpd_t` dan target `user_tmp_t`.
- Pada mode enforcing, permintaan menghasilkan `403`.
- Pada mode permissive, permintaan menghasilkan `200` dan AVC tetap tercatat.
- `getenforce` kembali `Enforcing` setelah langkah 4.

## Pembersihan dan pemulihan

Pastikan tidak ada proses permissive yang tertinggal, lalu hapus file uji:

```bash
getenforce
sudo rm -f /var/www/html/mode.html
rmdir /tmp/selinux-mode 2>/dev/null || true
curl -s -o /dev/null -w "%{http_code}\n" http://localhost/mode.html
```

Kode terakhir seharusnya `404`. Jika httpd baru dipasang untuk latihan ini, hentikan dengan `sudo systemctl disable --now httpd`. Konfigurasi SELinux tidak berubah; jika ragu, kembalikan VM dari snapshot.

Pelajaran terkait: [Mengubah Mode Enforcement SELinux](/system-administration/169-mengubah-mode-enforcement-selinux), [Mengontrol Context File SELinux](/system-administration/171-mengontrol-context-file-selinux), dan [Menyelidiki dan Menyelesaikan Masalah SELinux](/system-administration/175-menyelidiki-dan-menyelesaikan-masalah-selinux).
