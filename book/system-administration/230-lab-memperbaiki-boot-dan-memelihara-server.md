# Lab: Memperbaiki Boot dan Memelihara Server

## Skenario

Sebuah VM lab berhenti di emergency mode setelah entri `/etc/fstab` ditambahkan dengan UUID yang tidak ada. Di sesi yang sama, target bawaan berubah menjadi `graphical.target` sehingga server menyala ke antarmuka grafis, padahal tim memakainya sebagai server. Anda diminta memulihkan boot lewat konsol, mereset kata sandi root yang terlupakan dengan `rd.break`, mengembalikan target ke `multi-user.target`, menjadwalkan tugas berulang sebagai pengguna biasa, lalu menulis laporan.

Bila Anda akan mengikuti ujian RHCSA, kerjakan lab tanpa membuka petunjuk atau materi sebelumnya. Pakai skrip penilaian untuk mengukur hasil, lalu ulangi bagian yang masih gagal.

## Tujuan

- Sistem boot normal kembali setelah entri `/etc/fstab` yang rusak dibuang atau dikomentari.
- Kata sandi root baru bisa dipakai login di konsol, dan SELinux tetap `Enforcing` setelah reset.
- Target bawaan kembali ke `multi-user.target` dan bertahan setelah reboot tanpa campur tangan manual.
- Tugas harian `backup-home.sh` terjadwal pukul 19.00 hingga 21.00, Senin sampai Jumat.
- Pemeriksaan pemeliharaan dijalankan dan hasilnya tercatat.
- Laporan memuat gejala, bukti, perbaikan, verifikasi, dan rollback.

## Persiapan

Siapkan VM lab RHEL 9 dengan akses konsol, snapshot, dan kata sandi root yang diketahui. Simpan pekerjaan yang ingin dipertahankan sebelum memulai. Di mesin kelas, jalankan `lab start rhcsa-compreview1` dari `workstation` agar sumber daya lab siap.

> [!CAUTION]
> Latihan ini sengaja membuat sistem gagal boot, mengubah kata sandi root, target boot, dan crontab. Jalankan hanya di VM lab yang sudah di-snapshot. Jangan menyalin prosedur ini ke server produksi tanpa rencana pemulihan, dan jangan mengandalkan SSH karena akses jaringan bisa terputus saat boot gagal.

## Langkah 1: Catat kondisi awal dan buat gangguan

```bash
findmnt /
sudo cp /etc/fstab /root/fstab.bak
blkid
```

Tambahkan entri dengan UUID yang tidak ada, lalu reboot:

```bash
echo 'UUID=00000000-0000-0000-0000-000000000000 /srv/rusak xfs defaults 0 0' | sudo tee -a /etc/fstab
sudo reboot
```

Di mesin kelas, gangguan serupa dibuat dengan menjalankan `sh /tmp/rhcsa-break1` dari `workstation`. Skrip itu memasang entri `/FakeMount` dengan `UUID=fake` pada VM dan langsung me-rebootnya. Amati konsol: boot berhenti lebih awal dan meminta kata sandi root untuk maintenance.

## Langkah 2: Perbaiki `/etc/fstab` dari emergency shell

Buka konsol VM. Bila perlu, tekan `Ctrl` + `Alt` + `Del` untuk reboot, lalu tekan sembarang tombol selain `Enter` saat hitung mundur bootloader muncul supaya proses berhenti di menu. Tekan `e` untuk menyunting entri bawaan, arahkan kursor ke baris yang dimulai dengan `linux`, tambahkan `systemd.unit=emergency.target` di akhir baris, lalu tekan `Ctrl` + `x`.

Masukkan kata sandi root ketika diminta. Root filesystem biasanya masih read-only, jadi remount dulu sebelum menyunting:

```bash
mount -o remount,rw /
mount -a
```

Percobaan `mount -a` akan mengungkap entri yang bermasalah:

```text
mount: /FakeMount: can't find UUID=fake.
```

Buka `/etc/fstab` dengan editor teks, hapus atau beri tanda komentar pada baris tersebut, lalu beri tahu systemd bahwa berkasnya sudah berubah:

```bash
vi /etc/fstab
systemctl daemon-reload
mount -a
systemctl reboot
```

`mount -a` yang selesai tanpa pesan berarti semua entri valid. Bila masih gagal, baca kembali `/etc/fstab` dan pastikan hanya entri yang benar yang tersisa.

## Langkah 3: Reset password root dengan `rd.break`

Setelah sistem normal, reboot lagi dan hentikan di menu GRUB. Tekan `e` pada entri kernel, tambahkan `rd.break` di akhir baris `linux`, lalu tekan `Ctrl` + `x`.

```bash
mount -o remount,rw /sysroot
chroot /sysroot
passwd root
touch /.autorelabel
exit
exit
```

Sistem reboot dan menjalankan relabel SELinux yang bisa memakan waktu. Tunggu sampai selesai, lalu login sebagai root dengan kata sandi baru. Berkas `/.autorelabel` wajib dibuat agar label SELinux kembali benar setelah perubahan kata sandi.

## Langkah 4: Kembalikan target bawaan

Skrip `sh /tmp/rhcsa-break2` mengubah target bawaan dari `multi-user.target` menjadi `graphical.target` lalu me-reboot VM. Setelah mesin menyala, login dan periksa kondisinya:

```bash
systemctl get-default
```

```text
graphical.target
```

Ubah target yang sedang berjalan sekaligus target yang dipakai saat boot:

```bash
sudo systemctl isolate multi-user.target
sudo systemctl set-default multi-user.target
sudo systemctl reboot
```

```text
Removed /etc/systemd/system/default.target.
Created symlink /etc/systemd/system/default.target -> /usr/lib/systemd/system/multi-user.target.
```

Setelah reboot, buka sesi baru dan jalankan `systemctl get-default` kembali. Hasilnya harus `multi-user.target`.

## Langkah 5: Jadwalkan tugas berulang

Unduh skrip cadangan yang akan dijalankan pengguna biasa, lalu buat agar bisa dieksekusi. Skrip ini menyalin `/home/student` dari VM ini ke direktori `/home/student/serverb-backup` di VM lain.

```bash
wget http://materials.example.com/labs/backup-home.sh
chmod +x backup-home.sh
crontab -e
```

Tambahkan baris berikut, dengan jalur disesuaikan pada home pengguna yang bersangkutan:

```text
0 19-21 * * Mon-Fri /home/<user>/backup-home.sh
```

Lima field awal berarti menit ke-0 setiap jam dari 19.00 sampai 21.00, setiap hari, pada Senin sampai Jumat. Sabtu dan Minggu tidak termasuk. Periksa hasilnya dengan `crontab -l`.

## Langkah 6: Pemeriksaan pemeliharaan

```bash
getenforce
systemctl --failed
sudo journalctl -b -1 -p err --no-pager | tail -n 20
findmnt /
sudo dnf check-update
sudo grubby --info=ALL | grep -E '^(kernel|args)'
crontab -l
systemctl get-default
```

```text
$ getenforce
Enforcing
$ systemctl --failed
  UNIT LOAD ACTIVE SUB DESCRIPTION
0 loaded units listed.
$ findmnt /
TARGET SOURCE                        FSTYPE OPTIONS
/      /dev/mapper/rhel_servers-root xfs    rw,relatime
```

`dnf check-update` mengembalikan kode 100 bila ada pembaruan dan 0 bila tidak ada; keduanya normal. Bila repo belum terdaftar, catat kondisi itu di laporan.

Sebelum penilaian, reboot sekali lagi dan tunggu sampai boot selesai. Di mesin kelas, jalankan `lab grade rhcsa-compreview1`, perbaiki kegagalan yang dilaporkan, lalu akhiri dengan `lab finish rhcsa-compreview1`.

## Kriteria verifikasi

- VM boot normal tanpa intervensi setelah entri rusak dibuang atau dikomentari.
- Login root dengan kata sandi baru berhasil di konsol dan `getenforce` bernilai `Enforcing`.
- `systemctl --failed` kosong dan `journalctl -b -1` menunjukkan penyebab kegagalan boot sebelumnya.
- `/etc/fstab` hanya berisi entri valid dan `mount -a` tanpa error.
- `systemctl get-default` bernilai `multi-user.target` setelah reboot.
- `crontab -l` menampilkan jadwal jam 19 sampai 21, Senin sampai Jumat, dan skripnya bisa dieksekusi.

## Pembersihan dan pemulihan

Kembalikan VM ke snapshot bila ingin mengulang latihan. Jika tidak, pastikan `/etc/fstab` bersih, target bawaan sudah benar, dan crontab tidak mengandung entri yang tidak diinginkan. Simpan laporan di `/home/<user>/laporan-boot.md`. Hapus salinan `/root/fstab.bak` hanya setelah yakin konfigurasi sudah benar.

Pelajaran terkait: [Memilih Target Boot](/system-administration/197-memilih-target-boot), [Mereset Password Root](/system-administration/199-mereset-password-root), dan [Memperbaiki Masalah Filesystem saat Boot](/system-administration/201-memperbaiki-masalah-filesystem-saat-boot).
