# Mengotomasi Instalasi dengan Kickstart

Kickstart adalah file teks yang menjawab pertanyaan Anaconda secara otomatis. Dengan satu file yang tervalidasi, instalasi server identik dapat diulang tanpa interaksi manual. Pelajaran ini membahas direktif utama, penyajian file, validasi, log, dan penanganan rahasia.

## Struktur file Kickstart

File dimulai dengan `#version=RHEL9` agar parser memakai aturan RHEL 9, lalu direktif perintah, dan bagian khusus yang dibuka dengan `%` serta ditutup `%end`. Bagian penting:

- `%packages`: daftar paket, grup `@`, environment `@^`, dan paket yang dikecualikan dengan awalan `-`.
- `%post`: skrip yang berjalan di sistem baru setelah paket terpasang, sebelum reboot pertama.
- `%pre`: skrip sebelum partisi dibuat, jarang dipakai.

Contoh kerangka untuk VM lab:

```text
#version=RHEL9
text
lang en_US.UTF-8
keyboard us
timezone Asia/Jakarta --utc
rootpw --lock
user --name=labadmin --groups=wheel --iscrypted --password=<HASH_USER>
network --bootproto=dhcp --device=link --activate --hostname=node28.lab.example.com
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

`clearpart --all --initlabel` menghapus seluruh partisi pada disk yang dipilih. Batasi dengan `--drives=vda` dan `--ondisk=vda` agar installer tidak menyentuh disk lain. Pada UEFI tambahkan `part /boot/efi --fstype=efi --size=600 --ondisk=vda`. `--size` adalah ukuran minimum dan `--grow` memakai sisa ruang.

> [!CAUTION]
> `clearpart --all --initlabel` menghapus semua partisi dan label disk target tanpa konfirmasi. Pastikan nama disk sesuai VM lab dan sudah di-snapshot. Jangan menjalankan file ini di server berisi data.

## Repositori dan `%post`

Jika instalasi mengambil paket dari jaringan, tambahkan repo yang dapat dijangkau installer:

```text
repo --name="BaseOS" --baseurl=http://mirror.lab.example.com/rhel9/BaseOS/
repo --name="AppStream" --baseurl=http://mirror.lab.example.com/rhel9/AppStream/
```

`%post` berjalan di chroot sistem baru. Gunakan `--log=/root/ks-post.log` dan `--erroronfail` agar kegagalan tercatat dan dilaporkan. Tambahkan `--nochroot` hanya bila skrip perlu menjalankan perintah di lingkungan installer. Jangan menaruh kredensial atau kunci privat di `%post`, karena isinya tersimpan di sistem hasil instalasi.

## Menyajikan Kickstart dan memulai instalasi

Anaconda mengambil file lewat parameter boot `inst.ks=`. Cara paling sederhana adalah menyajikannya lewat HTTP di host lab:

```bash
sudo mkdir -p /var/www/html/ks
sudo cp ~/ks/node28.ks /var/www/html/ks/node28.ks
sudo chmod 644 /var/www/html/ks/node28.ks
sudo restorecon -v /var/www/html/ks/node28.ks
sudo firewall-cmd --permanent --add-service=http
sudo firewall-cmd --reload
sudo systemctl enable --now httpd
curl -sI http://192.0.2.1/ks/node28.ks
```

Pada menu boot ISO, sunting baris kernel dan tambahkan `inst.ks=http://192.0.2.1/ks/node28.ks ip=dhcp`. Alternatif tanpa jaringan adalah `inst.ks=hd:LABEL=RHEL-9-0-0-BaseOS-x86_64:/ks.cfg`. Jika file gagal diambil, instalasi berhenti dengan pesan di konsol; periksa URL, firewall, label SELinux, dan konektivitas VM.

## Validasi dan pembacaan log

Pasang `pykickstart` lalu validasi sintaks:

```bash
sudo dnf install pykickstart
ksvalidator -v RHEL9 ~/ks/node28.ks
echo "exit:$?"
```

Contoh output (nilai dapat berbeda):

```text
$ ksvalidator -v RHEL9 ~/ks/node28.ks
$ echo "exit:$?"
exit:0
$ ksvalidator -v RHEL9 /tmp/rusak.ks
The following problem occurred on line 8 of the kickstart file:
Unknown command: salah
```

`ksvalidator` hanya memeriksa sintaks dan opsi yang tidak lagi dipakai; ia tidak memvalidasi isi `%pre`, `%post`, `%packages`, URL repo, atau hash password. Uji file di VM sebelum dipakai luas. Setelah instalasi, periksa `/root/original-ks.cfg` (file yang dipakai), `/root/anaconda-ks.cfg` (ringkasan hasil), `/var/log/anaconda/` (log installer), dan `/root/ks-post.log`.

## Keamanan dan rahasia

Jangan memakai `--plaintext`. Buat hash SHA-512 dengan `openssl passwd -6`, lalu tempel setelah `--iscrypted`. Jika root tidak perlu login langsung, gunakan `rootpw --lock` dan andalkan user di grup `wheel`. File Kickstart di web root dapat diunduh siapa pun di jaringan dan memuat hash password, jadi batasi akses, hapus file setelah instalasi, dan jangan menaruh token atau kunci privat di dalamnya.

> [!WARNING]
> File Kickstart di web root dapat diunduh siapa pun di jaringan. Batasi akses HTTP, hapus file setelah instalasi selesai, dan jangan pernah menaruh kredensial atau kunci privat di dalamnya.

## Checklist

- [ ] `#version=RHEL9` dan semua bagian `%` ditutup dengan `%end`.
- [ ] `ksvalidator -v RHEL9` lulus tanpa error.
- [ ] `clearpart` dibatasi ke disk VM target dengan `--drives=`.
- [ ] `%post` memakai `--log` dan `--erroronfail`.
- [ ] File disajikan lewat HTTP dan dapat diambil dengan `curl`.
- [ ] Tidak ada password plaintext atau rahasia di file.

Pelajaran terkait: [Menginstal Red Hat Enterprise Linux](/system-administration/211-menginstal-red-hat-enterprise-linux), [Guided Exercise: Kickstart](/system-administration/214-guided-exercise-kickstart), dan [Lab: Menginstal RHEL](/system-administration/217-lab-menginstal-rhel).
