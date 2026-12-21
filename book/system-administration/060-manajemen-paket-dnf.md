# Manajemen Paket dengan DNF

RHEL 9 memakai dua lapis pengelolaan paket. Lapisan bawah adalah database RPM di `/var/lib/rpm`, yang mencatat berkas terpasang, versi, dan dependensi. Lapisan atas adalah DNF, yang mengambil metadata dari repositori, menyelesaikan dependensi, dan memanggil RPM. Lesson ini fokus pada operasi DNF sehari-hari, riwayat transaksi, dan pembaruan sistem yang aman.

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

`dnf upgrade` adalah alias `dnf update` di DNF. `dnf provides` berguna saat Anda tahu nama berkas atau perintah tetapi tidak tahu paketnya. Contoh di atas menemukan paket penyedia `semanage`. Sebelum `dnf remove`, baca daftar paket yang akan dihapus: DNF juga dapat mencopot dependensi yang tidak lagi dibutuhkan aplikasi lain.

## Riwayat transaksi

DNF mencatat setiap transaksi. Riwayat ini berguna saat memperbarui sistem:

```bash
dnf history
dnf history info 12
dnf history undo 12
```

Nomor transaksi bisa berbeda di setiap server. `history undo` berusaha membalik transaksi, tetapi tidak selalu bisa jika paket sudah dihapus dari repositori atau ada dependensi baru. Jangan mengandalkannya sebagai pengganti snapshot atau backup.

## Pembaruan sistem dan reboot

Perbarui sistem secara rutin, tetapi jangan menjalankan `dnf update` sebagai refleks tanpa membaca daftar paket. Lihat dulu apa yang akan berubah:

```bash
dnf check-update
dnf update --assumeno
```

`dnf check-update` keluar dengan kode 100 bila ada pembaruan tersedia, 0 bila tidak ada. Tangani persetujuan setelah meninjau daftar. Pembaruan kernel tidak langsung aktif; kernel baru baru dipakai setelah reboot, dan kernel lama tetap tersedia di menu boot. Jika pembaruan menyentuh glibc, systemd, atau kernel, rencanakan jendela reboot.

```bash
dnf needs-restarting -r
dnf needs-restarting -s
```

`-r` melaporkan apakah reboot diperlukan, `-s` mendaftar layanan yang perlu di-restart. Perintah ini berasal dari paket `dnf-plugins-core` jika belum tersedia. Sebelum pembaruan, simpan daftar paket dengan `rpm -qa | sort > /root/paket-sebelum.txt`. Uji pembaruan di server staging bila memungkinkan.

## GPG dan integritas paket

Paket dalam repositori resmi ditandatangani dengan kunci GPG. DNF memverifikasi tanda tangan sebelum memasang selama `gpgcheck=1` dan `gpgkey` menunjuk ke kunci yang benar. Jangan mematikan `gpgcheck` untuk melewati error; cari tahu apakah kunci belum diimpor atau repositori memang tidak bertanda tangan.

```bash
rpm --import /etc/pki/rpm-gpg/RPM-GPG-KEY-redhat-release
rpm -qa gpg-pubkey*
```

Jika verifikasi gagal pada repositori resmi, periksa `dnf repolist` dan status langganan sebelum mencoba mengakali pengecekan.

## Checklist

- Baca daftar paket sebelum `install`, `remove`, atau `update`.
- Simpan riwayat atau daftar paket sebelum perubahan besar.
- Rencanakan reboot untuk pembaruan kernel dan layanan inti.
- Jangan mematikan verifikasi GPG.
