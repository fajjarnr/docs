# Lab: Menginstal RHEL

## Skenario

Anda diminta memasang satu VM RHEL 9 tanpa menjawab pertanyaan installer. Sistem harus bernama `node28.lab.example.com`, memiliki user `labadmin` di grup `wheel`, memakai SELinux enforcing, firewall yang hanya membuka SSH, LVM sederhana, paket `vim-enhanced`, dan catatan pasca-instal di `/etc/install-info`. Instalasi dijalankan dari ISO dengan parameter `inst.ks=`, dan hasilnya harus dilaporkan dengan bukti yang dapat diperiksa.

Di lingkungan kelas, perintah `lab start installing-review` menyiapkan resource. Referensi laboratorium memakai `serverb` dan menyajikan berkas di `http://serverb.lab.example.com/ks-config/kickstart.cfg`; sesuaikan dengan host lab Anda.

## Tujuan

- Menyusun Kickstart dari berkas `/root/anaconda-ks.cfg` dan memodifikasinya sesuai kebutuhan.
- Menyajikan berkas agar dapat diambil installer lewat HTTP.
- Menjalankan instalasi otomatis hingga sistem reboot ke prompt login.
- Memverifikasi hostname, user, sudo, SELinux, firewall, paket, dan skrip `%post`.
- Mengumpulkan bukti dan menulis laporan singkat.

## Persiapan

Siapkan VM lab baru dengan disk kosong minimal 15 GiB, ISO RHEL 9, akses konsol VM, dan snapshot sebelum instalasi. Siapkan server HTTP untuk Kickstart, misalnya host lab di `192.0.2.1`. Pastikan `httpd` menyajikan berkas dan firewall host membuka HTTP.

> [!CAUTION]
> `clearpart --all`, `part`, dan `ignoredisk` dapat menghapus data pada disk target. Batasi `clearpart` dengan `--drives=` sesuai disk VM, periksa `lsblk` di konsol installer, dan jangan menjalankan Kickstart ini di mesin produksi atau disk berisi data.

## Langkah 1: Susun dan validasi Kickstart

Salin berkas hasil instalasi sebelumnya agar dapat disunting oleh user biasa:

```bash
sudo cat /root/anaconda-ks.cfg > ~/ks/ks28.cfg
```

Ubah berkas sehingga memuat pengaturan berikut:

- Beri tanda komentar pada `reboot`.
- Arahkan `repo` BaseOS dan AppStream ke mirror yang dipakai laboratorium. Bila hanya tersedia DVD, nyatakan bahwa paket berasal dari media instalasi.
- Sesuaikan `url` dengan lokasi media instalasi jaringan.
- Beri tanda komentar pada direktif `network` bila alamat akan diatur lewat parameter boot.
- Gunakan hash dari `openssl passwd -6` untuk user `labadmin`, dan `rootpw --lock` agar root tidak login langsung.
- Atur `authselect select sssd` dan `services --disabled="kdump,rhsmcertd" --enabled="sshd,rngd,chronyd"`.
- Comment out direktif `part`, pertahankan `ignoredisk --only-use=vda`, lalu tambahkan `autopart`.
- Isi `%post --erroronfail` dengan perintah yang menulis catatan ke `/etc/issue` atau `/etc/install-info`.
- Pada `%packages`, sertakan `@core`, paket pendukung seperti `chrony`, `dracut-config-generic`, `dracut-norescue`, `firewalld`, `grub2`, `httpd`, `kernel`, `rsync`, `tar`, `vim-enhanced`, dan `-plymouth`.

Untuk laboratorium ini, gunakan langkah `%post` berikut:

```text
%post --erroronfail
echo "Kickstarted on $(date)" >> /etc/issue
%end
```

Validasi hasilnya:

```bash
sudo dnf install -y pykickstart
ksvalidator -v RHEL9 ~/ks/ks28.cfg
echo "exit:$?"
```

`ksvalidator` hanya memeriksa sintaks dan opsi yang tidak dipakai lagi. Ia tidak memeriksa URL, paket, grup, atau isi skrip, jadi tetap siapkan rencana jika instalasi berhenti di tengah.

## Langkah 2: Sajikan berkas lewat HTTP

```bash
sudo mkdir -p /var/www/html/ks-config
sudo cp ~/ks/ks28.cfg /var/www/html/ks-config/kickstart.cfg
sudo chmod 644 /var/www/html/ks-config/kickstart.cfg
sudo restorecon -v /var/www/html/ks-config/kickstart.cfg
sudo systemctl enable --now httpd
sudo firewall-cmd --permanent --add-service=http
sudo firewall-cmd --reload
curl -s -o /dev/null -w '%{http_code}\n' http://192.0.2.1/ks-config/kickstart.cfg
```

Kode `200` berarti VM target dapat mengambil berkas. `403` menunjukkan masalah izin atau label SELinux, sedangkan `404` menunjukkan jalur yang salah.

## Langkah 3: Jalankan instalasi otomatis

Boot VM dari ISO. Pada menu boot, sunting baris kernel dan tambahkan `inst.ks=http://192.0.2.1/ks-config/kickstart.cfg ip=dhcp`. Amati konsol sampai instalasi selesai dan sistem reboot. Catat setiap pesan error beserta bagian mana yang gagal.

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

Simpan output verifikasi ke `/home/labadmin/bukti-28.txt` dan tulis laporan singkat berisi ringkasan, kendala, penyebab, perbaikan, dan hasil. Di lingkungan kelas, jalankan `lab grade installing-review` untuk menilai hasil, perbaiki kegagalan yang dilaporkan, lalu ulangi sampai berhasil.

## Kriteria verifikasi

- Instalasi berjalan otomatis dan mencapai prompt login.
- Kickstart final tervalidasi dengan `ksvalidator` dan disimpan bersama laporan.
- Hostname, user, sudo, SELinux, firewall, dan paket sesuai daftar.
- Log `%post` dan Anaconda terbaca tanpa error yang belum dijelaskan.
- Laporan menyebut penyebab dan perbaikan minimal satu masalah nyata bila ada.

## Pembersihan dan pemulihan

Setelah bukti lengkap, matikan VM target. Hapus Kickstart dari web root host dan nonaktifkan `httpd` bila hanya dipakai untuk lab ini:

```bash
sudo rm -f /var/www/html/ks-config/kickstart.cfg
sudo systemctl disable --now httpd
sudo firewall-cmd --permanent --remove-service=http
sudo firewall-cmd --reload
```

Jika ingin mengulang, kembalikan VM ke snapshot sebelum instalasi. Akhiri dengan `lab finish installing-review` dari direktori rumah `student` di `workstation`.

Pelajaran terkait: [Mengotomasi Instalasi dengan Kickstart](/system-administration/213-mengotomasi-instalasi-dengan-kickstart), [Guided Exercise: Kickstart](/system-administration/214-guided-exercise-kickstart), dan [Menginstal dan Mengonfigurasi Virtual Machine](/system-administration/215-menginstal-dan-mengonfigurasi-virtual-machine).
