# Manajemen Paket dengan DNF

RHEL 9 memakai dua lapis pengelolaan paket. Lapisan bawah adalah database RPM di `/var/lib/rpm`, yang mencatat file terpasang, versi, dan dependensi. Lapisan atas adalah DNF, yang mengambil metadata dari repositori, menyelesaikan dependensi, dan memanggil RPM. Pelajaran ini fokus pada operasi DNF sehari-hari, riwayat transaksi, dan pembaruan sistem yang aman.

## Operasi DNF sehari-hari

DNF memakai kata kerja yang mirip bahasa Inggris. Perintah dasar:

```bash
dnf search nginx
dnf info nginx
dnf install nginx
dnf remove nginx
dnf upgrade
dnf list installed | grep httpd
dnf provides */semanage
```

`dnf upgrade` adalah alias `dnf update` di DNF. `dnf provides` berguna saat Anda tahu nama file atau perintah tetapi tidak tahu paketnya. Contoh di atas menemukan paket penyedia `semanage`. Sebelum `dnf remove`, baca daftar paket yang akan dihapus: DNF juga dapat mencopot dependensi yang tidak lagi dibutuhkan aplikasi lain.

Contoh output (nilai dapat berbeda):

```text
$ dnf provides */semanage
policycoreutils-python-utils-3.5-2.el9.noarch : SELinux policy core python utilities
Repo        : rhel-9-for-x86_64-appstream-rpms
Matched from:
Filename    : /usr/sbin/semanage
```

## Riwayat transaksi

DNF mencatat setiap transaksi. Riwayat ini berguna saat memperbarui sistem:

```bash
dnf history
dnf history info 12
dnf history undo 12
```

Nomor transaksi bisa berbeda di setiap server. `history undo` berusaha membalik transaksi, tetapi tidak selalu bisa jika paket sudah dihapus dari repositori atau ada dependensi baru. Jangan mengandalkannya sebagai pengganti snapshot atau backup.

> [!WARNING]
> `dnf history undo` dan `rollback` bisa gagal di tengah jika paket lama sudah tidak tersedia atau dependensi berubah. Ambil snapshot VM sebelum perubahan paket besar dan verifikasi layanan setelah rollback.

## Pembaruan sistem dan reboot

Perbarui sistem secara rutin, tetapi jangan menjalankan `dnf update` sebagai refleks tanpa membaca daftar paket. Lihat dulu apa yang akan berubah:

```bash
dnf check-update
dnf update --assumeno
```

`dnf check-update` keluar dengan kode 100 bila ada pembaruan tersedia, 0 bila tidak ada. Tangani persetujuan setelah meninjau daftar. Pada contoh interaktif, opsi `-y` sengaja tidak dipakai agar DNF menampilkan ringkasan transaksi; tambahkan `-y` hanya di skrip atau otomasi yang sudah diuji. Pembaruan kernel tidak langsung aktif; kernel baru baru dipakai setelah reboot, dan kernel lama tetap tersedia di menu boot. Jika pembaruan menyentuh glibc, systemd, atau kernel, rencanakan jendela reboot.

```bash
dnf needs-restarting -r
dnf needs-restarting -s
```

`-r` melaporkan apakah reboot diperlukan, sedangkan `-s` mendaftar layanan yang perlu di-restart. Perintah ini berasal dari paket `dnf-plugins-core` jika belum tersedia. Contoh output (nilai dapat berbeda):

```text
$ sudo dnf needs-restarting -r
Core libraries or services have been updated since boot-up:
  * kernel
  * openssl-libs

Reboot is required to fully utilize these updates.
$ sudo dnf needs-restarting -s
sshd.service
tuned.service
```

Jika perlu pembaruan keamanan otomatis di server produksi, pasang `dnf-automatic`, tinjau `/etc/dnf/automatic.conf`, lalu aktifkan timernya:

```ini
# /etc/dnf/automatic.conf
[commands]
upgrade_type = security
download_updates = yes
apply_updates = yes
reboot = never
```

```bash
sudo dnf install dnf-automatic
sudo vi /etc/dnf/automatic.conf
sudo systemctl enable --now dnf-automatic.timer
systemctl list-timers dnf-automatic.timer --no-pager
journalctl -u dnf-automatic.service -n 30 --no-pager
```

Contoh output (nilai dapat berbeda):

```text
$ systemctl list-timers dnf-automatic.timer --no-pager
NEXT                         LEFT      LAST                         PASSED  UNIT                  ACTIVATES
Mon 2026-12-21 06:00:00 UTC  4h 12min  Sun 2026-12-20 06:00:00 UTC  17h ago dnf-automatic.timer   dnf-automatic.service
```

`upgrade_type = security` membatasi pembaruan pada update keamanan, `reboot = never` mencegah reboot otomatis, dan `apply_updates = yes` menerapkan paket yang sudah diunduh. Uji konfigurasi di lab lebih dulu, pantau `journalctl`, dan siapkan prosedur reboot serta rollback. Jangan menyalakan `apply_updates = yes` di server tanpa jendela pemeliharaan yang jelas.

> [!WARNING]
> `dnf-automatic` dapat mengubah paket tanpa Anda memantau terminal. Mulai dengan `apply_updates = no` untuk memeriksa unduhan, lalu ubah ke `yes` hanya setelah jadwal, notifikasi, dan rencana reboot disepakati.

Sebelum pembaruan, simpan daftar paket dengan `rpm -qa | sort > /root/paket-sebelum.txt`. Uji pembaruan di server staging bila memungkinkan.

## GPG dan integritas paket

Paket dalam repositori resmi ditandatangani dengan kunci GPG. DNF memverifikasi tanda tangan sebelum memasang selama `gpgcheck=1` dan `gpgkey` menunjuk ke kunci yang benar. Jangan mematikan `gpgcheck` untuk melewati error; cari tahu apakah kunci belum diimpor atau repositori memang tidak bertanda tangan.

```bash
rpm --import /etc/pki/rpm-gpg/RPM-GPG-KEY-redhat-release
rpm -qa gpg-pubkey*
```

Jika verifikasi gagal pada repositori resmi, periksa `dnf repolist` dan status langganan sebelum mencoba mengakali pengecekan.

Detail query paket dan isi repositori dibahas di [RPM dan Repositori](/system-administration/061-rpm-dan-repositori), sedangkan grup, modul, dan rollback di [Grup, Modul, dan Riwayat DNF](/system-administration/062-grup-modul-dan-riwayat-dnf).

## Checklist

- [ ] Baca daftar paket sebelum `install`, `remove`, atau `update`.
- [ ] Simpan riwayat atau daftar paket sebelum perubahan besar.
- [ ] Rencanakan reboot untuk pembaruan kernel dan layanan inti.
- [ ] Jangan mematikan verifikasi GPG.

Pelajaran terkait: [RPM dan Repositori](/system-administration/061-rpm-dan-repositori) dan [Grup, Modul, dan Riwayat DNF](/system-administration/062-grup-modul-dan-riwayat-dnf).
