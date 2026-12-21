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
sudo dnf update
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
network --bootproto=dhcp --device=link --activate --hostname=app01.lab.example.com
firewall --enabled --service=ssh
selinux --enforcing
bootloader --append="crashkernel=auto"
clearpart --all --initlabel
part /boot --fstype=xfs --size=1024
part pv.01 --size=1 --grow
volgroup vg00 pv.01
logvol / --vgname=vg00 --size=8192 --name=root --fstype=xfs
logvol swap --vgname=vg00 --size=2048 --name=swap
repo --name="BaseOS" --baseurl=http://mirror.lab.example.com/rhel9/BaseOS
%packages
@^minimal-environment
%end
reboot
```

Gunakan `inst.ks=http://server/ks.cfg` atau `inst.ks=hd:LABEL=RHEL-9-0-0-BaseOS-x86_64:/ks.cfg` saat boot. Dalam produksi, jangan menyimpan password plaintext; gunakan `--iscrypted` dengan hash dari `openssl passwd -6`. Validasi file sebelum dipakai:

```bash
sudo dnf install pykickstart
ksvalidator /path/ks.cfg
```

Contoh output (nilai dapat berbeda):

```text
$ ksvalidator /path/ks.cfg
$ echo "exit:$?"
exit:0
$ ksvalidator /path/ks-rusak.cfg
The following problem occurred on line 8 of the kickstart file:
Unknown command: salah
$ echo "exit:$?"
exit:1
```

> [!CAUTION]
> `clearpart --all --initlabel` menghapus seluruh partisi dan label disk yang dipilih. Pastikan direktif `part` dan `logvol` menunjuk disk VM target (misalnya `--drives=vda`), bukan disk host atau disk data. Uji Kickstart hanya di VM lab dengan snapshot.

`ksvalidator` memeriksa sintaks, bukan apakah password atau URL Anda benar. Uji Kickstart di VM lebih dulu dan siapkan akses ke log instalasi jika gagal.

## Checklist

- [ ] `subscription-manager status` menunjukkan langganan aktif.
- [ ] Sistem sudah diperbarui dari repo resmi.
- [ ] Daftar periksa pascainstalasi lulus semua.
- [ ] Kickstart tervalidasi dengan `ksvalidator` dan teruji di VM.
- [ ] Password di Kickstart produksi memakai `--iscrypted`.

Pelajaran terkait: [Kickstart Lanjutan dan Validasi](/system-administration/137-kickstart-lanjutan-dan-validasi), [Memilih Media dan Memulai Instalasi](/system-administration/135-memilih-dan-memulai-instalasi), dan [Guided Exercise 28: Menyusun Kickstart](/system-administration/138-guided-exercise-28-kickstart).
