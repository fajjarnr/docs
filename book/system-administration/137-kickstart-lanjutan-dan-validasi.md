# Kickstart Lanjutan dan Validasi

Kickstart yang lolos parser belum tentu menghasilkan instalasi yang benar. Pelajaran ini membahas bagian file, validasi sintaks, penyajian lewat HTTP, pembacaan log, dan penanganan rahasia.

## Struktur file, repo, dan `%packages`

File Kickstart terdiri dari bagian perintah di awal, lalu bagian khusus yang dibuka dengan `%` dan ditutup `%end`. `%packages` memilih paket, `%post` berjalan setelah paket terpasang, dan `%pre` berjalan sebelum partisi dibuat. `#version=RHEL9` memilih parser versi RHEL 9.

```bash
#version=RHEL9
text
lang en_US.UTF-8
keyboard us
timezone Asia/Jakarta --utc
rootpw --iscrypted $6$...
user --name=ops --groups=wheel --iscrypted --password=$6$...
network --bootproto=dhcp --device=link --activate --hostname=web01.lab.example.com
firewall --enabled --service=ssh
selinux --enforcing
clearpart --all --initlabel --drives=sda
part /boot --fstype=xfs --size=1024 --ondisk=sda
part pv.01 --size=1 --grow --ondisk=sda
volgroup vg00 pv.01
logvol / --vgname=vg00 --name=root --size=10240 --fstype=xfs
logvol swap --vgname=vg00 --name=swap --size=2048
```

Batasi disk target dengan `--drives=sda` agar installer tidak menyentuh disk lain. Untuk UEFI tambahkan `part /boot/efi --fstype=efi --size=600 --ondisk=sda`. `--size` adalah ukuran minimum, sedangkan `--grow` memakai sisa ruang.

> [!CAUTION]
> `clearpart --all --initlabel` menghapus semua partisi pada disk target. Selalu batasi dengan `--drives=` dan pastikan nama disk sesuai VM lab.

Instalasi jaringan memerlukan repo yang bisa dijangkau installer:

```bash
repo --name="BaseOS" --baseurl=http://mirror.lab.example.com/rhel9/BaseOS/
repo --name="AppStream" --baseurl=http://mirror.lab.example.com/rhel9/AppStream/
%packages --ignoremissing
@^minimal-environment
vim-enhanced
-bind
%end
```

Di `%packages`, `@^` menandai environment, `@` menandai grup, awalan `-` mengeluarkan paket, dan `--ignoremissing` mencegah kegagalan bila paket tidak tersedia. Menambah paket di sini lebih mudah dilacak daripada memasangnya lewat `dnf` di `%post`, karena hasilnya tercatat di `/root/anaconda-ks.cfg`.

## `%post` yang terkendali

`%post` berjalan di chroot sistem baru, sehingga path dan perintahnya milik sistem target. Arahkan log ke file dan hentikan instalasi bila gagal:

```bash
%post --log=/root/ks-post.log --erroronfail
echo "Dipasang $(date -Is) oleh Kickstart" > /etc/install-info
%end
```

`--erroronfail` membuat Anaconda melaporkan error, bukan menelan kegagalan diam-diam. Untuk berjalan di lingkungan installer, bukan sistem target, tambahkan `--nochroot`. Aktifkan layanan dengan direktif `services --enabled=httpd` di bagian perintah; `%post` cukup untuk penanda, konfigurasi statis, atau unduhan dari URL internal. Jangan mendaftarkan langganan atau menaruh kredensial di `%post`, karena semuanya tersimpan di skrip.

## Validasi dengan ksvalidator

`ksvalidator` disediakan paket `pykickstart`:

```bash
sudo dnf install pykickstart
ksvalidator -v RHEL9 /home/ops/ks/web01.ks
echo "exit:$?"
cp /home/ops/ks/web01.ks /tmp/rusak.ks
sed -i 's/^selinux --enforcing$/selinux --salah/' /tmp/rusak.ks
ksvalidator -v RHEL9 /tmp/rusak.ks
echo "exit:$?"
rm /tmp/rusak.ks
```

Exit 0 tanpa keluaran berarti sintaks diterima untuk RHEL 9. Uji pada salinan rusak harus menghasilkan exit bukan nol dengan pesan yang menyebut baris dan opsi salah. `ksvalidator` tidak memeriksa apakah URL repo hidup, disk benar-benar ada, atau hash password cocok; ketiganya diuji saat instalasi.

Contoh output (nilai dapat berbeda):

```text
$ ksvalidator -v RHEL9 /home/ops/ks/web01.ks
$ echo $?
0
$ ksvalidator -v RHEL9 /tmp/rusak.ks
The following problem occurred on line 8 of the kickstart file:
Unknown command: salah
$ echo $?
1
```

## Menyajikan lewat HTTP, membaca log, dan rahasia

Anaconda mengambil Kickstart dari HTTP dengan parameter boot `inst.ks=`:

```bash
sudo mkdir -p /var/www/html/ks
sudo cp /home/ops/ks/web01.ks /var/www/html/ks/web01.ks
sudo chmod 644 /var/www/html/ks/web01.ks
sudo restorecon -v /var/www/html/ks/web01.ks
sudo firewall-cmd --permanent --add-service=http
sudo firewall-cmd --reload
sudo systemctl enable --now httpd
curl -sI http://192.0.2.1/ks/web01.ks
```

Pada menu boot ISO, tambahkan `inst.ks=http://192.0.2.1/ks/web01.ks ip=dhcp` ke baris kernel. Jika Anaconda gagal mengambil file, instalasi berhenti dengan pesan di konsol; periksa alamat, firewall, dan `restorecon`. Alternatif tanpa jaringan adalah `inst.ks=hd:LABEL=RHEL-9-0-0-BaseOS-x86_64:/ks.cfg`. Setelah boot, log installer ada di `/var/log/anaconda/` (`anaconda.log`, `storage.log`, `packaging.log`), log `%post` di `/root/ks-post.log`, Kickstart yang dipakai di `/root/original-ks.cfg`, dan ringkasan hasil di `/root/anaconda-ks.cfg`.

Di produksi jangan memakai `--plaintext`; buat hash SHA-512 dengan `openssl passwd -6` lalu tempel setelah `--iscrypted`. Bila root tidak perlu login langsung, gunakan `rootpw --lock` dan andalkan user di grup `wheel`. File Kickstart lewat HTTP terbaca siapa pun di jaringan itu, jadi batasi akses, hapus dari web root setelah instalasi, dan jangan menaruh kunci SSH privat atau token di dalamnya.

> [!WARNING]
> File Kickstart di web root dapat diunduh siapa pun di jaringan dan memuat hash password. Batasi akses HTTP, hapus file setelah instalasi selesai, dan jangan pernah menaruh kredensial atau kunci privat di dalamnya.

## Checklist

- [ ] Struktur bagian dan `%end` lengkap.
- [ ] `ksvalidator -v RHEL9` lulus tanpa error.
- [ ] `%post` memakai `--log` dan `--erroronfail`.
- [ ] File dapat diambil lewat HTTP dan diuji dengan `curl`.
- [ ] Tidak ada password plaintext atau rahasia di file.
- [ ] Log `/root/ks-post.log` dan `/var/log/anaconda/` diperiksa setelah instalasi.

Pelajaran terkait: [Registrasi Pasca-Instal dan Kickstart](/system-administration/136-registrasi-pasca-instal-dan-kickstart), [Memilih Media dan Memulai Instalasi](/system-administration/135-memilih-dan-memulai-instalasi), dan [Lab 28: Instalasi Otomatis dengan Kickstart](/system-administration/139-lab-28-instalasi-otomatis).
