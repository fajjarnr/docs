# Guided Exercise: Kickstart

Latihan ini menyusun Kickstart untuk satu VM lab, memvalidasi sintaksnya, lalu menyajikannya lewat HTTP. Alih-alih menulis dari nol, Anda berangkat dari `/root/anaconda-ks.cfg`, berkas yang dihasilkan instalasi sebelumnya. Uji instalasi penuh dilakukan di [Lab: Menginstal RHEL](/system-administration/217-lab-menginstal-rhel).

## Tujuan dan persiapan

Setelah latihan ini Anda dapat menulis Kickstart untuk satu VM dan memvalidasi sintaksnya. Dasar direktif ada di [Mengotomasi Instalasi dengan Kickstart](/system-administration/213-mengotomasi-instalasi-dengan-kickstart).

Siapkan VM RHEL 9 dengan `sudo`, VM target berdisk kosong, snapshot, dan jaringan ke HTTP server Anda. Contoh memakai host `192.0.2.1`; jika memakai NAT libvirt `192.168.122.0/24`, sesuaikan alamatnya.

```bash
sudo dnf install pykickstart httpd openssl
ip -br addr
```

## Langkah 1: Salin berkas hasil instalasi

Masuk ke server latihan sebagai `student`, lalu salin berkas Kickstart dari instalasi sebelumnya dengan hak istimewa:

```bash
sudo cat /root/anaconda-ks.cfg > ~/kickstart.cfg
```

Bila Anda membangun berkas dari awal, buat hash SHA-512 untuk user `labadmin` dengan `openssl passwd -6`, lalu gunakan `--iscrypted` pada direktif `user`. Jangan pernah menaruh kata sandi plaintext di berkas.

## Langkah 2: Ubah direktif

Sunting `~/kickstart.cfg` sehingga memuat perubahan berikut:

1. Beri tanda komentar pada `reboot` menjadi `#reboot` agar instalasi tidak langsung reboot saat diuji.
2. Arahkan repo ke server konten:

```text
repo --name="BaseOS" --baseurl="http://content.example.com/rhel9.3/x86_64/dvd/BaseOS/"
repo --name="Appstream" --baseurl="http://content.example.com/rhel9.3/x86_64/dvd/AppStream/"
```
5. Tetapkan kata sandi root dengan `rootpw --plaintext redhat` pada berkas latihan. Untuk sistem nyata, pakai hash seperti di Langkah 1.
3. Ubah `url` ke sumber instalasi `http://content.example.com/rhel9.3/x86_64/dvd/`.
4. Beri tanda komentar pada direktif `network`, misalnya `#network  --bootproto=dhcp --device=link --activate`.
5. Tetapkan kata sandi root dengan `rootpw --plaintext redhat` pada berkas latihan. Untuk sistem nyata, pakai hash seperti di Langkah 1.
6. Atur identitas dengan `authselect select sssd`.
7. Sesuaikan layanan:

```text
services --disabled="kdump,rhsmcertd" --enabled="sshd,rngd,chronyd"
```

8. Beri tanda komentar pada direktif `part`, pertahankan `ignoredisk --only-use=vda`, lalu tambahkan `autopart`.
9. Kosongkan isi antara `%post` dan `%end`, lalu isi dengan:

```text
%post --erroronfail
echo "Kickstarted on $(date)" >> /etc/issue
%end
```

10. Sederhanakan `%packages` menjadi:

```text
%packages
@core
chrony
dracut-config-generic
dracut-norescue
firewalld
grub2
kernel
rsync
tar
httpd
-plymouth
%end
```

11. Simpan berkas.

Perhatikan bahwa `autopart` membuat partisi root, swap, dan boot otomatis, sedangkan `ignoredisk --only-use=vda` menjaga installer agar tidak menyentuh disk lain.

> [!CAUTION]
> Direktif `clearpart` dan `part` dapat menghapus seluruh partisi disk target tanpa konfirmasi. Jalankan Kickstart hanya pada VM lab yang sudah di-snapshot dan periksa nama disk dengan `lsblk` sebelum memulai instalasi.

## Langkah 3: Validasi sintaks

```bash
ksvalidator kickstart.cfg
echo "exit:$?"
```

Ketika berkas lolos pemeriksaan, `ksvalidator` tidak mencetak apa pun dan kode keluar bernilai 0. Untuk membuktikan validator sungguh mendeteksi kesalahan, buat salinan berkas yang dimodifikasi dan lihat apakah baris serta opsi yang salah dilaporkan:

```bash
cp kickstart.cfg /tmp/rusak.cfg
sed -i 's/^selinux --enforcing$/selinux --salah/' /tmp/rusak.cfg
ksvalidator /tmp/rusak.cfg
echo "exit:$?"
rm /tmp/rusak.cfg
```

Ingat bahwa validator tidak memeriksa isi `%post`, keberadaan paket, atau URL repo.

## Langkah 4: Sajikan lewat HTTP

Salin berkas ke direktori yang disajikan web server, lalu izinkan HTTP:

```bash
sudo mkdir -p /var/www/html/ks-config
sudo cp ~/kickstart.cfg /var/www/html/ks-config/
sudo chmod 644 /var/www/html/ks-config/kickstart.cfg
sudo restorecon -v /var/www/html/ks-config/kickstart.cfg
sudo firewall-cmd --permanent --add-service=http
sudo firewall-cmd --reload
sudo systemctl enable --now httpd
curl -s -o /dev/null -w '%{http_code}\n' http://localhost/ks-config/kickstart.cfg
```

Kode `200` berarti berkas tersaji; `403` menandakan izin atau label SELinux, `404` menandakan path salah. Kembali ke `workstation` setelah pemeriksaan selesai.

## Kriteria verifikasi

- `ksvalidator` pada berkas final menghasilkan kode keluar 0.
- Uji negatif menghasilkan kode keluar bukan nol dengan pesan baris dan opsi salah.
- `curl` mengembalikan kode `200` untuk berkas Kickstart.
- Berkas hanya memuat hash password, bukan password plaintext, kecuali pada latihan tertutup yang memang memakai `rootpw --plaintext redhat`.
- Rencana uji instalasi ditulis sebelum VM target dijalankan.

## Pembersihan dan pemulihan

Setelah uji instalasi selesai, hapus berkas Kickstart dan matikan `httpd` bila hanya dipakai untuk latihan:

```bash
sudo rm -f /var/www/html/ks-config/kickstart.cfg
sudo systemctl disable --now httpd
sudo firewall-cmd --permanent --remove-service=http
sudo firewall-cmd --reload
```

Berkas Kickstart sudah dihapus dan `httpd` sudah dimatikan pada langkah di atas; tidak ada pembersihan lain yang diperlukan.

Pelajaran terkait: [Mengotomasi Instalasi dengan Kickstart](/system-administration/213-mengotomasi-instalasi-dengan-kickstart), [Lab: Menginstal RHEL](/system-administration/217-lab-menginstal-rhel), dan [Guided Exercise: Instalasi RHEL](/system-administration/212-guided-exercise-instalasi-rhel).
