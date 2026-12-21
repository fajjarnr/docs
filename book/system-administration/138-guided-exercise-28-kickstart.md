# Guided Exercise 28: Menyusun Kickstart

Latihan ini menyusun Kickstart untuk VM lab, memvalidasinya, menyajikannya lewat HTTP, dan merencanakan uji instalasi.

## Tujuan dan persiapan

Setelah latihan ini Anda bisa menulis Kickstart untuk satu VM, menjelaskan tiap bagiannya, dan merencanakan pengujian yang aman. Dasar Kickstart dan registrasi dijelaskan di [Registrasi Pasca-Instal dan Kickstart](/system-administration/136-registrasi-pasca-instal-dan-kickstart), sedangkan validasi lanjutan ada di [Kickstart Lanjutan dan Validasi](/system-administration/137-kickstart-lanjutan-dan-validasi). Siapkan VM RHEL 9 dengan `sudo`, VM target berdisk kosong, snapshot VM target, dan jaringan yang memungkinkan VM target menghubungi HTTP server Anda. Jika memakai NAT default libvirt (`192.168.122.0/24`), sesuaikan alamat contoh `192.0.2.0/24` di latihan dengan subnet tersebut.

```bash
sudo dnf install pykickstart httpd openssl
hostnamectl --static
ip -br addr
lsblk -d -o NAME,SIZE,TYPE
```

Catat alamat IP host, nama disk target di VM target (misalnya `vda`), serta ketersediaan ISO dan repositori lab.

## Langkah pengerjaan

### Langkah 1: Tentukan nilai

Gunakan nilai seragam: hostname `kslab01.lab.example.com`, user `labadmin` di grup `wheel`, zona waktu `Asia/Jakarta`, disk target `vda`, dan partisi LVM dengan `/boot` 1 GiB, `/` 8 GiB, swap 1 GiB, sisanya ruang bebas. Jangan menyalin ukuran ini ke server nyata.

### Langkah 2: Buat hash password

Jalankan dua kali, satu untuk root dan satu untuk `labadmin`. Ketik password lab, lalu salin hash yang diawali `$6$`:

```bash
openssl passwd -6
```

### Langkah 3: Tulis file Kickstart

```bash
mkdir -p ~/ks
vim ~/ks/kslab01.ks
```

Ganti `<HASH_ROOT>` dan `<HASH_USER>` dengan hash dari langkah sebelumnya:

```text
#version=RHEL9
text
lang en_US.UTF-8
keyboard us
timezone Asia/Jakarta --utc
rootpw --iscrypted <HASH_ROOT>
user --name=labadmin --groups=wheel --iscrypted --password=<HASH_USER>
network --bootproto=dhcp --device=link --activate --hostname=kslab01.lab.example.com
firewall --enabled --service=ssh
selinux --enforcing
clearpart --all --initlabel --drives=vda
part /boot --fstype=xfs --size=1024 --ondisk=vda
part pv.01 --size=1 --grow --ondisk=vda
volgroup vg00 pv.01
logvol / --vgname=vg00 --name=root --size=8192 --fstype=xfs
logvol swap --vgname=vg00 --name=swap --size=1024
services --enabled=chronyd
%packages --ignoremissing
@^minimal-environment
vim-enhanced
%end
%post --log=/root/ks-post.log --erroronfail
echo "Dipasang $(date -Is) oleh Kickstart" > /etc/install-info
%end
```

`clearpart --all` menghapus seluruh disk `vda`. Pastikan itu disk VM target, bukan disk host atau disk data.

> [!CAUTION]
> `clearpart --all --initlabel` menghapus seluruh partisi dan label disk `vda` tanpa konfirmasi. Jalankan hanya pada VM lab yang sudah di-snapshot dan sudah dipastikan disk targetnya lewat `lsblk`.

### Langkah 4: Validasi sintaks

```bash
ksvalidator -v RHEL9 ~/ks/kslab01.ks
echo "exit:$?"
```

Contoh output (nilai dapat berbeda):

```text
$ ksvalidator -v RHEL9 ~/ks/kslab01.ks
$ echo "exit:$?"
exit:0
$ curl -s -o /dev/null -w '%{http_code}\n' http://localhost/kslab01.ks
200
```

Hasil yang diharapkan adalah exit 0 tanpa pesan. Uji negatif menunjukkan cara pelaporan error:

```bash
cp ~/ks/kslab01.ks /tmp/rusak.ks
sed -i 's/^selinux --enforcing$/selinux --salah/' /tmp/rusak.ks
ksvalidator -v RHEL9 /tmp/rusak.ks
echo "exit:$?"
rm /tmp/rusak.ks
```

Uji negatif harus menghasilkan exit bukan nol dengan pesan yang menyebut baris dan opsi `--salah`. Jika file asli juga gagal, baca pesannya dan perbaiki baris yang disebut.

### Langkah 5: Sajikan lewat HTTP

```bash
sudo cp ~/ks/kslab01.ks /var/www/html/kslab01.ks
sudo chmod 644 /var/www/html/kslab01.ks
sudo restorecon -v /var/www/html/kslab01.ks
sudo firewall-cmd --permanent --add-service=http
sudo firewall-cmd --reload
sudo systemctl enable --now httpd
curl -s -o /dev/null -w '%{http_code}\n' http://localhost/kslab01.ks
```

Kode `200` berarti file tersaji. Uji juga lewat alamat IP host yang akan dipakai VM target. `403` menandakan izin atau label SELinux; `404` menandakan path salah.

### Langkah 6: Rencanakan uji instalasi

Belum perlu instalasi. Tulis rencana singkat: snapshot VM target, ISO terpasang, baris boot ditambah `inst.ks=http://192.0.2.1/kslab01.ks ip=dhcp`, hal yang diamati di konsol, dan pemeriksaan setelah boot (`hostnamectl`, `id labadmin`, `getenforce`, `firewall-cmd --list-services`, `/etc/install-info`, `/root/ks-post.log`, `/root/original-ks.cfg`). Rencana ini dijalankan di Lab 28.

## Titik pemeriksaan

- [ ] `ksvalidator -v RHEL9` pada file final menghasilkan exit 0.
- [ ] Uji negatif menampilkan error dan exit bukan nol.
- [ ] `curl` mengembalikan kode 200 untuk file Kickstart.
- [ ] Tidak ada password plaintext di file; hanya hash.
- [ ] Disk target dan ukuran partisi sudah dicocokkan dengan VM.
- [ ] Rencana uji instalasi ditulis sebelum menyentuh VM target.

## Troubleshooting

Jika `ksvalidator` tidak ditemukan, pasang `pykickstart` dari repo AppStream. Jika VM target tidak bisa mengambil URL, pastikan firewall host membuka `http`, host dan VM satu jaringan, dan tambahkan `ip=dhcp` di baris boot. Jangan menguji Kickstart berisi `clearpart --all` pada mesin selain VM lab yang sudah di-snapshot.

Pelajaran terkait: [Registrasi Pasca-Instal dan Kickstart](/system-administration/136-registrasi-pasca-instal-dan-kickstart), [Kickstart Lanjutan dan Validasi](/system-administration/137-kickstart-lanjutan-dan-validasi), dan [Lab 28: Instalasi Otomatis dengan Kickstart](/system-administration/139-lab-28-instalasi-otomatis).
