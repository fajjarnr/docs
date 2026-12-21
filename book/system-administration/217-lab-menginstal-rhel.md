# Lab: Menginstal RHEL

## Skenario

Anda diminta memasang satu VM RHEL 9 tanpa menjawab pertanyaan installer. Sistem harus bernama `node28.lab.example.com`, memiliki user `labadmin` di grup `wheel`, memakai SELinux enforcing, firewall yang hanya membuka SSH, LVM sederhana, paket `vim-enhanced`, dan catatan pasca-instal di `/etc/install-info`. Instalasi dijalankan dari ISO dengan parameter `inst.ks=`.

## Tujuan

- Instalasi selesai otomatis setelah baris boot ditambahkan, lalu sistem reboot ke login.
- `hostnamectl --static` menunjukkan `node28.lab.example.com`.
- `id labadmin` menunjukkan grup `wheel` dan user dapat memakai `sudo`.
- `getenforce` bernilai `Enforcing`; `firewall-cmd --list-services` hanya berisi `ssh`.
- `rpm -q vim-enhanced` menunjukkan paket terpasang.
- `/etc/install-info` dan `/root/ks-post.log` ada tanpa error.
- `/root/original-ks.cfg` dan `/root/anaconda-ks.cfg` tersedia sebagai bukti.

## Persiapan

Siapkan VM lab baru dengan disk kosong minimal 15 GiB, ISO RHEL 9, akses konsol VM, dan snapshot sebelum instalasi. Siapkan server HTTP untuk Kickstart, misalnya host lab di `192.0.2.1` seperti pada [Guided Exercise: Kickstart](/system-administration/214-guided-exercise-kickstart). Pastikan `httpd` menyajikan file dan firewall host membuka HTTP.

> [!CAUTION]
> `clearpart --all`, `part`, dan `ignoredisk` dapat menghapus data pada disk target. Batasi `clearpart` dengan `--drives=` sesuai disk VM, periksa `lsblk` di konsol installer, dan jangan menjalankan Kickstart ini di mesin produksi atau disk berisi data.

## Langkah 1: Tulis dan validasi Kickstart

Tulis `~/ks/ks28.cfg` untuk kebutuhan di atas. Gunakan hash dari `openssl passwd -6` untuk user `labadmin` dan `rootpw --lock` untuk root. Sertakan `repo --name=... --baseurl=...` yang menunjuk mirror lab bila tersedia; jika hanya ada DVD, dokumentasikan bahwa paket berasal dari media instalasi.

```bash
ksvalidator -v RHEL9 ~/ks/ks28.cfg
echo "exit:$?"
```

## Langkah 2: Sajikan file lewat HTTP

```bash
sudo cp ~/ks/ks28.cfg /var/www/html/ks28.cfg
sudo chmod 644 /var/www/html/ks28.cfg
sudo restorecon -v /var/www/html/ks28.cfg
curl -s -o /dev/null -w '%{http_code}\n' http://192.0.2.1/ks28.cfg
```

Kode `200` berarti VM target dapat mengambil file.

## Langkah 3: Jalankan instalasi otomatis

Boot VM dari ISO. Pada menu boot, sunting baris kernel dan tambahkan `inst.ks=http://192.0.2.1/ks28.cfg ip=dhcp`. Amati konsol sampai instalasi selesai dan sistem reboot. Catat setiap pesan error.

## Langkah 4: Verifikasi sistem

Login sebagai `labadmin` dan jalankan:

```bash
hostnamectl --static
id labadmin
getenforce
sudo firewall-cmd --list-services
rpm -q vim-enhanced
cat /etc/install-info
sudo tail -n 5 /root/ks-post.log
sudo ls -l /root/original-ks.cfg /root/anaconda-ks.cfg
sudo dnf repolist
```

Contoh output (nilai dapat berbeda):

```text
$ getenforce
Enforcing
$ rpm -q vim-enhanced
vim-enhanced-9.1.083-1.el9.x86_64
$ sudo firewall-cmd --list-services
ssh
```

## Langkah 5: Kumpulkan bukti

```bash
sudo tar -czf /root/evidence-28.tar.gz \
  /root/ks-post.log /root/original-ks.cfg /root/anaconda-ks.cfg \
  /var/log/anaconda /etc/install-info
sudo chown labadmin:labadmin /root/evidence-28.tar.gz
```

Simpan output verifikasi ke `/home/labadmin/bukti-28.txt` dan tulis laporan singkat berisi ringkasan, kendala, penyebab, perbaikan, dan hasil.

## Kriteria verifikasi

- Instalasi berjalan otomatis dan mencapai prompt login.
- Kickstart final tervalidasi dengan `ksvalidator` dan disimpan bersama laporan.
- Hostname, user, sudo, SELinux, firewall, dan paket sesuai daftar.
- Log `%post` dan Anaconda terbaca tanpa error yang belum dijelaskan.
- Laporan menyebut penyebab dan perbaikan minimal satu masalah nyata bila ada.

## Pembersihan dan pemulihan

Setelah bukti lengkap, matikan VM target. Hapus Kickstart dari web root host dan nonaktifkan `httpd` bila hanya dipakai untuk lab ini:

```bash
sudo rm -f /var/www/html/ks28.cfg
sudo systemctl disable --now httpd
sudo firewall-cmd --permanent --remove-service=http
sudo firewall-cmd --reload
```

Jika ingin mengulang, kembalikan VM ke snapshot sebelum instalasi.

Pelajaran terkait: [Mengotomasi Instalasi dengan Kickstart](/system-administration/213-mengotomasi-instalasi-dengan-kickstart), [Guided Exercise: Kickstart](/system-administration/214-guided-exercise-kickstart), dan [Menginstal dan Mengonfigurasi Virtual Machine](/system-administration/215-menginstal-dan-mengonfigurasi-virtual-machine).
