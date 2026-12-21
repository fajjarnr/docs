# Mengotomasi Instalasi dengan Kickstart

Kickstart adalah berkas teks yang berisi jawaban atas pertanyaan Anaconda. Installer memakainya untuk melakukan instalasi tanpa interaksi, mirip dengan berkas jawaban unattended installation pada Windows. Dengan satu berkas yang tervalidasi, instalasi server identik dapat diulang berkali-kali.

## Bentuk berkas Kickstart

Berkas diawali dengan daftar perintah yang menentukan cara instalasi. Baris komentar diawali tanda `#` dan diabaikan. Bagian tambahan diawali direktif yang memakai tanda `%` dan diakhiri `%end`. Bagian dapat ditulis dalam jumlah dan urutan apa pun; dua bagian `%post` misalnya akan dijalankan berurutan sesuai letaknya.

- `%packages` menentukan perangkat lunak yang dipasang. Paket per individu ditulis tanpa nomor versi. Tanda `@` menandai grup paket, `@^` menandai environment group, dan sintaks `@module:stream/profile` menandai module stream. Grup memiliki komponen mandatory, default, dan optional. Kickstart normalnya memasang komponen mandatory dan default. Awalan `-` mengecualikan paket atau grup, meskipun paket yang dikecualikan tetap bisa terpasang bila merupakan dependensi wajib paket lain yang diminta.
- `%pre` berisi skrip sebelum partisi dibuat, biasanya untuk menyiapkan perangkat storage atau jaringan yang dibutuhkan instalasi berikutnya. Kesalahan di sini sulit didiagnosis, jadi hindari bagian ini bila tidak perlu.
- `%post` berisi skrip setelah instalasi awal selesai. Skrip di `%pre` dan `%post` boleh memakai interpreter apa pun yang tersedia, termasuk Bash dan Python.

Berikut kerangka untuk VM lab:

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

`clearpart --all --initlabel` menghapus seluruh partisi dan label disk yang dipilih. Batasi dengan `--drives=vda` dan `--ondisk=vda` agar installer tidak menyentuh disk lain. Pada UEFI tambahkan `part /boot/efi --fstype=efi --size=600 --ondisk=vda`. Opsi `--size` adalah ukuran minimum, sedangkan `--grow` memakai sisa ruang.

> [!CAUTION]
> `clearpart --all --initlabel` menghapus semua partisi dan label disk target tanpa konfirmasi. Pastikan nama disk sesuai VM lab dan sudah di-snapshot. Jangan menjalankan berkas ini di server berisi data.

Sebagai alternatif Kickstart, Image Builder membuat image yang sudah memuat seluruh perubahan sistem, bukan berkas petunjuk instalasi. Image Builder dapat menghasilkan image untuk cloud publik seperti AWS dan Azure maupun cloud privat seperti OpenStack dan VMware.

## Direktif yang sering dipakai

**Sumber dan metode instalasi**

- `url --url="..."`: menunjukkan lokasi media instalasi.
- `repo --name="appstream" --baseurl="..."`: menunjukkan repositori tambahan. Lokasinya harus berupa repositori DNF yang valid.
- `text`: memaksa instalasi mode teks.
- `vnc --password=redhat`: mengaktifkan penampil VNC untuk mengakses instalasi grafis dari jarak jauh.

**Perangkat dan partisi**

- `clearpart --all --drives=vda,vdb`: menghapus partisi sebelum partisi baru dibuat.
- `part /home --fstype=ext4 --label=homes --size=4096 --maxsize=8192 --grow`: menentukan ukuran, format, dan nama partisi. Diperlukan kecuali `autopart` atau `mount` dipakai.
- `autopart`: membuat partisi root, swap, dan partisi boot yang sesuai arsitektur. Pada disk 50 GB atau lebih, perintah ini juga membuat `/home`.
- `ignoredisk --drives=sdc`: mencegah Anaconda mengubah disk tertentu, berguna bersama `autopart`.
- `bootloader --location=mbr --boot-drive=sda`: menentukan lokasi bootloader. Direktif ini wajib ada.
- `volgroup`, `logvol`: membuat volume group dan logical volume LVM.
- `zerombr`: menginisialisasi disk yang formatnya tidak dikenal.

Contoh rangkaian LVM:

```text
part pv.01 --size=8192
volgroup myvg pv.01
logvol / --vgname=myvg --fstype=xfs --size=2048 --name=rootvol --grow
logvol /var --vgname=myvg --fstype=xfs --size=4096 --name=varvol
```

**Jaringan dan firewall**

- `network --device=eth0 --bootproto=dhcp`: mengatur jaringan sistem target sekaligus mengaktifkan perangkat di lingkungan installer.
- `firewall --enabled --service=ssh,http`: menentukan konfigurasi firewall sistem target.

**Lokasi dan keamanan**

- `lang en_US`: menetapkan bahasa sistem. Wajib.
- `keyboard --vckeymap=us`: menetapkan jenis keyboard. Wajib.
- `timezone --utc Europe/Amsterdam`: menetapkan zona waktu dan penggunaan UTC pada jam perangkat keras. Wajib.
- `timesource --ntp-server classroom.example.com`: mengaktifkan atau menonaktifkan NTP. Bila diaktifkan, server atau pool harus disebut.
- `authselect select sssd`: mengatur opsi autentikasi; opsi yang dikenal `authselect` berlaku di sini.
- `rootpw --plaintext redhat` atau `rootpw --iscrypted $6$...`: menetapkan kata sandi awal root. Wajib.
- `selinux --enforcing`: menetapkan mode SELinux sistem hasil instalasi.
- `services --disabled=network,iptables,ip6tables --enabled=NetworkManager,firewalld`: mengubah kumpulan layanan bawaan pada target systemd.
- `group --name=admins --gid=10001` dan `user --name=jdoe --gecos="John Doe" --groups=admins`: membuat grup dan pengguna lokal.

**Lainnya**

- `logging --host=loghost.example.com`: menentukan penanganan log oleh Anaconda.
- `firstboot --disabled`: mengontrol Setup Agent saat boot pertama. Perintah ini memerlukan paket `initial-setup`.
- `reboot`, `poweroff`, `halt`: menentukan tindakan akhir setelah instalasi. Default adalah `halt`.

Bila nilai wajib tidak ada, installer akan bertanya secara interaktif atau membatalkan instalasi sama sekali.

## Membuat berkas Kickstart

Ada tiga langkah besar: membuat berkas, menyajikannya agar Anaconda dapat menjangkaunya, lalu boot installer dengan menunjuk ke berkas itu.

Berkas dapat dibuat lewat laman [Kickstart Generator](https://access.redhat.com/labs/kickstartconfig) yang menyediakan dialog untuk setiap pengaturan Anaconda, atau dengan editor teks. Menulis dari nol cukup rumit, jadi lebih baik menyalin berkas yang sudah ada. Setiap instalasi menghasilkan `/root/anaconda-ks.cfg` yang memuat direktif yang dipakai, dan berkas ini menjadi titik awal yang baik.

Utilitas `ksvalidator` memeriksa kesalahan sintaks, memastikan kata kunci dan opsi digunakan dengan benar. Ia tidak memvalidasi URL, paket per individu, grup, ataupun isi skrip `%pre` dan `%post`. Kesalahan ejaan bisa menghasilkan pesan seperti:

```text
The following problem occurred on line 10 of the kickstart file:
Unknown command: frewall
```

atau:

```text
The following problem occurred on line 10 of the kickstart file:
no such option: --dsabled
```

Utilitas `ksverdiff` menunjukkan perbedaan sintaks antarversi:

```bash
ksverdiff -f RHEL8 -t RHEL9
```

```text
The following commands were removed in RHEL9:
device deviceprobe dmraid install multipath

The following commands were deprecated in RHEL9:
autostep btrfs method

The following commands were added in RHEL9:
timesource
```

Kedua utilitas tersebut berasal dari paket `pykickstart`.

## Menyajikan dan menjalankan Kickstart

Berkas dapat ditempatkan pada server jaringan yang tersedia lewat FTP, HTTP, atau NFS, pada USB disk atau CD-ROM, atau pada disk lokal sistem. Server jaringan memudahkan perawatan karena perubahan cukup dilakukan sekali dan langsung dipakai instalasi berikutnya. Menyisipkan berkas ke media boot juga praktis, tetapi setiap perubahan menuntut media baru. Disk lokal cocok untuk membangun ulang sistem dengan cepat.

Lokasi berkas diberikan lewat parameter kernel `inst.ks=LOCATION`:

```text
inst.ks=http://server/dir/file
inst.ks=ftp://server/dir/file
inst.ks=nfs:server:/dir/file
inst.ks=hd:device:/dir/file
inst.ks=cdrom:device
```

Contoh penerapan di VM lab: siapkan berkas di web root, izinkan HTTP di firewalld, lalu sunting baris boot dengan `inst.ks=http://192.0.2.1/ks/node28.ks ip=dhcp`:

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

Alternatif tanpa jaringan adalah `inst.ks=hd:LABEL=RHEL-9-0-0-BaseOS-x86_64:/ks.cfg`. Pada `virt-manager`, URL Kickstart dapat diisi di kotak URL Options. Pada mesin fisik, boot dari media lalu tekan Tab untuk menyela proses boot sebelum menambahkan parameter. Jika berkas gagal diambil, instalasi berhenti dengan pesan di konsol; periksa URL, firewall, label SELinux, dan konektivitas VM.

## Repositori, log, dan kerahasiaan

Jika paket diambil dari jaringan, tambahkan repo yang dapat dijangkau installer:

```text
repo --name="BaseOS" --baseurl=http://mirror.lab.example.com/rhel9/BaseOS/
repo --name="AppStream" --baseurl=http://mirror.lab.example.com/rhel9/AppStream/
```

Bagian `%post` berjalan di chroot sistem baru. Gunakan `--log=/root/ks-post.log` dan `--erroronfail` agar kegagalan tercatat dan dilaporkan. Tambahkan `--nochroot` hanya bila skrip perlu menjalankan perintah di lingkungan installer. Skrip Python dapat dipilih dengan `--interpreter="/usr/libexec/platform-python"`.

Setelah instalasi, periksa `/root/original-ks.cfg` untuk berkas yang dipakai, `/root/anaconda-ks.cfg` untuk ringkasan hasil, `/var/log/anaconda/` untuk log installer, dan `/root/ks-post.log` untuk skrip pasca-instalasi. Ingat bahwa `ksvalidator` hanya memeriksa sintaks dan opsi usang; uji berkas di VM sebelum memakainya secara luas.

Jangan memakai `--plaintext`. Buat hash SHA-512 dengan `openssl passwd -6`, lalu tempel setelah `--iscrypted`. Bila root tidak perlu login langsung, gunakan `rootpw --lock` dan andalkan user di grup `wheel`.

> [!WARNING]
> Berkas Kickstart di web root dapat diunduh siapa pun di jaringan dan memuat hash password. Batasi akses HTTP, hapus berkas setelah instalasi selesai, dan jangan pernah menaruh token atau kunci privat di dalamnya.

Referensi lanjutan: [Performing an Advanced RHEL 9 Installation](https://access.redhat.com/documentation/en-us/red_hat_enterprise_linux/9/html-single/performing_an_advanced_rhel_9_installation/index#performing_an_automated_installation_using_kickstart) dan [Kickstart Commands and Options Reference](https://access.redhat.com/documentation/en-us/red_hat_enterprise_linux/9/html-single/performing_an_advanced_rhel_9_installation/index#kickstart-commands-and-options-reference_installing-rhel-as-an-experienced-user).

## Checklist

- [ ] `#version=RHEL9` dan semua bagian `%` ditutup dengan `%end`.
- [ ] `ksvalidator -v RHEL9` lulus tanpa error.
- [ ] `clearpart` dibatasi ke disk VM target dengan `--drives=`.
- [ ] `%post` memakai `--log` dan `--erroronfail`.
- [ ] Berkas disajikan lewat HTTP dan dapat diambil dengan `curl`.
- [ ] Tidak ada password plaintext atau rahasia di berkas.

## Referensi

Manual `authselect`(8).

Pelajaran terkait: [Menginstal Red Hat Enterprise Linux](/system-administration/211-menginstal-red-hat-enterprise-linux), [Guided Exercise: Kickstart](/system-administration/214-guided-exercise-kickstart), dan [Lab: Menginstal RHEL](/system-administration/217-lab-menginstal-rhel).
