# Guided Exercise: Kickstart

Latihan ini menyusun Kickstart untuk satu VM lab, memvalidasinya, dan menyajikannya lewat HTTP. Uji instalasi penuh dilakukan di [Lab: Menginstal RHEL](/system-administration/217-lab-menginstal-rhel).

## Tujuan dan persiapan

Setelah latihan ini Anda dapat menulis Kickstart untuk satu VM dan memvalidasi sintaksnya. Dasar direktif ada di [Mengotomasi Instalasi dengan Kickstart](/system-administration/213-mengotomasi-instalasi-dengan-kickstart).

Siapkan VM RHEL 9 dengan `sudo`, VM target berdisk kosong, snapshot, dan jaringan ke HTTP server Anda. Contoh memakai host `192.0.2.1`; jika memakai NAT libvirt `192.168.122.0/24`, sesuaikan alamatnya.

```bash
sudo dnf install pykickstart httpd openssl
ip -br addr
```

## Langkah 1: Buat hash password

Jalankan sekali untuk user `labadmin`, ketik password lab, lalu salin hash yang diawali `$6$`:

```bash
openssl passwd -6
```

## Langkah 2: Tulis file Kickstart

Buat `~/ks/kslab01.ks` dengan isi berikut. Ganti `<HASH_USER>` dengan hash dari langkah sebelumnya.

```text
#version=RHEL9
text
lang en_US.UTF-8
keyboard us
timezone Asia/Jakarta --utc
rootpw --lock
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

> [!CAUTION]
> `clearpart --all --initlabel` menghapus seluruh partisi disk `vda` tanpa konfirmasi. Jalankan hanya pada VM lab yang sudah di-snapshot dan sudah dipastikan disk targetnya lewat `lsblk`.

## Langkah 3: Validasi sintaks

```bash
ksvalidator -v RHEL9 ~/ks/kslab01.ks
echo "exit:$?"
```

Uji negatif untuk memastikan validator melaporkan baris dan opsi yang salah:

```bash
cp ~/ks/kslab01.ks /tmp/rusak.ks
sed -i 's/^selinux --enforcing$/selinux --salah/' /tmp/rusak.ks
ksvalidator -v RHEL9 /tmp/rusak.ks
echo "exit:$?"
rm /tmp/rusak.ks
```

Validator harus keluar dengan kode bukan nol dan menyebut baris yang salah.

## Langkah 4: Sajikan lewat HTTP

```bash
sudo cp ~/ks/kslab01.ks /var/www/html/kslab01.ks
sudo chmod 644 /var/www/html/kslab01.ks
sudo restorecon -v /var/www/html/kslab01.ks
sudo firewall-cmd --permanent --add-service=http
sudo firewall-cmd --reload
sudo systemctl enable --now httpd
curl -s -o /dev/null -w '%{http_code}\n' http://localhost/kslab01.ks
```

Kode `200` berarti tersaji; `403` menandakan izin atau label SELinux, `404` path salah.

## Kriteria verifikasi

- `ksvalidator -v RHEL9` pada file final menghasilkan exit 0.
- Uji negatif menghasilkan exit bukan nol dengan pesan baris dan opsi salah.
- `curl` mengembalikan kode `200` untuk file Kickstart.
- File hanya memuat hash password, bukan password plaintext.
- Rencana uji instalasi ditulis sebelum VM target dijalankan.

## Pembersihan dan pemulihan

Setelah uji instalasi selesai, hapus file Kickstart dan matikan `httpd` bila hanya dipakai untuk latihan:

```bash
sudo rm -f /var/www/html/kslab01.ks
sudo systemctl disable --now httpd
sudo firewall-cmd --permanent --remove-service=http
sudo firewall-cmd --reload
```

Pelajaran terkait: [Mengotomasi Instalasi dengan Kickstart](/system-administration/213-mengotomasi-instalasi-dengan-kickstart), [Lab: Menginstal RHEL](/system-administration/217-lab-menginstal-rhel), dan [Guided Exercise: Instalasi RHEL](/system-administration/212-guided-exercise-instalasi-rhel).
