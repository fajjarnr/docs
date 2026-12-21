# Registrasi Pasca-Instal dan Kickstart

Setelah instalasi selesai dan sistem reboot, pekerjaan belum berakhir. Sistem perlu didaftarkan ke langganan agar repositori resmi tersedia, diperbarui, lalu diperiksa dengan daftar periksa pascainstalasi. Untuk instalasi berulang, Kickstart mengotomatiskan seluruh proses. Pelajaran ini membahas keduanya.

## Registrasi dan repositori

RHEL 9 memerlukan langganan untuk mengakses repositori resmi. Anda bisa menghubungkan sistem saat installer atau setelah boot:

```bash
sudo subscription-manager register --username <user> --password
sudo subscription-manager attach --auto
sudo subscription-manager status
sudo subscription-manager repos --list-enabled
```

Jika lingkungan memakai server manajemen langganan lokal, daftarkan ke server tersebut sesuai konfigurasi organisasi. Tanpa langganan, `dnf` tidak bisa memperbarui paket dari repo resmi. Jangan menambahkan repo pihak ketiga tanpa alasan dan verifikasi.

Setelah terdaftar, perbarui sistem:

```bash
sudo dnf update -y
```

Pastikan repositori yang aktif sesuai langganan, dan hindari mencampur paket dari repo yang tidak diakui.

## Daftar periksa pascainstalasi

Lakukan pemeriksaan ini sebelum server diserahkan:

```bash
hostnamectl
subscription-manager status
getenforce
sudo firewall-cmd --list-all
systemctl --failed
df -h
```

- Hostname, zona waktu, dan alamat IP benar.
- Sistem terdaftar dan langganan aktif.
- `dnf update` selesai tanpa error.
- User administratif ada di grup `wheel`, akses root dibatasi.
- Firewall aktif dan hanya layanan yang perlu yang dibuka.
- SELinux dalam mode enforcing.
- SSH diuji dari klien lain.
- Konfigurasi dan dokumentasi instalasi disimpan.

Jika SELinux atau firewall dimatikan saat instalasi, nyalakan kembali sebelum server dipakai.

## Kickstart untuk instalasi berulang

Kickstart adalah file teks yang menjawab pertanyaan installer secara otomatis. Anaconda bisa membacanya dari media, HTTP, atau NFS melalui parameter `inst.ks=`. Contoh sederhana:

```bash
#version=RHEL9
text
lang en_US.UTF-8
keyboard us
timezone Asia/Jakarta --utc
rootpw --plaintext GantiPasswordIni
user --name=admin --groups=wheel --password=GantiPasswordIni --plaintext
network --bootproto=dhcp --device=link --activate --hostname=app01.example.com
firewall --enabled --service=ssh
selinux --enforcing
bootloader --append="crashkernel=auto"
clearpart --all --initlabel
part /boot --fstype=xfs --size=1024
part pv.01 --size=1 --grow
volgroup vg00 pv.01
logvol / --vgname=vg00 --size=8192 --name=root --fstype=xfs
logvol swap --vgname=vg00 --size=2048 --name=swap
repo --name="BaseOS" --baseurl=http://mirror.example.com/rhel9/BaseOS
%packages
@^minimal-environment
%end
reboot
```

Gunakan `inst.ks=http://server/ks.cfg` atau `inst.ks=hd:LABEL=RHEL-9-0-0-BaseOS-x86_64:/ks.cfg` saat boot. Dalam produksi, jangan menyimpan password plaintext; gunakan `--iscrypted` dengan hash dari `openssl passwd -6`. Validasi file sebelum dipakai:

```bash
sudo dnf install -y pykickstart
ksvalidator /path/ks.cfg
```

`ksvalidator` memeriksa sintaks, bukan apakah password atau URL Anda benar. Uji Kickstart di VM lebih dulu dan siapkan akses ke log instalasi jika gagal.

## Checklist

- [ ] `subscription-manager status` menunjukkan langganan aktif.
- [ ] Sistem sudah diperbarui dari repo resmi.
- [ ] Daftar periksa pascainstalasi lulus semua.
- [ ] Kickstart tervalidasi dengan `ksvalidator` dan teruji di VM.
- [ ] Password di Kickstart produksi memakai `--iscrypted`.
